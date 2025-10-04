import { Request, Response } from 'express';
import { StripeConnectService } from '../services/stripe-connect.service';
import {
  CreatePersonRequest,
  UpdatePersonRequest,
  DeletePersonRequest,
  ListPersonsRequest,
  AttachFileToAccountRequest,
  AttachFileToPersonRequest,
  CreateAccountLinkRequest,
  CreateAccountSessionRequest,
} from '../types/stripe-connect';
import { logger } from '../utils/logger';

export class StripeConnectController {
  private stripeConnectService: StripeConnectService;

  constructor() {
    this.stripeConnectService = new StripeConnectService();
  }

  // ============================================================================
  // Person Management Endpoints
  // ============================================================================

  /**
   * Create a person (beneficial owner, representative, director, executive)
   * POST /api/connect/accounts/:accountId/persons
   */
  createPerson = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;
      const personData: Omit<CreatePersonRequest, 'account_id'> = req.body;

      logger.info('Person creation request received', {
        accountId,
        relationship: personData.relationship,
      });

      const request: CreatePersonRequest = {
        account_id: accountId,
        ...personData,
      };

      const result = await this.stripeConnectService.createPerson(request);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'createPerson');
    }
  };

  /**
   * Get a specific person
   * GET /api/connect/accounts/:accountId/persons/:personId
   */
  getPerson = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, personId } = req.params;

      logger.info('Person retrieval request received', { accountId, personId });

      const result = await this.stripeConnectService.getPerson(accountId, personId);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'getPerson');
    }
  };

  /**
   * Update a person
   * PUT /api/connect/accounts/:accountId/persons/:personId
   */
  updatePerson = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, personId } = req.params;
      const personData = req.body;

      logger.info('Person update request received', { accountId, personId });

      const request: UpdatePersonRequest = {
        account_id: accountId,
        person_id: personId,
        ...personData,
      };

      const result = await this.stripeConnectService.updatePerson(request);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'updatePerson');
    }
  };

  /**
   * Delete a person
   * DELETE /api/connect/accounts/:accountId/persons/:personId
   */
  deletePerson = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, personId } = req.params;

      logger.info('Person deletion request received', { accountId, personId });

      const request: DeletePersonRequest = {
        account_id: accountId,
        person_id: personId,
      };

      const result = await this.stripeConnectService.deletePerson(request);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'deletePerson');
    }
  };

  /**
   * List all persons on an account
   * GET /api/connect/accounts/:accountId/persons
   */
  listPersons = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;
      const { limit, starting_after, ending_before, relationship } = req.query;

      logger.info('Persons list request received', { accountId, limit });

      const request: ListPersonsRequest = {
        account_id: accountId,
        limit: limit ? parseInt(limit as string) : 10,
        starting_after: starting_after as string,
        ending_before: ending_before as string,
        relationship: relationship ? JSON.parse(relationship as string) : undefined,
      };

      const result = await this.stripeConnectService.listPersons(request);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'listPersons');
    }
  };

  // ============================================================================
  // File Upload & Document Management Endpoints
  // ============================================================================

  /**
   * Upload a verification document
   * POST /api/connect/accounts/:accountId/files
   */
  uploadFile = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;
      const { purpose } = req.body;
      const file = req.file;

      if (!file) {
        res.status(400).json({
          success: false,
          error: {
            error: {
              type: 'invalid_request_error',
              message: 'No file provided',
            },
          },
        });
        return;
      }

      logger.info('File upload request received', {
        accountId,
        fileName: file.originalname,
        purpose,
      });

      const result = await this.stripeConnectService.uploadFile(
        accountId,
        file.buffer,
        file.originalname,
        purpose || 'account_requirement'
      );

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'uploadFile');
    }
  };

  /**
   * Attach a file to an account
   * POST /api/connect/accounts/:accountId/attach-file
   */
  attachFileToAccount = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;
      const { file_id, document_type } = req.body;

      if (!file_id || !document_type) {
        res.status(400).json({
          success: false,
          error: {
            error: {
              type: 'invalid_request_error',
              message: 'file_id and document_type are required',
            },
          },
        });
        return;
      }

      logger.info('Attach file to account request received', {
        accountId,
        fileId: file_id,
        documentType: document_type,
      });

      const request: AttachFileToAccountRequest = {
        account_id: accountId,
        file_id,
        document_type,
      };

      const result = await this.stripeConnectService.attachFileToAccount(request);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'attachFileToAccount');
    }
  };

  /**
   * Attach a file to a person
   * POST /api/connect/accounts/:accountId/persons/:personId/attach-file
   */
  attachFileToPerson = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId, personId } = req.params;
      const { file_id, document_type } = req.body;

      if (!file_id || !document_type) {
        res.status(400).json({
          success: false,
          error: {
            error: {
              type: 'invalid_request_error',
              message: 'file_id and document_type are required',
            },
          },
        });
        return;
      }

      logger.info('Attach file to person request received', {
        accountId,
        personId,
        fileId: file_id,
        documentType: document_type,
      });

      const request: AttachFileToPersonRequest = {
        account_id: accountId,
        person_id: personId,
        file_id,
        document_type,
      };

      const result = await this.stripeConnectService.attachFileToPerson(request);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'attachFileToPerson');
    }
  };

  // ============================================================================
  // Account Requirements Endpoint
  // ============================================================================

  /**
   * Get account requirements
   * GET /api/connect/accounts/:accountId/requirements
   */
  getAccountRequirements = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;

      logger.info('Account requirements request received', { accountId });

      const result = await this.stripeConnectService.getAccountRequirements(accountId);

      if (result.success) {
        res.status(200).json(result);
      } else {
        res.status(404).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'getAccountRequirements');
    }
  };

  // ============================================================================
  // Account Link Endpoints (Hosted Onboarding)
  // ============================================================================

  /**
   * Create an account link for Stripe-hosted onboarding
   * POST /api/connect/accounts/:accountId/account-links
   */
  createAccountLink = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;
      const { refresh_url, return_url, type, collection_options } = req.body;

      if (!refresh_url || !return_url) {
        res.status(400).json({
          success: false,
          error: {
            error: {
              type: 'invalid_request_error',
              message: 'refresh_url and return_url are required',
            },
          },
        });
        return;
      }

      logger.info('Account link creation request received', {
        accountId,
        type: type || 'account_onboarding',
      });

      const request: CreateAccountLinkRequest = {
        account_id: accountId,
        refresh_url,
        return_url,
        type: type || 'account_onboarding',
        collection_options,
      };

      const result = await this.stripeConnectService.createAccountLink(request);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'createAccountLink');
    }
  };

  // ============================================================================
  // Account Session Endpoints (Embedded Onboarding)
  // ============================================================================

  /**
   * Create an account session for embedded onboarding
   * POST /api/connect/accounts/:accountId/account-sessions
   */
  createAccountSession = async (req: Request, res: Response): Promise<void> => {
    try {
      const { accountId } = req.params;
      const { components } = req.body;

      logger.info('Account session creation request received', {
        accountId,
      });

      const request: CreateAccountSessionRequest = {
        account_id: accountId,
        components: components || {
          account_onboarding: {
            enabled: true,
          },
        },
      };

      const result = await this.stripeConnectService.createAccountSession(request);

      if (result.success) {
        res.status(201).json(result);
      } else {
        res.status(400).json(result);
      }
    } catch (error) {
      this.handleError(error, res, 'createAccountSession');
    }
  };

  // ============================================================================
  // Helper Methods
  // ============================================================================

  /**
   * Handle errors consistently
   */
  private handleError(error: any, res: Response, operation: string): void {
    logger.error(`Unexpected error in ${operation}`, {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
    });

    res.status(500).json({
      success: false,
      error: {
        error: {
          type: 'internal_server_error',
          message: 'An unexpected error occurred',
        },
      },
    });
  }
}
