# SOP FRONT END

An Interface Standard Operating Procedure (SOP) management built with Node.js, NextJS, and MySQL.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Security](#security)
- [Development](#development)
- [Deployment](#deployment)

## Features

- **SOP Management**: Create, update, list, and revoke Standard Operating Procedures
- **User Management**: User registration, authentication, role-based access control
- **Meeting Management**: Schedule and manage meetings with participants
- **Notification System**: Send and manage notifications
- **Proposal Management**: Submit, review, approve/decline proposals
- **Security Features**:
  - JWT-based authentication
  - SQL injection prevention
  - XSS protection
  - Rate limiting
  - Input validation and sanitization
- **Comprehensive Testing**: Unit tests and integration tests with high coverage

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Next.js
- **Database**: MySQL 8.0
- **Authentication**: JWT (JSON Web Tokens)
- **Testing**: Jest (unit tests), Bash/curl (integration tests)
- **Security**: Helmet, bcrypt, express-rate-limit
- **Containerization**: Docker & Docker Compose

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- MySQL 8.0 or higher
- npm 9.x or higher
- Docker & Docker Compose (optional)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd sop-6
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Set up the database**

   ```bash
   # Using Docker Compose
   docker-compose up -d mysql

   # Wait for MySQL to be ready
   sleep 10

   # Run migrations (if available)
   npm run migrate
   ```

5. **Start the server**

   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

6. **Verify the server is running**

   ```bash
   curl http://localhost:8897/health
   ```

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and start
docker-compose up -d --build
```

## API Documentation

### Base URL

```
http://localhost:8897
```

### Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:

```bash
Authorization: Bearer <your-token>
```

### Health Check

```bash
GET /health
```

Returns service health status and database connectivity.

### User Endpoints

- `POST /v1/user/login` - User login (no auth required)
- `POST /v1/user/register` - Register new user (auth required)
- `PATCH /v1/user/update/:id` - Update user
- `GET /v1/user/:page/:filter/:keyword` - List users with pagination
- `GET /v1/user/detail/:id` - Get user details
- `PATCH /v1/user/tambahRole/:id` - Add role to user
- `PATCH /v1/user/hapusRole/:id` - Remove role from user
- `DELETE /v1/user/hapus/:id` - Delete user

### SOP Endpoints

- `POST /v1/sop/simpan` - Create new SOP
- `PATCH /v1/sop/update/:id` - Update SOP
- `GET /v1/sop/:page/:filter/:keyword` - List SOPs with pagination
- `GET /v1/sop/detail/:id` - Get SOP details
- `DELETE /v1/sop/revoke/:id` - Revoke SOP

### Pengajuan (Proposal) Endpoints

- `POST /v1/pengajuan/submit` - Submit new proposal
- `PATCH /v1/pengajuan/update/:id` - Update proposal
- `GET /v1/pengajuan/:page/:filter/:keyword` - List proposals
- `GET /v1/pengajuan/detail/:id` - Get proposal details
- `PATCH /v1/pengajuan/approve/:id` - Approve proposal
- `PATCH /v1/pengajuan/decline/:id` - Decline proposal
- `DELETE /v1/pengajuan/hapus/:id` - Delete proposal

### Meeting Endpoints

- `POST /v1/meeting/buat` - Create new meeting
- `PATCH /v1/meeting/update/:id` - Update meeting
- `GET /v1/meeting/:page/:filter/:keyword` - List meetings
- `GET /v1/meeting/detail/:id` - Get meeting details
- `PATCH /v1/meeting/tambahPeserta/:id` - Add participant
- `PATCH /v1/meeting/hapusPeserta/:id` - Remove participant
- `DELETE /v1/meeting/hapus/:id` - Delete meeting

### Notification Endpoints

- `POST /v1/notif/kirim` - Send notification
- `PATCH /v1/notif/update/:id` - Update notification
- `GET /v1/notif/:page/:filter/:keyword` - List notifications
- `GET /v1/notif/detail/:id` - Get notification details

For detailed API documentation, see [endpoints.md](./reffs/vibe/enpoints.md).

## Testing

### Unit Tests

Run the unit test suite with Jest:

```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm test -- --coverage
```

#### Unit Test Coverage

- **Models**: 100% coverage (User, SOP, Meeting, Notification, Proposal)
- **Utilities**: 100% coverage (UUID, Checksum, Response, Validator)
- **Middlewares**: 100% coverage (Authentication, Error Handler)
- **Services**: Partial coverage (User Service, SOP Service)

### Integration Tests

Run comprehensive integration tests for all API endpoints:

```bash
# Run integration test suite
./src/tests/integration.sh

# Run with custom API URL
API_BASE_URL=http://localhost:3000 ./src/tests/integration.sh
```

#### Integration Test Features

- ✅ **Complete Endpoint Coverage**: Tests all API endpoints
- ✅ **Validation Testing**: Verifies all parameter validations work correctly
- ✅ **Negative Testing**: Tests error handling and invalid inputs
- ✅ **Security Testing**: SQL injection and XSS injection prevention
- ✅ **Authentication Testing**: Token validation and authorization
- ✅ **Dual Iteration**: Runs tests twice to detect data duplication issues
- ✅ **Detailed Reporting**: Color-coded output with pass/fail status

#### Integration Test Coverage

1. **Health Check**: Service and database status
2. **Authentication**: Login, token validation, authorization
3. **User Management**: CRUD operations, validation, security
4. **SOP Management**: CRUD operations, validation, revocation
5. **Security**: SQL injection, XSS, malformed input
6. **Validation**: Required fields, data formats, constraints
7. **Error Handling**: 404 responses, error messages

For detailed integration testing guide, see [INTEGRATION_TESTING.md](./INTEGRATION_TESTING.md).

### Test Structure

```
src/
└── tests/
    ├── integration.sh         # Integration test script
    ├── helpers/
    │   ├── mockDb.js         # Database mocking utilities
    │   └── testData.js       # Test data fixtures
    ├── models/               # Model unit tests
    ├── utils/                # Utility unit tests
    ├── middlewares/          # Middleware unit tests
    └── services/             # Service unit tests
```

## Security

### Authentication & Authorization

- JWT-based authentication with configurable expiration
- Password hashing using bcrypt (10 rounds)
- Protected routes with middleware authentication
- Role-based access control

### Input Validation & Sanitization

- SQL injection prevention (regex-based detection)
- XSS attack prevention (script tag and event handler filtering)
- Required field validation
- Email format validation
- Input sanitization (trim whitespace, recursive object cleaning)

### Security Headers & Rate Limiting

- Helmet.js for security headers
- CORS configuration
- Rate limiting (100 requests per 15 minutes per IP)
- Request body parsing with size limits

### Security Testing

All security measures are validated through:

- Unit tests for validation functions
- Integration tests for injection attempts
- Negative tests for malformed inputs

## Development

### Project Structure

```
sop-6/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── index.js               # Server entry point
│   ├── config/                # Configuration files
│   │   ├── constants.js       # HTTP status codes, error messages
│   │   └── database.js        # Database connection
│   ├── middlewares/           # Express middlewares
│   │   ├── auth.js            # Authentication middleware
│   │   ├── errorHandler.js   # Global error handler
│   │   └── validator.js       # Request validation
│   ├── models/                # Data models
│   │   ├── UserModel.js
│   │   ├── SopModel.js
│   │   ├── MeetingModel.js
│   │   ├── NotifModel.js
│   │   └── PengajuanModel.js
│   ├── queries/               # Database queries
│   ├── routes/                # API routes
│   ├── services/              # Business logic
│   ├── utils/                 # Utility functions
│   │   ├── uuid.js            # UUID generation
│   │   ├── checksum.js        # Checksum utilities
│   │   ├── response.js        # Response formatting
│   │   └── validator.js       # Input validation
│   └── tests/                 # Test files
├── database/                  # Database migrations/seeds
├── .env                       # Environment variables
├── .eslintrc.js              # ESLint configuration
├── jest.config.js            # Jest configuration
├── docker-compose.yml        # Docker Compose configuration
├── Dockerfile                # Docker image definition
└── package.json              # Dependencies and scripts
```

### Code Style

The project uses ESLint for code quality:

```bash
# Run linter
npm run lint

# Fix linting issues
npm run lint:fix
```

### ESLint Rules

- Max statements: 15 per function
- Max parameters: 3 per function
- Max line length: 120 characters
- No unused variables
- Consistent indentation

### Git Workflow

1. Create feature branch from `main`
2. Make changes and commit
3. Run tests: `npm test && ./src/tests/integration.sh`
4. Run linter: `npm run lint`
5. Create pull request
6. Merge after review and CI passes

## Deployment

### Environment Variables

Required environment variables:

```bash
# Server
NODE_ENV=production
PORT=8897
APP_NAME=sop-service

# Database
DB_HOST=your-db-host
DB_PORT=3306
DB_USER=sop_user
DB_PASSWORD=strong-password
DB_NAME=sop_service

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=24h

# Security
BCRYPT_ROUNDS=10
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Docker Deployment

1. **Build the image**

   ```bash
   docker build -t sop-service:latest .
   ```

2. **Run with Docker Compose**

   ```bash
   docker-compose up -d
   ```

3. **Check logs**

   ```bash
   docker-compose logs -f api
   ```

### Cloud Deployment (Google Cloud Run)

The project includes Cloud Build configuration:

```bash
# Deploy to Cloud Run
gcloud builds submit --config cloudbuild.sanbox.yaml
```

### Health Checks

Configure health check endpoint in your orchestration platform:

- **Path**: `/health`
- **Method**: GET
- **Expected Status**: 200
- **Interval**: 30s
- **Timeout**: 5s

## Scripts

```bash
# Start server
npm start

# Development with auto-reload
npm run dev

# Run unit tests
npm test

# Run unit tests in watch mode
npm run test:watch

# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Run integration tests
./src/tests/integration.sh
```

## Environment

- **Development**: `NODE_ENV=development`
- **Staging**: `NODE_ENV=staging`
- **Production**: `NODE_ENV=production`

## Troubleshooting

### Database Connection Issues

1. Verify MySQL is running: `docker-compose ps`
2. Check database credentials in `.env`
3. Test connection: `curl http://localhost:8897/health`

### Authentication Errors

1. Verify JWT_SECRET is set in `.env`
2. Check token expiration (JWT_EXPIRES_IN)
3. Ensure admin user exists in database

### Test Failures

1. Ensure server is running
2. Check database is accessible
3. Verify test data is clean
4. Review error messages in test output

For detailed troubleshooting, see [INTEGRATION_TESTING.md](./INTEGRATION_TESTING.md#troubleshooting).

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Contribution Guidelines

- Write tests for new features
- Maintain code coverage above 70%
- Follow ESLint rules
- Update documentation
- Add integration tests for new endpoints

## License

This project is licensed under the MIT License.

## Support

For issues, questions, or contributions:

- Check documentation: [INTEGRATION_TESTING.md](./INTEGRATION_TESTING.md)
- Review API endpoints: [endpoints.md](./reffs/vibe/enpoints.md)
- Open an issue in the repository

## Changelog

### Version 1.0.0 (2024-01-28)

- Initial release
- Complete API implementation
- Unit test suite with 100% coverage for core components
- Comprehensive integration test suite
- Security features (SQL injection, XSS prevention)
- Docker support
- Cloud Run deployment configuration
