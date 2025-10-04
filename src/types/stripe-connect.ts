// Stripe Connect API Onboarding Types
// Comprehensive types for Stripe Connect API onboarding following Clean Architecture principles

// ============================================================================
// Person Types (Beneficial Owners, Representatives, Directors, Executives)
// ============================================================================

export interface PersonAddress {
  city?: string;
  country?: string;
  line1?: string;
  line2?: string;
  postal_code?: string;
  state?: string;
}

export interface PersonAddressKana {
  city?: string;
  country?: string;
  line1?: string;
  line2?: string;
  postal_code?: string;
  state?: string;
  town?: string;
}

export interface PersonAddressKanji {
  city?: string;
  country?: string;
  line1?: string;
  line2?: string;
  postal_code?: string;
  state?: string;
  town?: string;
}

export interface PersonDob {
  day: number;
  month: number;
  year: number;
}

export interface PersonRelationship {
  director?: boolean;
  executive?: boolean;
  legal_guardian?: boolean;
  owner?: boolean;
  percent_ownership?: number;
  representative?: boolean;
  title?: string;
  authorizer?: boolean;
}

export interface PersonVerificationDocument {
  back?: string;
  front?: string;
}

export interface PersonVerification {
  additional_document?: PersonVerificationDocument;
  document?: PersonVerificationDocument;
  status?: string;
  details?: string;
  details_code?: string;
}

export interface PersonDocuments {
  company_authorization?: {
    files?: string[];
  };
  passport?: {
    files?: string[];
  };
  visa?: {
    files?: string[];
  };
}

export interface PersonRequirements {
  alternatives?: any[];
  currently_due?: string[];
  errors?: Array<{
    code: string;
    reason: string;
    requirement: string;
  }>;
  eventually_due?: string[];
  past_due?: string[];
  pending_verification?: string[];
}

export interface TosAcceptance {
  date?: number;
  ip?: string;
  user_agent?: string;
}

export interface CreatePersonRequest {
  account_id: string;
  address?: PersonAddress;
  address_kana?: PersonAddressKana;
  address_kanji?: PersonAddressKanji;
  dob?: PersonDob;
  documents?: PersonDocuments;
  email?: string;
  first_name?: string;
  first_name_kana?: string;
  first_name_kanji?: string;
  full_name_aliases?: string[];
  gender?: string;
  id_number?: string;
  id_number_secondary?: string;
  last_name?: string;
  last_name_kana?: string;
  last_name_kanji?: string;
  maiden_name?: string;
  metadata?: Record<string, string>;
  nationality?: string;
  phone?: string;
  political_exposure?: 'existing' | 'none';
  registered_address?: PersonAddress;
  relationship?: PersonRelationship;
  ssn_last_4?: string;
  verification?: PersonVerification;
  additional_tos_acceptances?: {
    account?: TosAcceptance;
  };
}

export interface UpdatePersonRequest extends Partial<CreatePersonRequest> {
  person_id: string;
}

export interface PersonResponse {
  id: string;
  object: 'person';
  account: string;
  address?: PersonAddress;
  address_kana?: PersonAddressKana;
  address_kanji?: PersonAddressKanji;
  created: number;
  dob?: PersonDob;
  email?: string;
  first_name?: string;
  first_name_kana?: string;
  first_name_kanji?: string;
  full_name_aliases?: string[];
  future_requirements?: PersonRequirements;
  gender?: string;
  id_number_provided?: boolean;
  id_number_secondary_provided?: boolean;
  last_name?: string;
  last_name_kana?: string;
  last_name_kanji?: string;
  maiden_name?: string;
  metadata: Record<string, string>;
  nationality?: string;
  phone?: string;
  political_exposure?: string;
  registered_address?: PersonAddress;
  relationship: PersonRelationship;
  requirements?: PersonRequirements;
  ssn_last_4_provided?: boolean;
  verification?: PersonVerification;
}

// ============================================================================
// File Upload Types (Document Verification)
// ============================================================================

export interface UploadFileRequest {
  account_id: string;
  file: Express.Multer.File;
  purpose: 
    | 'account_requirement'
    | 'additional_verification'
    | 'business_icon'
    | 'business_logo'
    | 'customer_signature'
    | 'dispute_evidence'
    | 'identity_document'
    | 'pci_document'
    | 'tax_document_user_upload'
    | 'terminal_reader_splashscreen';
}

