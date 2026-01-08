# Enterprise-Level Refactoring Plan 🏗️

## 🎯 Goals
1. **Highly Scalable**: Modular architecture that can grow
2. **Highly Secure**: Security-first approach with proper guards, validation, and encryption
3. **Loosely Coupled**: Clear boundaries between modules with dependency injection
4. **Production Ready**: Industry standards, monitoring, logging, error handling

---

## 📐 New Architecture Principles

### 1. **Domain-Driven Design (DDD)**
- Organize by business domains, not technical layers
- Each domain is self-contained with its own models, DTOs, services

### 2. **Clean Architecture**
- Core business logic independent of frameworks
- Dependencies point inward (Dependency Inversion)
- Clear separation: Controllers → Services → Repositories

### 3. **SOLID Principles**
- Single Responsibility
- Open/Closed
- Liskov Substitution
- Interface Segregation
- Dependency Inversion

### 4. **Security Layers**
- Input validation (DTOs with class-validator)
- Authentication guards
- Authorization guards
- Rate limiting
- Request sanitization
- Helmet for HTTP headers
- CORS properly configured

---

## 🗂️ New Folder Structure

```
call-service/
├── src/
│   ├── core/                           # Core business logic (framework-agnostic)
│   │   ├── domain/                     # Domain entities and value objects
│   │   │   ├── agent/
│   │   │   │   ├── entities/
│   │   │   │   │   └── agent.entity.ts
│   │   │   │   ├── value-objects/
│   │   │   │   │   ├── agent-status.vo.ts
│   │   │   │   │   └── fs-credentials.vo.ts
│   │   │   │   └── interfaces/
│   │   │   │       ├── agent.interface.ts
│   │   │   │       └── agent-repository.interface.ts
│   │   │   ├── project/
│   │   │   ├── cdr/
│   │   │   └── contact/
│   │   ├── use-cases/                  # Business logic (application services)
│   │   │   ├── agent/
│   │   │   │   ├── create-agent.use-case.ts
│   │   │   │   ├── update-agent.use-case.ts
│   │   │   │   ├── get-agent.use-case.ts
│   │   │   │   └── delete-agent.use-case.ts
│   │   │   ├── project/
│   │   │   ├── cdr/
│   │   │   └── contact/
│   │   └── exceptions/                 # Custom business exceptions
│   │       ├── agent-not-found.exception.ts
│   │       ├── invalid-credentials.exception.ts
│   │       └── unauthorized-access.exception.ts
│   ├── infrastructure/                 # External dependencies
│   │   ├── database/
│   │   │   ├── sequelize/
│   │   │   │   ├── models/
│   │   │   │   │   ├── agent.model.ts
│   │   │   │   │   ├── project.model.ts
│   │   │   │   │   ├── cdr.model.ts
│   │   │   │   │   └── contact.model.ts
│   │   │   │   ├── repositories/       # Implementation of repository interfaces
│   │   │   │   │   ├── agent.repository.ts
│   │   │   │   │   ├── project.repository.ts
│   │   │   │   │   ├── cdr.repository.ts
│   │   │   │   │   └── contact.repository.ts
│   │   │   │   ├── migrations/
│   │   │   │   ├── seeders/
│   │   │   │   ├── config/
│   │   │   │   │   ├── sequelize.config.ts
│   │   │   │   │   └── database.config.ts
│   │   │   │   └── database.module.ts
│   │   │   └── redis/                  # For caching (future)
│   │   │       └── redis.module.ts
│   │   ├── external-services/          # Third-party integrations
│   │   │   ├── freeswitch/
│   │   │   │   ├── freeswitch.service.ts
│   │   │   │   ├── freeswitch.module.ts
│   │   │   │   ├── esl/
│   │   │   │   │   ├── esl.service.ts
│   │   │   │   │   └── esl.module.ts
│   │   │   │   ├── xml/
│   │   │   │   │   ├── directory.builder.ts
│   │   │   │   │   └── dialplan.builder.ts
│   │   │   │   └── config/
│   │   │   │       └── freeswitch.config.ts
│   │   │   ├── telnyx/
│   │   │   │   ├── telnyx.service.ts
│   │   │   │   ├── telnyx.module.ts
│   │   │   │   └── config/
│   │   │   │       └── telnyx.config.ts
│   │   │   └── webhooks/
│   │   │       ├── webhook.service.ts
│   │   │       └── webhook.module.ts
│   │   ├── logging/                    # Logging infrastructure
│   │   │   ├── logger.service.ts
│   │   │   ├── logger.module.ts
│   │   │   └── winston.config.ts
│   │   └── monitoring/                 # Monitoring & metrics
│   │       ├── health/
│   │       │   ├── health.controller.ts
│   │       │   └── health.module.ts
│   │       └── metrics/
│   │           └── metrics.service.ts
│   ├── application/                    # Application layer (API)
│   │   ├── modules/
│   │   │   ├── agent/
│   │   │   │   ├── controllers/
│   │   │   │   │   └── agent.controller.ts
│   │   │   │   ├── dto/
│   │   │   │   │   ├── request/
│   │   │   │   │   │   ├── create-agent.dto.ts
│   │   │   │   │   │   ├── update-agent.dto.ts
│   │   │   │   │   │   └── query-agent.dto.ts
│   │   │   │   │   └── response/
│   │   │   │   │       ├── agent.response.dto.ts
│   │   │   │   │       └── agent-list.response.dto.ts
│   │   │   │   ├── services/
│   │   │   │   │   └── agent-application.service.ts
│   │   │   │   └── agent.module.ts
│   │   │   ├── project/
│   │   │   │   ├── controllers/
│   │   │   │   ├── dto/
│   │   │   │   ├── services/
│   │   │   │   └── project.module.ts
│   │   │   ├── cdr/
│   │   │   ├── contact/
│   │   │   └── freeswitch-integration/
│   │   │       ├── controllers/
│   │   │       │   └── fs-webhook.controller.ts
│   │   │       ├── dto/
│   │   │       └── fs-integration.module.ts
│   │   ├── auth/                       # Authentication & Authorization
│   │   │   ├── guards/
│   │   │   │   ├── api-key.guard.ts
│   │   │   │   ├── jwt.guard.ts
│   │   │   │   └── roles.guard.ts
│   │   │   ├── decorators/
│   │   │   │   ├── current-project.decorator.ts
│   │   │   │   ├── current-user.decorator.ts
│   │   │   │   ├── public.decorator.ts
│   │   │   │   └── roles.decorator.ts
│   │   │   ├── strategies/
│   │   │   │   ├── api-key.strategy.ts
│   │   │   │   └── jwt.strategy.ts
│   │   │   ├── services/
│   │   │   │   └── auth.service.ts
│   │   │   └── auth.module.ts
│   │   └── admin/                      # Admin-only endpoints
│   │       ├── controllers/
│   │       │   └── admin-project.controller.ts
│   │       └── admin.module.ts
│   ├── shared/                         # Shared across all layers
│   │   ├── common/
│   │   │   ├── constants/
│   │   │   │   ├── error-codes.constant.ts
│   │   │   │   ├── regex.constant.ts
│   │   │   │   └── index.ts
│   │   │   ├── enums/
│   │   │   │   ├── agent-status.enum.ts
│   │   │   │   ├── telnyx-mode.enum.ts
│   │   │   │   └── index.ts
│   │   │   ├── types/
│   │   │   │   └── index.ts
│   │   │   └── interfaces/
│   │   │       ├── base-repository.interface.ts
│   │   │       └── pagination.interface.ts
│   │   ├── dto/
│   │   │   ├── pagination.dto.ts
│   │   │   └── base-response.dto.ts
│   │   ├── decorators/
│   │   │   ├── api-paginated-response.decorator.ts
│   │   │   └── validate-uuid.decorator.ts
│   │   ├── filters/
│   │   │   ├── http-exception.filter.ts
│   │   │   ├── all-exceptions.filter.ts
│   │   │   └── validation-exception.filter.ts
│   │   ├── interceptors/
│   │   │   ├── logging.interceptor.ts
│   │   │   ├── transform.interceptor.ts
│   │   │   ├── timeout.interceptor.ts
│   │   │   └── cache.interceptor.ts
│   │   ├── pipes/
│   │   │   ├── validation.pipe.ts
│   │   │   ├── parse-uuid.pipe.ts
│   │   │   └── sanitization.pipe.ts
│   │   ├── guards/
│   │   │   ├── throttle.guard.ts
│   │   │   └── tenant-isolation.guard.ts
│   │   ├── middleware/
│   │   │   ├── logger.middleware.ts
│   │   │   ├── correlation-id.middleware.ts
│   │   │   └── request-context.middleware.ts
│   │   └── utils/
│   │       ├── crypto/
│   │       │   ├── password.util.ts
│   │       │   ├── encryption.util.ts
│   │       │   └── hash.util.ts
│   │       ├── parsers/
│   │       │   ├── xml.util.ts
│   │       │   └── json.util.ts
│   │       ├── validators/
│   │       │   ├── phone.validator.ts
│   │       │   └── email.validator.ts
│   │       └── helpers/
│   │           ├── date.helper.ts
│   │           └── string.helper.ts
│   ├── config/                         # Configuration management
│   │   ├── app.config.ts
│   │   ├── database.config.ts
│   │   ├── auth.config.ts
│   │   ├── freeswitch.config.ts
│   │   ├── telnyx.config.ts
│   │   ├── redis.config.ts
│   │   ├── logger.config.ts
│   │   ├── security.config.ts
│   │   ├── validation.schema.ts        # Joi validation for env vars
│   │   └── index.ts
│   ├── app.module.ts                   # Root module
│   └── main.ts                         # Entry point
├── test/
│   ├── unit/
│   │   ├── core/
│   │   │   └── use-cases/
│   │   ├── application/
│   │   └── infrastructure/
│   ├── integration/
│   │   ├── agent.integration.spec.ts
│   │   ├── project.integration.spec.ts
│   │   └── cdr.integration.spec.ts
│   ├── e2e/
│   │   ├── agent.e2e-spec.ts
│   │   ├── project.e2e-spec.ts
│   │   └── auth.e2e-spec.ts
│   ├── fixtures/
│   │   ├── agent.fixture.ts
│   │   └── project.fixture.ts
│   └── jest-e2e.json
├── docs/
│   ├── api/
│   │   └── swagger.json
│   ├── architecture/
│   │   ├── diagrams/
│   │   └── decisions/
│   │       └── 001-architecture.md
│   └── guides/
│       ├── setup.md
│       └── deployment.md
├── scripts/
│   ├── seed-database.ts
│   ├── generate-api-key.ts
│   └── migrate.ts
├── freeswitch/                         # FreeSWITCH configs (unchanged)
├── dist/
├── node_modules/
├── .env
├── .env.example
├── .env.test
├── .env.production
├── .sequelizerc
├── .eslintrc.js
├── .prettierrc
├── .dockerignore
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── nest-cli.json
├── postman-collection.json
└── README.md
```

