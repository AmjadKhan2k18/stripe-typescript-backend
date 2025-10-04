import { Router } from 'express';
import { StripeConnectController } from '../controllers/stripe-connect.controller';
import { uploadSingle, handleUploadError } from '../middleware/upload';

const router = Router();
const connectController = new StripeConnectController();

// ============================================================================
// Person Management Routes
// ============================================================================

/**
 * @swagger
 * /api/connect/accounts/{accountId}/persons:
 *   post:
 *     summary: Create a person (beneficial owner, representative, director, executive)
 *     description: Creates a person on a connected account for verification purposes
 *     tags: [Stripe Connect - Persons]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *         description: Connected account ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               first_name:
 *                 type: string
 *               last_name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *               dob:
 *                 type: object
 *                 properties:
 *                   day:
 *                     type: integer
 *                   month:
 *                     type: integer
 *                   year:
 *                     type: integer
 *               address:
 *                 type: object
 *               relationship:
 *                 type: object
 *                 properties:
 *                   owner:
 *                     type: boolean
 *                   representative:
 *                     type: boolean
 *                   executive:
 *                     type: boolean
 *                   director:
 *                     type: boolean
 *                   percent_ownership:
 *                     type: number
 *     responses:
 *       201:
 *         description: Person created successfully
 *       400:
 *         description: Bad request
 */
router.post('/accounts/:accountId/persons', connectController.createPerson);

/**
 * @swagger
 * /api/connect/accounts/{accountId}/persons:
 *   get:
 *     summary: List all persons on a connected account
 *     description: Retrieves a list of persons associated with a connected account
 *     tags: [Stripe Connect - Persons]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *         description: Connected account ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of persons to return
 *     responses:
 *       200:
 *         description: Persons retrieved successfully
 */
router.get('/accounts/:accountId/persons', connectController.listPersons);

/**
 * @swagger
 * /api/connect/accounts/{accountId}/persons/{personId}:
 *   get:
 *     summary: Get a specific person
 *     description: Retrieves details of a specific person on a connected account
 *     tags: [Stripe Connect - Persons]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: personId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Person retrieved successfully
 *       404:
 *         description: Person not found
 */
router.get('/accounts/:accountId/persons/:personId', connectController.getPerson);

/**
 * @swagger
 * /api/connect/accounts/{accountId}/persons/{personId}:
 *   put:
 *     summary: Update a person
 *     description: Updates a person's information on a connected account
 *     tags: [Stripe Connect - Persons]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: personId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Person updated successfully
 */
router.put('/accounts/:accountId/persons/:personId', connectController.updatePerson);

/**
 * @swagger
 * /api/connect/accounts/{accountId}/persons/{personId}:
 *   delete:
 *     summary: Delete a person
 *     description: Deletes a person from a connected account
 *     tags: [Stripe Connect - Persons]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: personId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Person deleted successfully
 */
router.delete(
  '/accounts/:accountId/persons/:personId',
  connectController.deletePerson
);

// ============================================================================
// File Upload & Document Management Routes
// ============================================================================

/**
 * @swagger
 * /api/connect/accounts/{accountId}/files:
 *   post:
 *     summary: Upload a verification document
 *     description: Uploads a file (document) for verification purposes
 *     tags: [Stripe Connect - Files]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               purpose:
 *                 type: string
 *                 enum: [account_requirement, identity_document, additional_verification]
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *       400:
 *         description: Invalid file or upload error
 */
router.post(
  '/accounts/:accountId/files',
  uploadSingle,
  handleUploadError,
  connectController.uploadFile
);

/**
 * @swagger
 * /api/connect/accounts/{accountId}/attach-file:
 *   post:
 *     summary: Attach a file to an account
 *     description: Attaches an uploaded file to a specific field on the account for verification
 *     tags: [Stripe Connect - Files]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - file_id
 *               - document_type
 *             properties:
 *               file_id:
 *                 type: string
 *               document_type:
 *                 type: string
 *                 enum:
 *                   - bank_account_ownership_verification
 *                   - company_license
 *                   - company_memorandum_of_association
 *                   - company_ministerial_decree
 *                   - company_registration_verification
 *                   - company_tax_id_verification
 *                   - proof_of_registration
 *                   - proof_of_ultimate_beneficial_ownership
 *                   - company_verification_document_front
 *                   - company_verification_document_back
 *     responses:
 *       200:
 *         description: File attached successfully
 */
router.post(
  '/accounts/:accountId/attach-file',
  connectController.attachFileToAccount
);

/**
 * @swagger
 * /api/connect/accounts/{accountId}/persons/{personId}/attach-file:
 *   post:
 *     summary: Attach a file to a person
 *     description: Attaches an uploaded file to a specific field on a person for verification
 *     tags: [Stripe Connect - Files]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: personId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - file_id
 *               - document_type
 *             properties:
 *               file_id:
 *                 type: string
 *               document_type:
 *                 type: string
 *                 enum:
 *                   - verification.document.front
 *                   - verification.document.back
 *                   - verification.additional_document.front
 *                   - verification.additional_document.back
 *                   - documents.company_authorization
 *                   - documents.passport
 *                   - documents.visa
 *     responses:
 *       200:
 *         description: File attached successfully
 */
router.post(
  '/accounts/:accountId/persons/:personId/attach-file',
  connectController.attachFileToPerson
);

// ============================================================================
// Account Requirements Route
// ============================================================================

/**
 * @swagger
 * /api/connect/accounts/{accountId}/requirements:
 *   get:
 *     summary: Get account requirements
 *     description: Retrieves the verification requirements for a connected account
 *     tags: [Stripe Connect - Requirements]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Requirements retrieved successfully
 */
router.get(
  '/accounts/:accountId/requirements',
  connectController.getAccountRequirements
);

// ============================================================================
// Account Link Routes (Hosted Onboarding)
// ============================================================================

/**
 * @swagger
 * /api/connect/accounts/{accountId}/account-links:
 *   post:
 *     summary: Create an account link for hosted onboarding
 *     description: Creates a short-lived URL for Stripe-hosted onboarding
 *     tags: [Stripe Connect - Onboarding]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refresh_url
 *               - return_url
 *             properties:
 *               refresh_url:
 *                 type: string
 *                 description: URL to redirect if link expires
 *               return_url:
 *                 type: string
 *                 description: URL to redirect after completion
 *               type:
 *                 type: string
 *                 enum: [account_onboarding, account_update]
 *               collection_options:
 *                 type: object
 *     responses:
 *       201:
 *         description: Account link created successfully
 */
router.post(
  '/accounts/:accountId/account-links',
  connectController.createAccountLink
);

// ============================================================================
// Account Session Routes (Embedded Onboarding)
// ============================================================================

/**
 * @swagger
 * /api/connect/accounts/{accountId}/account-sessions:
 *   post:
 *     summary: Create an account session for embedded onboarding
 *     description: Creates a session for embedded Connect components
 *     tags: [Stripe Connect - Onboarding]
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               components:
 *                 type: object
 *                 properties:
 *                   account_onboarding:
 *                     type: object
 *                     properties:
 *                       enabled:
 *                         type: boolean
 *                       features:
 *                         type: object
 *     responses:
 *       201:
 *         description: Account session created successfully
 */
router.post(
  '/accounts/:accountId/account-sessions',
  connectController.createAccountSession
);

export default router;