export interface FileResponse {
  id: string;
  object: 'file';
  created: number;
  expires_at?: number;
  filename?: string;
  links?: {
    object: 'list';
    data: any[];
    has_more: boolean;
    url: string;
  };
  purpose: string;
  size: number;
  title?: string;
  type?: string;
  url?: string;
}

export interface AttachFileToAccountRequest {
  account_id: string;
  file_id: string;
  document_type: 
    | 'bank_account_ownership_verification'
    | 'company_license'
    | 'company_memorandum_of_association'
    | 'company_ministerial_decree'
    | 'company_registration_verification'
    | 'company_tax_id_verification'
    | 'proof_of_registration'
    | 'proof_of_ultimate_beneficial_ownership'
    | 'company_verification_document_front'
    | 'company_verification_document_back';
}

export interface AttachFileToPersonRequest {
  account_id: string;
  person_id: string;
  file_id: string;
  document_type: 
    | 'verification.document.front'
    | 'verification.document.back'
    | 'verification.additional_document.front'
    | 'verification.additional_document.back'
    | 'documents.company_authorization'
    | 'documents.passport'
    | 'documents.visa';
}

// ============================================================================
// Account Requirements Types
// ============================================================================

export interface AccountRequirements {
  alternatives?: Array<{
    alternative_fields_due: string[];
    original_fields_due: string[];
  }>;
  current_deadline?: number | null;
  currently_due?: string[];
  disabled_reason?: string | null;
  errors?: Array<{
    code: string;
    reason: string;
    requirement: string;
  }>;
  eventually_due?: string[];
  past_due?: string[];
  pending_verification?: string[];
}

export interface GetAccountRequirementsResponse {
  account_id: string;
  requirements: AccountRequirements;
  future_requirements?: AccountRequirements;
  charges_enabled: boolean;
  payouts_enabled: boolean;
  details_submitted: boolean;
}

// ============================================================================
// Account Link Types (Hosted Onboarding)
// ============================================================================

export interface CreateAccountLinkRequest {
  account_id: string;
  refresh_url: string;
  return_url: string;
  type?: 'account_onboarding' | 'account_update';
  collection_options?: {
    fields?: 'currently_due' | 'eventually_due';
    future_requirements?: 'include' | 'omit';
  };
}

export interface AccountLinkResponse {
  object: 'account_link';
  created: number;
  expires_at: number;
  url: string;
}

// ============================================================================
// Account Session Types (Embedded Onboarding)
// ============================================================================

export interface CreateAccountSessionRequest {
  account_id: string;
  components?: {
    account_onboarding?: {
      enabled: boolean;
      features?: {
        external_account_collection?: boolean;
      };
    };
    account_management?: {
      enabled: boolean;
      features?: {
        external_account_collection?: boolean;
      };
    };
    payments?: {
      enabled: boolean;
      features?: {
        refund_management?: boolean;
        capture_payments?: boolean;
        dispute_management?: boolean;
      };
    };
    payouts?: {
      enabled: boolean;
      features?: {
        instant_payouts?: boolean;
        standard_payouts?: boolean;
        edit_payout_schedule?: boolean;
      };
    };
  };
}

export interface AccountSessionResponse {
  object: 'account_session';
  account: string;
  client_secret: string;
  components: any;
  expires_at: number;
  livemode: boolean;
}

// ============================================================================
// Delete Person/Account Types
// ============================================================================

export interface DeletePersonRequest {
  account_id: string;
  person_id: string;
}

export interface DeleteAccountRequest {
  account_id: string;
}

export interface DeleteResponse {
  id: string;
  object: string;
  deleted: boolean;
}

// ============================================================================
// List Persons Types
// ============================================================================

export interface ListPersonsRequest {
  account_id: string;
  limit?: number;
  starting_after?: string;
  ending_before?: string;
  relationship?: {
    director?: boolean;
    executive?: boolean;
    owner?: boolean;
    representative?: boolean;
  };
}

export interface ListPersonsResponse {
  object: 'list';
  data: PersonResponse[];
  has_more: boolean;
  url: string;
}

// ============================================================================
// Common API Response Types
// ============================================================================

export interface ApiError {
  error: {
    type: string;
    code?: string;
    message: string;
    param?: string;
    decline_code?: string;
    doc_url?: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  message?: string;
}