---

## 🔐 Security Enhancements

### 1. **Input Validation**
- ✅ DTOs with class-validator decorators
- ✅ Sanitization pipes
- ✅ Custom validators for phone, email, etc.

### 2. **Authentication & Authorization**
- ✅ API Key strategy
- ✅ JWT strategy (for future admin panel)
- ✅ Role-based access control (RBAC)
- ✅ Tenant isolation guard

### 3. **Rate Limiting**
- ✅ Throttle guard per endpoint
- ✅ Different limits for different roles

### 4. **HTTP Security**
- ✅ Helmet middleware
- ✅ CORS properly configured
- ✅ CSRF protection
- ✅ XSS protection

### 5. **Data Security**
- ✅ Password hashing (bcrypt)
- ✅ Sensitive data encryption
- ✅ SQL injection prevention (ORM)
- ✅ Request/response sanitization

### 6. **Logging & Monitoring**
- ✅ Winston logger with log levels
- ✅ Request correlation IDs
- ✅ Audit logs for sensitive operations
- ✅ Error tracking (Sentry integration ready)

---

## 📦 New Dependencies to Add

```json
{
  "dependencies": {
    "@nestjs/throttler": "^5.0.0",
    "@nestjs/swagger": "^7.0.0",
    "helmet": "^7.0.0",
    "winston": "^3.11.0",
    "nest-winston": "^1.9.4",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1",
    "@nestjs/passport": "^10.0.0",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "bcrypt": "^5.1.1",
    "joi": "^17.11.0",
    "compression": "^1.7.4",
    "express-rate-limit": "^7.1.5"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/passport-jwt": "^4.0.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.1"
  }
}
```

