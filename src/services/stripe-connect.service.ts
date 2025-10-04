import Stripe from 'stripe';
import {
  CreatePersonRequest,
  UpdatePersonRequest,
  PersonResponse,
  ListPersonsRequest,
  ListPersonsResponse,
  DeletePersonRequest,
  DeleteResponse,
  FileResponse,
  AttachFileToAccountRequest,
  AttachFileToPersonRequest,
  GetAccountRequirementsResponse,
  CreateAccountLinkRequest,
  AccountLinkResponse,
  CreateAccountSessionRequest,
  AccountSessionResponse,
  ApiResponse,
} from '../types/stripe-connect';
import { logger } from '../utils/logger';

export class StripeConnectService {
  private stripe: Stripe;

  constructor() {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey || secretKey.includes('your_stripe_secret_key_here')) {
      console.warn('⚠️  STRIPE_SECRET_KEY not set or using placeholder. API will run in demo mode.');
      this.stripe = new Stripe('sk_test_demo_key_for_testing', {
        apiVersion: '2023-10-16',
      });
    } else {
      this.stripe = new Stripe(secretKey, {
        apiVersion: '2023-10-16',
      });
    }
  }

  // ============================================================================
  // Person Management (Beneficial Owners, Representatives, Directors)
  // ============================================================================

  /**
   * Create a person on a connected account
   */
  async createPerson(request: CreatePersonRequest): Promise<ApiResponse<PersonResponse>> {
    try {
      logger.info('Creating person', {
        accountId: request.account_id,
        relationship: request.relationship,
      });

      const { account_id, ...personData } = request;

      const person = await this.stripe.accounts.createPerson(account_id, personData);

      logger.info('Person created successfully', {
        accountId: account_id,
        personId: person.id,
      });

      return {
        success: true,
        data: person as any,
        message: 'Person created successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to create person');
    }
  }

  /**
   * Retrieve a person from a connected account
   */
  async getPerson(accountId: string, personId: string): Promise<ApiResponse<PersonResponse>> {
    try {
      logger.info('Retrieving person', { accountId, personId });

      const person = await this.stripe.accounts.retrievePerson(accountId, personId);

      return {
        success: true,
        data: person as any,
        message: 'Person retrieved successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to retrieve person');
    }
  }

  /**
   * Update a person on a connected account
   */
  async updatePerson(request: UpdatePersonRequest): Promise<ApiResponse<PersonResponse>> {
    try {
      const { account_id, person_id, ...personData } = request;

      if (!account_id || !person_id) {
        return {
          success: false,
          error: {
            error: {
              type: 'invalid_request_error',
              message: 'account_id and person_id are required',
            },
          },
        };
      }

      logger.info('Updating person', {
        accountId: account_id,
        personId: person_id,
      });

      const person = await this.stripe.accounts.updatePerson(
        account_id,
        person_id,
        personData
      );

      logger.info('Person updated successfully', {
        accountId: account_id,
        personId: person_id,
      });

      return {
        success: true,
        data: person as any,
        message: 'Person updated successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to update person');
    }
  }

  /**
   * Delete a person from a connected account
   */
  async deletePerson(request: DeletePersonRequest): Promise<ApiResponse<DeleteResponse>> {
    try {
      logger.info('Deleting person', {
        accountId: request.account_id,
        personId: request.person_id,
      });

      const deleted = await this.stripe.accounts.deletePerson(
        request.account_id,
        request.person_id
      );

      return {
        success: true,
        data: deleted as any,
        message: 'Person deleted successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to delete person');
    }
  }

  /**
   * List all persons on a connected account
   */
  async listPersons(request: ListPersonsRequest): Promise<ApiResponse<ListPersonsResponse>> {
    try {
      logger.info('Listing persons', {
        accountId: request.account_id,
        limit: request.limit,
      });

      const { account_id, ...listParams } = request;

      const persons = await this.stripe.accounts.listPersons(account_id, listParams);

      return {
        success: true,
        data: persons as any,
        message: 'Persons retrieved successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to list persons');
    }
  }

  // ============================================================================
  // File Upload & Document Management
  // ============================================================================

  /**
   * Upload a file (verification document)
   */
  async uploadFile(
    accountId: string,
    fileBuffer: Buffer,
    fileName: string,
    purpose: string
  ): Promise<ApiResponse<FileResponse>> {
    try {
      logger.info('Uploading file', {
        accountId,
        fileName,
        purpose,
      });

      const file = await this.stripe.files.create(
        {
          file: {
            data: fileBuffer,
            name: fileName,
            type: 'application/octet-stream',
          },
          purpose: purpose as any,
        },
        {
          stripeAccount: accountId,
        }
      );

      logger.info('File uploaded successfully', {
        accountId,
        fileId: file.id,
      });

      return {
        success: true,
        data: file as any,
        message: 'File uploaded successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to upload file');
    }
  }

  /**
   * Attach a file to an account for verification
   */
  async attachFileToAccount(
    request: AttachFileToAccountRequest
  ): Promise<ApiResponse<any>> {
    try {
      logger.info('Attaching file to account', {
        accountId: request.account_id,
        fileId: request.file_id,
        documentType: request.document_type,
      });

      // Build the update object based on document type
      const updateData = this.buildDocumentUpdatePath(
        request.document_type,
        request.file_id,
        'account'
      );

      const account = await this.stripe.accounts.update(request.account_id, updateData);

      logger.info('File attached to account successfully', {
        accountId: request.account_id,
        fileId: request.file_id,
      });

      return {
        success: true,
        data: account,
        message: 'File attached to account successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to attach file to account');
    }
  }

  /**
   * Attach a file to a person for verification
   */
  async attachFileToPerson(
    request: AttachFileToPersonRequest
  ): Promise<ApiResponse<PersonResponse>> {
    try {
      logger.info('Attaching file to person', {
        accountId: request.account_id,
        personId: request.person_id,
        fileId: request.file_id,
        documentType: request.document_type,
      });

      // Build the update object based on document type
      const updateData = this.buildDocumentUpdatePath(
        request.document_type,
        request.file_id,
        'person'
      );

      const person = await this.stripe.accounts.updatePerson(
        request.account_id,
        request.person_id,
        updateData
      );

      logger.info('File attached to person successfully', {
        accountId: request.account_id,
        personId: request.person_id,
        fileId: request.file_id,
      });

      return {
        success: true,
        data: person as any,
        message: 'File attached to person successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to attach file to person');
    }
  }

  // ============================================================================
  // Account Requirements
  // ============================================================================

  /**
   * Get account requirements (currently_due, eventually_due, past_due)
   */
  async getAccountRequirements(
    accountId: string
  ): Promise<ApiResponse<GetAccountRequirementsResponse>> {
    try {
      logger.info('Getting account requirements', { accountId });

      const account = await this.stripe.accounts.retrieve(accountId);

      return {
        success: true,
        data: {
          account_id: account.id,
          requirements: account.requirements as any,
          future_requirements: account.future_requirements as any,
          charges_enabled: account.charges_enabled,
          payouts_enabled: account.payouts_enabled,
          details_submitted: account.details_submitted,
        },
        message: 'Account requirements retrieved successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to get account requirements');
    }
  }

  // ============================================================================
  // Account Links (Hosted Onboarding)
  // ============================================================================

  /**
   * Create an account link for Stripe-hosted onboarding
   */
  async createAccountLink(
    request: CreateAccountLinkRequest
  ): Promise<ApiResponse<AccountLinkResponse>> {
    try {
      logger.info('Creating account link', {
        accountId: request.account_id,
        type: request.type,
      });

      const { account_id, ...linkParams } = request;

      const createParams: any = {
        account: account_id,
        refresh_url: linkParams.refresh_url,
        return_url: linkParams.return_url,
        type: linkParams.type || 'account_onboarding',
      };

      if (linkParams.collection_options) {
        createParams.collection_options = linkParams.collection_options;
      }

      const accountLink = await this.stripe.accountLinks.create(createParams);

      logger.info('Account link created successfully', {
        accountId: account_id,
        expiresAt: accountLink.expires_at,
      });

      return {
        success: true,
        data: accountLink as any,
        message: 'Account link created successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to create account link');
    }
  }

  // ============================================================================
  // Account Sessions (Embedded Onboarding)
  // ============================================================================

  /**
   * Create an account session for embedded onboarding
   */
  async createAccountSession(
    request: CreateAccountSessionRequest
  ): Promise<ApiResponse<AccountSessionResponse>> {
    try {
      logger.info('Creating account session', {
        accountId: request.account_id,
      });

      const { account_id, ...sessionParams } = request;

      const createParams: any = {
        account: account_id,
      };

      if (sessionParams.components) {
        createParams.components = sessionParams.components;
      }

      const accountSession = await this.stripe.accountSessions.create(createParams);

      logger.info('Account session created successfully', {
        accountId: account_id,
        expiresAt: accountSession.expires_at,
      });

      return {
        success: true,
        data: accountSession as any,
        message: 'Account session created successfully',
      };
    } catch (error) {
      return this.handleStripeError(error, 'Failed to create account session');
    }
  }

  // ============================================================================
  // Helper Methods
  // ============================================================================

  /**
   * Build the proper update path for document attachment
   */
  private buildDocumentUpdatePath(
    documentType: string,
    fileId: string,
    targetType: 'account' | 'person'
  ): any {
    const updateData: any = {};

    if (targetType === 'account') {
      // Account-level documents
      if (documentType === 'company_verification_document_front') {
        updateData.company = { verification: { document: { front: fileId } } };
      } else if (documentType === 'company_verification_document_back') {
        updateData.company = { verification: { document: { back: fileId } } };
      } else if (documentType.startsWith('bank_account_ownership_verification')) {
        updateData.documents = {
          bank_account_ownership_verification: { files: [fileId] },
        };
      } else if (documentType.startsWith('company_license')) {
        updateData.documents = { company_license: { files: [fileId] } };
      } else if (documentType.startsWith('company_memorandum_of_association')) {
        updateData.documents = {
          company_memorandum_of_association: { files: [fileId] },
        };
      } else if (documentType.startsWith('company_ministerial_decree')) {
        updateData.documents = {
          company_ministerial_decree: { files: [fileId] },
        };
      } else if (documentType.startsWith('company_registration_verification')) {
        updateData.documents = {
          company_registration_verification: { files: [fileId] },
        };
      } else if (documentType.startsWith('company_tax_id_verification')) {
        updateData.documents = {
          company_tax_id_verification: { files: [fileId] },
        };
      } else if (documentType.startsWith('proof_of_registration')) {
        updateData.documents = { proof_of_registration: { files: [fileId] } };
      } else if (documentType.startsWith('proof_of_ultimate_beneficial_ownership')) {
        updateData.documents = {
          proof_of_ultimate_beneficial_ownership: { files: [fileId] },
        };
      }
    } else if (targetType === 'person') {
      // Person-level documents
      if (documentType === 'verification.document.front') {
        updateData.verification = { document: { front: fileId } };
      } else if (documentType === 'verification.document.back') {
        updateData.verification = { document: { back: fileId } };
      } else if (documentType === 'verification.additional_document.front') {
        updateData.verification = { additional_document: { front: fileId } };
      } else if (documentType === 'verification.additional_document.back') {
        updateData.verification = { additional_document: { back: fileId } };
      } else if (documentType === 'documents.company_authorization') {
        updateData.documents = { company_authorization: { files: [fileId] } };
      } else if (documentType === 'documents.passport') {
        updateData.documents = { passport: { files: [fileId] } };
      } else if (documentType === 'documents.visa') {
        updateData.documents = { visa: { files: [fileId] } };
      }
    }

    return updateData;
  }

  /**
   * Handle Stripe errors consistently
   */
  private handleStripeError(error: any, defaultMessage: string): ApiResponse<any> {
    logger.error(defaultMessage, {
      error: error instanceof Error ? error.message : 'Unknown error',
    });

    if (error instanceof Stripe.errors.StripeError) {
      return {
        success: false,
        error: {
          error: {
            type: error.type,
            code: error.code,
            message: error.message,
            param: error.param,
            decline_code: error.decline_code,
          },
        },
      };
    }

    return {
      success: false,
      error: {
        error: {
          type: 'api_error',
          message: defaultMessage,
        },
      },
    };
  }

  /**
   * Validate Stripe API key
   */
  async validateApiKey(): Promise<boolean> {
    try {
      await this.stripe.accounts.list({ limit: 1 });
      return true;
    } catch (error) {
      logger.error('Stripe API key validation failed', {
        error: error instanceof Error ? error.message : 'Unknown error',
      });
      return false;
    }
  }
}
