# Stripe Connect API - Backend Documentation

## Overview

This backend API provides complete Stripe Connect onboarding functionality, including:

- **Person Management** - Create and manage beneficial owners, representatives, directors, and executives
- **File Upload** - Upload and attach verification documents
- **Account Requirements** - Track verification requirements (currently_due, eventually_due, past_due)
- **Hosted Onboarding** - Generate Account Links for Stripe-hosted onboarding flows
- **Embedded Onboarding** - Generate Account Sessions for embedded Connect components
- **Account Management** - Full CRUD operations for Stripe Connect accounts

## 🔒 Security Architecture

```
Mobile/Web Frontend → YOUR Backend API → Stripe API
(no secrets)           (has secret key)   (receives calls)
```

**IMPORTANT**: The Stripe Secret Key is stored **only on the backend**. The frontend never has access to it.

## Base URL

```
http://localhost:3000/api
```

## API Endpoints

### 1. Account Management

#### Create Account
```http
POST /api/accounts
Content-Type: application/json

{
  "type": "custom",
  "country": "US",
  "email": "user@example.com",
  "business_type": "individual",
  "capabilities": {
    "card_payments": { "requested": true },
    "transfers": { "requested": true }
  }
}
```

#### Get Account
```http
GET /api/accounts/:accountId
```

#### Update Account
```http
PUT /api/accounts/:accountId
Content-Type: application/json

{
  "business_profile": {
    "url": "https://example.com",
    "product_description": "Software services"
  }
}
```

#### List Accounts
```http
GET /api/accounts?limit=10
```

---

### 2. Person Management (Beneficial Owners, Representatives, etc.)

#### Create Person
```http
POST /api/connect/accounts/:accountId/persons
Content-Type: application/json

{
  "first_name": "Jane",
  "last_name": "Smith",
  "email": "jane@example.com",
  "dob": {
    "day": 15,
    "month": 6,
    "year": 1985
  },
  "address": {
    "line1": "456 Oak Ave",
    "city": "Los Angeles",
    "state": "CA",
    "postal_code": "90001",
    "country": "US"
  },
  "relationship": {
    "owner": true,
    "percent_ownership": 50.0,
    "representative": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "person_xxxxx",
    "object": "person",
    "account": "acct_xxxxx",
    "first_name": "Jane",
    "last_name": "Smith",
    "relationship": {
      "owner": true,
      "representative": true,
      "percent_ownership": 50.0
    },
    "requirements": {
      "currently_due": [],
      "eventually_due": [],
      "past_due": []
    }
  },
  "message": "Person created successfully"
}
```

#### Get Person
```http
GET /api/connect/accounts/:accountId/persons/:personId
```

#### Update Person
```http
PUT /api/connect/accounts/:accountId/persons/:personId
Content-Type: application/json

{
  "phone": "+1234567890",
  "address": {
    "line1": "789 New Street",
    "city": "San Francisco",
    "state": "CA",
    "postal_code": "94105",
    "country": "US"
  }
}
```

#### Delete Person
```http
DELETE /api/connect/accounts/:accountId/persons/:personId
```

#### List Persons
```http
GET /api/connect/accounts/:accountId/persons?limit=10
```

**Filter by relationship:**
```http
GET /api/connect/accounts/:accountId/persons?relationship={"owner":true}
```

---

### 3. File Upload & Document Management

#### Upload File
```http
POST /api/connect/accounts/:accountId/files
Content-Type: multipart/form-data

file: [binary file data]
purpose: account_requirement
```

**Supported file types:** JPEG, JPG, PNG, GIF, PDF  
**Max file size:** 10MB

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "file_xxxxx",
    "object": "file",
    "created": 1234567890,
    "filename": "id_document.jpg",
    "purpose": "account_requirement",
    "size": 123456
  },
  "message": "File uploaded successfully"
}
```

#### Attach File to Account
```http
POST /api/connect/accounts/:accountId/attach-file
Content-Type: application/json

{
  "file_id": "file_xxxxx",
  "document_type": "company_verification_document_front"
}
```

**Supported document types for accounts:**
- `bank_account_ownership_verification`
- `company_license`
- `company_memorandum_of_association`
- `company_ministerial_decree`
- `company_registration_verification`
- `company_tax_id_verification`
- `proof_of_registration`
- `proof_of_ultimate_beneficial_ownership`
- `company_verification_document_front`
- `company_verification_document_back`

#### Attach File to Person
```http
POST /api/connect/accounts/:accountId/persons/:personId/attach-file
Content-Type: application/json