---

## 🚀 Implementation Steps

### Phase 1: Foundation (Core & Infrastructure)
1. Create new folder structure
2. Move and refactor database layer
3. Create domain entities and interfaces
4. Implement repository pattern
5. Create use cases

### Phase 2: Application Layer
1. Create DTOs with validation
2. Refactor controllers
3. Implement application services
4. Add response transformers

### Phase 3: Security & Middleware
1. Implement all guards
2. Add validation pipes
3. Add interceptors
4. Configure security middleware

### Phase 4: Configuration & Logging
1. Create typed configuration
2. Implement Winston logger
3. Add correlation IDs
4. Configure monitoring

### Phase 5: Testing & Documentation
1. Add unit tests
2. Add integration tests
3. Add E2E tests
4. Generate Swagger docs

---

## 📊 Benefits of New Architecture

### Scalability
- ✅ Easy to add new features without affecting existing code
- ✅ Clear module boundaries
- ✅ Can scale horizontally with Redis caching

### Security
- ✅ Multiple layers of validation
- ✅ Proper authentication/authorization
- ✅ Rate limiting and throttling
- ✅ Audit logging

### Maintainability
- ✅ Clear separation of concerns
- ✅ Easy to test (unit, integration, e2e)
- ✅ Self-documenting code structure
- ✅ Type safety everywhere

### Developer Experience
- ✅ Easy to onboard new developers
- ✅ Consistent patterns across modules
- ✅ Auto-generated API docs
- ✅ Hot reload in development

---

## 🎯 Success Metrics

- ✅ 100% TypeScript coverage
- ✅ 80%+ test coverage
- ✅ < 100ms average response time
- ✅ Zero security vulnerabilities
- ✅ API documentation auto-generated
- ✅ All endpoints properly validated
- ✅ Proper error handling everywhere

