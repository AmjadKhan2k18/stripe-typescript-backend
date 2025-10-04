# Stripe Connect API - Complete Onboarding Backend

A production-ready TypeScript API for **Stripe Connect API Onboarding**. This backend provides everything you need to build custom onboarding flows for your connected accounts, including person management, document verification, and hosted/embedded onboarding.

## 🚀 Features

### Core Features
- ✅ **Complete TypeScript Support** - Full type definitions for all Stripe Connect parameters
- ✅ **Account Management** - Create, update, retrieve, and manage Stripe Connect accounts
- ✅ **Person Management** - Manage beneficial owners, representatives, directors, and executives
- ✅ **File Upload & Verification** - Upload and attach verification documents
- ✅ **Requirements Tracking** - Track currently_due, eventually_due, and past_due requirements
- ✅ **Hosted Onboarding** - Generate Account Links for Stripe-hosted flows
- ✅ **Embedded Onboarding** - Generate Account Sessions for embedded components
- ✅ **Comprehensive Validation** - Joi-based validation for all input parameters
- ✅ **Error Handling** - Proper error handling with detailed error responses
- ✅ **Logging** - Winston-based logging with file and console output
- ✅ **Security** - Helmet security middleware and CORS configuration
- ✅ **Interactive Swagger UI** - Beautiful, interactive API documentation
- ✅ **Health Checks** - Health check endpoint with Stripe API validation

### 🔐 Security Architecture

```
Mobile/Web Frontend → YOUR Backend API → Stripe API
(no secrets)           (has secret key)   (receives calls)
```

**Your Stripe Secret Key is stored ONLY on the backend** - Never exposed to clients!

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Stripe account with API keys

### 🎯 Super Quick Start (Recommended for Beginners)