{
  "file_id": "file_xxxxx",
  "document_type": "verification.document.front"
}
```

**Supported document types for persons:**
- `verification.document.front` - Front of ID document
- `verification.document.back` - Back of ID document
- `verification.additional_document.front` - Front of additional document (e.g., address proof)
- `verification.additional_document.back` - Back of additional document
- `documents.company_authorization` - Company authorization letter
- `documents.passport` - Passport
- `documents.visa` - Visa document

---

### 4. Account Requirements

#### Get Account Requirements
```http
GET /api/connect/accounts/:accountId/requirements
```

**Response:**
```json
{
  "success": true,
  "data": {
    "account_id": "acct_xxxxx",
    "charges_enabled": false,
    "payouts_enabled": false,
    "details_submitted": false,
    "requirements": {
      "currently_due": [
        "business_profile.product_description",
        "business_profile.support_phone",
        "external_account",
        "tos_acceptance.date",
        "tos_acceptance.ip"
      ],
      "eventually_due": [
        "business_profile.product_description",
        "business_profile.support_phone",
        "external_account"
      ],
      "past_due": [],
      "pending_verification": [],
      "current_deadline": null,
      "disabled_reason": "requirements.past_due",
      "errors": []
    },
    "future_requirements": {
      "currently_due": [],
      "eventually_due": [],
      "past_due": [],
      "pending_verification": []
    }
  },
  "message": "Account requirements retrieved successfully"
}
```

**Understanding Requirements:**
- `currently_due` - Must be provided immediately
- `eventually_due` - Will become required in the future
- `past_due` - Overdue requirements (can cause account restrictions)
- `pending_verification` - Currently being verified by Stripe
- `errors` - Verification errors that need to be fixed

---

### 5. Hosted Onboarding (Account Links)

#### Create Account Link
```http
POST /api/connect/accounts/:accountId/account-links
Content-Type: application/json

{
  "refresh_url": "https://yourapp.com/onboarding/refresh",
  "return_url": "https://yourapp.com/onboarding/complete",
  "type": "account_onboarding",
  "collection_options": {
    "fields": "currently_due",
    "future_requirements": "include"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "object": "account_link",
    "created": 1234567890,
    "expires_at": 1234571490,
    "url": "https://connect.stripe.com/setup/s/xxxxx"
  },
  "message": "Account link created successfully"
}
```

**Usage:**
1. Create an account link
2. Redirect the user to the returned `url`
3. User completes onboarding on Stripe's hosted page
4. User is redirected to your `return_url` on success
5. If the link expires, user is redirected to your `refresh_url`

---

### 6. Embedded Onboarding (Account Sessions)

#### Create Account Session
```http
POST /api/connect/accounts/:accountId/account-sessions
Content-Type: application/json

{
  "components": {
    "account_onboarding": {
      "enabled": true,
      "features": {
        "external_account_collection": true
      }
    },
    "account_management": {
      "enabled": true
    }
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "object": "account_session",
    "account": "acct_xxxxx",
    "client_secret": "acct_session_secret_xxxxx",
    "expires_at": 1234571490,
    "livemode": false,
    "components": {
      "account_onboarding": {
        "enabled": true
      }
    }
  },
  "message": "Account session created successfully"
}
```

**Usage with Frontend:**
1. Create an account session on your backend
2. Send the `client_secret` to your frontend
3. Initialize ConnectJS with the client secret:

```javascript
import {loadConnectAndInitialize} from '@stripe/connect-js';

const stripeConnectInstance = loadConnectAndInitialize({
  publishableKey: 'pk_test_xxxxx',
  fetchClientSecret: async () => {
    // Fetch from your backend
    const response = await fetch('/api/connect/accounts/acct_xxxxx/account-sessions');
    const data = await response.json();
    return data.data.client_secret;
  },
});
```

4. Render the embedded component:

```javascript
const accountOnboarding = stripeConnectInstance.create('account-onboarding');
container.appendChild(accountOnboarding);
```

---

## Complete Onboarding Flow Example

### Scenario: Onboard an individual seller

#### Step 1: Create Account
```http
POST /api/accounts
{
  "type": "custom",
  "country": "US",
  "email": "seller@example.com",
  "business_type": "individual",
  "capabilities": {
    "card_payments": { "requested": true },
    "transfers": { "requested": true }
  }
}
```

#### Step 2: Check Requirements
```http
GET /api/connect/accounts/acct_xxxxx/requirements
```

Response shows:
```json
{
  "requirements": {
    "currently_due": [
      "business_profile.url",
      "business_profile.product_description",
      "individual.first_name",
      "individual.last_name",
      "individual.dob.day",
      "individual.dob.month",
      "individual.dob.year",
      "individual.address.line1",
      "individual.address.city",
      "individual.address.state",
      "individual.address.postal_code",
      "individual.ssn_last_4",
      "tos_acceptance.date",
      "tos_acceptance.ip"
    ]
  }
}
```

#### Step 3: Update Account with Information
```http
PUT /api/accounts/acct_xxxxx
{
  "business_profile": {
    "url": "https://sellershop.com",
    "product_description": "Handmade crafts"
  },
  "individual": {
    "first_name": "John",
    "last_name": "Doe",
    "email": "seller@example.com",
    "dob": {
      "day": 1,
      "month": 1,
      "year": 1990
    },
    "address": {
      "line1": "123 Main St",
      "city": "San Francisco",
      "state": "CA",
      "postal_code": "94105",
      "country": "US"
    },
    "ssn_last_4": "1234"
  },
  "tos_acceptance": {
    "date": 1234567890,
    "ip": "192.168.1.1"
  }
}
```

#### Step 4: Upload ID Document (if needed)
```http
POST /api/connect/accounts/acct_xxxxx/files
[multipart form with file and purpose=identity_document]
```

#### Step 5: Attach Document
```http
POST /api/accounts/acct_xxxxx
{
  "individual": {
    "verification": {
      "document": {
        "front": "file_xxxxx"
      }
    }
  }
}
```

#### Step 6: Verify Completion
```http
GET /api/connect/accounts/acct_xxxxx/requirements
```

Response:
```json
{
  "charges_enabled": true,
  "payouts_enabled": true,
  "requirements": {
    "currently_due": [],
    "eventually_due": [],
    "past_due": []
  }
}
```

**Account is now fully onboarded! 🎉**

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "success": false,
  "error": {
    "error": {
      "type": "invalid_request_error",
      "code": "account_invalid",
      "message": "No such account: acct_xxxxx",
      "param": "account"
    }
  }
}
```

**Common error types:**
- `invalid_request_error` - Invalid parameters or request
- `api_error` - Stripe API error
- `authentication_error` - Invalid API key
- `rate_limit_error` - Too many requests
- `validation_error` - Validation failed

---

## Environment Variables

Create a `.env` file:

```bash
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
PORT=3000
NODE_ENV=development
```

**⚠️ CRITICAL**: Never commit your `.env` file or expose your secret key!

---

## Testing

### Test Mode
All API calls use your test mode secret key (`sk_test_...`). No real money is moved.

### Test Data
Use Stripe's test data for verification:

**Test SSN (US):**
- `000000000` - Successful verification
- `111111111` - Failed verification

**Test ID Numbers:**
- See [Stripe Testing Documentation](https://stripe.com/docs/connect/testing)

---

## Webhooks

Set up webhooks to listen for account updates:

```http
POST https://yourapp.com/webhooks/stripe

{
  "type": "account.updated",
  "data": {
    "object": {
      "id": "acct_xxxxx",
      "requirements": {
        "currently_due": [],
        "past_due": []
      },
      "charges_enabled": true,
      "payouts_enabled": true
    }
  }
}
```

**Important events:**
- `account.updated` - Account information or requirements changed
- `account.external_account.created` - Bank account added
- `capability.updated` - Capability status changed
- `person.created` - Person added to account
- `person.updated` - Person information changed

---

## Best Practices

### 1. Incremental vs Up-front Onboarding

**Incremental** (Recommended for quick starts):
- Collect only `currently_due` requirements
- Let users start quickly
- Request more info as needed

**Up-front** (Recommended for compliance):
- Collect both `currently_due` and `eventually_due`
- Complete verification immediately
- Avoid future interruptions

### 2. Security
- ✅ Store Stripe keys in environment variables
- ✅ Use HTTPS in production
- ✅ Validate all inputs
- ✅ Rate limit your endpoints
- ❌ Never expose secret keys to frontend
- ❌ Never commit `.env` files

### 3. User Experience
- Show progress indicators during onboarding
- Provide clear error messages
- Auto-save form data
- Allow users to resume onboarding
- Display requirements in logical groups

### 4. Monitoring
- Track account creation success rates
- Monitor verification failure reasons
- Set up alerts for past_due requirements
- Log all API errors

---

## Support

For Stripe-specific questions:
- [Stripe Connect Documentation](https://stripe.com/docs/connect)
- [Stripe API Reference](https://stripe.com/docs/api)
- [Stripe Support](https://support.stripe.com/)

For backend issues:
- Check logs in console
- Review error responses
- Test with Stripe CLI
- Use Stripe Dashboard for debugging

---

## Quick Start Commands

```bash
# Install dependencies
npm install

# Set up environment
cp env.example .env
# Edit .env and add your Stripe secret key

# Run in development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Test API
curl http://localhost:3000/health
```

---

## API Playground

Visit `http://localhost:3000/api-docs` for interactive Swagger documentation!

---

**Ready to onboard!** 🚀