1. **Install Node.js** (if you don't have it):
```bash
./install-node.sh
```

2. **Run the quick start script**:
```bash
./quick-start.sh
```

3. **Open Swagger UI** in your browser:
```
http://localhost:3000/api-docs
```

That's it! The script will guide you through everything.

### 📋 Manual Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up environment variables**:
```bash
cp env.example .env
```

3. **Configure your `.env` file**:
```env
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
```

4. **Build and start the application**:
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

### 🧪 Test the API

Run the test script to verify everything is working:
```bash
./test-api.sh
```

### 📚 Access Points

- **Main API**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/api-docs` ⭐ **Start here!**
- **Health Check**: `http://localhost:3000/health`
- **API Documentation**: `http://localhost:3000/api/docs`
- **Stripe Connect Docs**: See `STRIPE_CONNECT_API.md` for complete documentation

## API Endpoints

### 📋 Complete API Reference

For **complete Stripe Connect API documentation**, including:
- Person Management (beneficial owners, representatives, etc.)
- File Upload & Document Management
- Account Requirements Tracking
- Hosted Onboarding (Account Links)
- Embedded Onboarding (Account Sessions)
- Complete workflow examples

**See: [STRIPE_CONNECT_API.md](./STRIPE_CONNECT_API.md)**

### Account Management Endpoints

#### Create Account
**POST** `/api/accounts`

Creates a new Stripe Connect account with the specified parameters.

#### Example Request
```bash
curl -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "country": "US",
    "email": "jenny.rosen@example.com",
    "controller": {
      "fees": {"payer": "application"},
      "losses": {"payments": "application"},
      "stripe_dashboard": {"type": "express"}
    }
  }'
```

#### Example Response
```json
{
  "success": true,
  "data": {
    "id": "acct_1Nv0FGQ9RKHgCVdK",
    "object": "account",
    "business_profile": {...},
    "business_type": null,
    "capabilities": {},
    "charges_enabled": false,
    "controller": {...},
    "country": "US",
    "created": 1695830751,
    "default_currency": "usd",
    "details_submitted": false,
    "email": "jenny.rosen@example.com",
    ...
  },
  "message": "Account created successfully"
}
```

### Get Account
**GET** `/api/accounts/:accountId`

Retrieves a specific Stripe account by ID.

#### Example Request
```bash
curl http://localhost:3000/api/accounts/acct_1Nv0FGQ9RKHgCVdK
```

### Update Account
**PUT** `/api/accounts/:accountId`

Updates an existing Stripe account.

#### Example Request
```bash
curl -X PUT http://localhost:3000/api/accounts/acct_1Nv0FGQ9RKHgCVdK \
  -H "Content-Type: application/json" \
  -d '{
    "business_type": "company",
    "company": {
      "name": "Updated Company Name"
    }
  }'
```

### List Accounts
**GET** `/api/accounts`

Lists all Stripe accounts with optional limit.

#### Example Request
```bash
curl "http://localhost:3000/api/accounts?limit=20"
```

### Health Check
**GET** `/health`

Checks the health of the API and Stripe connection.

#### Example Request
```bash
curl http://localhost:3000/health
```

### API Documentation
**GET** `/api/docs`

Returns comprehensive API documentation with examples.

#### Example Request
```bash
curl http://localhost:3000/api/docs
```

## 📚 Swagger Documentation

The API includes **interactive Swagger documentation** that makes it easy to explore and test all endpoints.

### Access Swagger UI
Open your browser and go to:
```
http://localhost:3000/api-docs
```

### What You Can Do with Swagger

1. **🔍 Browse All Endpoints** - See every available API endpoint
2. **📖 Read Documentation** - Detailed descriptions and examples
3. **🧪 Test Live API Calls** - Make real requests directly in the browser
4. **📋 View Schemas** - Understand the data structures
5. **💡 See Examples** - Pre-built examples for different account types
6. **✅ Validate Requests** - Built-in validation and error handling

### Swagger Features

- **Interactive Testing** - Click "Try it out" to test any endpoint
- **Example Requests** - Pre-filled examples for Express, Custom, and Individual accounts
- **Response Examples** - See what responses look like
- **Schema Validation** - Understand required and optional fields
- **Error Documentation** - See all possible error responses

### Quick Test with Swagger

1. Go to `http://localhost:3000/api-docs`
2. Find "POST /api/accounts"
3. Click "Try it out"
4. Use the "Express Account" example
5. Click "Execute"
6. See your new account created!

This is the **easiest way** to explore the API and understand how it works.

## Account Types

### Express Account
```json
{
  "country": "US",
  "email": "merchant@example.com",
  "controller": {
    "fees": {"payer": "application"},
    "losses": {"payments": "application"},
    "stripe_dashboard": {"type": "express"}
  }
}
```

### Custom Account
```json
{
  "type": "custom",
  "country": "US",
  "email": "business@example.com",
  "business_type": "company",
  "company": {
    "name": "Example Corp",
    "address": {
      "line1": "123 Main St",
      "city": "San Francisco",
      "state": "CA",
      "postal_code": "94105",
      "country": "US"
    }
  },
  "capabilities": {
    "card_payments": {"requested": true},
    "transfers": {"requested": true}
  }
}
```

### Standard Account
```json
{
  "type": "standard",
  "country": "US",
  "email": "standard@example.com"
}
```

## Supported Parameters

The API supports all Stripe account creation parameters including:

### Business Information
- `business_profile` - Business information and settings
- `business_type` - Type of business (company, individual, etc.)
- `company` - Company-specific information
- `individual` - Individual-specific information

### Account Configuration
- `capabilities` - Payment capabilities to enable
- `controller` - Account controller settings
- `settings` - Account-specific settings
- `type` - Account type (custom, express, standard)

### Verification & Compliance
- `documents` - Required verification documents
- `tos_acceptance` - Terms of service acceptance
- `metadata` - Custom key-value pairs

### Financial
- `external_account` - Bank account or card for payouts
- `default_currency` - Default currency for the account
- `country` - Account country

## Error Handling

The API provides detailed error responses following Stripe's error format:

```json
{
  "success": false,
  "error": {
    "error": {
      "type": "invalid_request_error",
      "code": "parameter_invalid_empty",
      "message": "The country parameter is required.",
      "param": "country"
    }
  }
}
```

## Validation

All input parameters are validated using Joi schemas with:
- Type checking
- Required field validation
- Format validation (emails, URLs, dates, etc.)
- Enum value validation
- Nested object validation

## Logging

The API uses Winston for comprehensive logging:
- Request/response logging
- Error logging with stack traces
- Structured JSON logging
- File rotation and size limits
- Console output in development

## Development

### Scripts
```bash
npm run dev      # Start development server with hot reload
npm run build    # Build TypeScript to JavaScript
npm start        # Start production server
npm test         # Run tests
npm run lint     # Run ESLint
npm run lint:fix # Fix ESLint issues
```

### Project Structure
```
src/
├── controllers/
│   ├── account.controller.ts          # Account management
│   ├── stripe-connect.controller.ts   # Stripe Connect operations
│   └── payment.controller.ts          # Payment processing
├── middleware/
│   ├── validation.ts                  # Request validation
│   └── upload.ts                      # File upload handling
├── routes/
│   ├── account.routes.ts              # Account routes
│   ├── stripe-connect.routes.ts       # Connect routes
│   ├── payment.routes.ts              # Payment routes
│   └── health.routes.ts               # Health check
├── services/
│   ├── stripe.service.ts              # Stripe account service
│   ├── stripe-connect.service.ts      # Stripe Connect service
│   └── payment.service.ts             # Payment service
├── types/
│   ├── stripe.ts                      # Stripe types
│   └── stripe-connect.ts              # Connect types
├── utils/
│   └── logger.ts                      # Winston logger
├── config/
│   └── swagger.ts                     # Swagger configuration
├── app.ts                              # Express app
└── index.ts                            # Entry point
```

## Security

- Helmet middleware for security headers
- CORS configuration
- Input validation and sanitization
- Environment variable protection
- Error message sanitization

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Run linting and tests
6. Submit a pull request

## License

MIT License - see LICENSE file for details.

## 📚 Documentation

- **[STRIPE_CONNECT_API.md](./STRIPE_CONNECT_API.md)** - Complete Stripe Connect API documentation
- **[Swagger UI](http://localhost:3000/api-docs)** - Interactive API explorer
- **[Stripe Connect Docs](https://stripe.com/docs/connect)** - Official Stripe documentation
- **[API Onboarding Guide](https://stripe.com/docs/connect/api-onboarding)** - Stripe's onboarding guide

## 🎯 Quick Examples

### Example 1: Create and Onboard an Individual

```bash
# 1. Create account
curl -X POST http://localhost:3000/api/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "type": "custom",
    "country": "US",
    "email": "seller@example.com",
    "business_type": "individual",
    "capabilities": {
      "card_payments": {"requested": true},
      "transfers": {"requested": true}
    }
  }'

# Response: { "data": { "id": "acct_xxxxx", ... } }

# 2. Update with individual info
curl -X PUT http://localhost:3000/api/accounts/acct_xxxxx \
  -H "Content-Type: application/json" \
  -d '{
    "individual": {
      "first_name": "John",
      "last_name": "Doe",
      "email": "john@example.com",
      "dob": {"day": 1, "month": 1, "year": 1990},
      "address": {
        "line1": "123 Main St",
        "city": "San Francisco",
        "state": "CA",
        "postal_code": "94105",
        "country": "US"
      }
    },
    "business_profile": {
      "url": "https://example.com",
      "product_description": "Handmade goods"
    },
    "tos_acceptance": {
      "date": 1234567890,
      "ip": "192.168.1.1"
    }
  }'

# 3. Check requirements
curl http://localhost:3000/api/connect/accounts/acct_xxxxx/requirements
```

### Example 2: Add a Beneficial Owner

```bash
# Create a person (beneficial owner)
curl -X POST http://localhost:3000/api/connect/accounts/acct_xxxxx/persons \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Jane",
    "last_name": "Smith",
    "email": "jane@example.com",
    "dob": {"day": 15, "month": 6, "year": 1985},
    "address": {
      "line1": "456 Oak Ave",
      "city": "Los Angeles",
      "state": "CA",
      "postal_code": "90001",
      "country": "US"
    },
    "relationship": {
      "owner": true,
      "percent_ownership": 25.0
    }
  }'
```

### Example 3: Upload Verification Document

```bash
# Upload file
curl -X POST http://localhost:3000/api/connect/accounts/acct_xxxxx/files \
  -F "file=@/path/to/id_document.jpg" \
  -F "purpose=identity_document"

# Response: { "data": { "id": "file_xxxxx", ... } }

# Attach to account
curl -X PUT http://localhost:3000/api/accounts/acct_xxxxx \
  -H "Content-Type: application/json" \
  -d '{
    "individual": {
      "verification": {
        "document": {
          "front": "file_xxxxx"
        }
      }
    }
  }'
```

### Example 4: Generate Hosted Onboarding Link

```bash
curl -X POST http://localhost:3000/api/connect/accounts/acct_xxxxx/account-links \
  -H "Content-Type: application/json" \
  -d '{
    "refresh_url": "https://yourapp.com/refresh",
    "return_url": "https://yourapp.com/complete",
    "type": "account_onboarding"
  }'

# Response: { "data": { "url": "https://connect.stripe.com/setup/s/xxxxx" } }
# Redirect user to this URL for Stripe-hosted onboarding
```

## Support

For issues and questions:
1. Check **[STRIPE_CONNECT_API.md](./STRIPE_CONNECT_API.md)** for complete documentation
2. Use the **[Swagger UI](http://localhost:3000/api-docs)** for interactive testing
3. Review the **[Stripe Connect documentation](https://stripe.com/docs/connect)**
4. Check the logs for detailed error information
5. Open an issue in the repository
