# Call Service - Multi-Tenant Calling Platform

A plug-and-play multi-tenant calling service built with NestJS, FreeSWITCH, and Telnyx integration.

## Features

- 🎯 Multi-tenant architecture with single database
- 📞 SIP-based calling via FreeSWITCH
- 🔌 REST API for easy integration
- 🌐 Support for both SIP clients and API-initiated calls
- 📊 Call Detail Records (CDR) tracking
- 👥 Agent management with dynamic SIP credentials
- 🔐 API key authentication per project/tenant

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 12+
- FreeSWITCH (optional for development)
- Telnyx account with SIP credentials

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   
   Copy `.env.example` to `.env` and configure:
   ```bash
   cp .env.example .env
   ```

   Update the following required variables:
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASS`, `DB_NAME` - PostgreSQL connection
   - `TELNYX_CALLER_ID_NUMBER`, `EXTERNAL_SIP_USER`, `EXTERNAL_SIP_PASSWORD` - Telnyx credentials
   - `BACKEND_SECRET_KEY` - Secret for FreeSWITCH authentication

3. **Create database:**
   ```bash
   createdb call_service
   ```

4. **Run migrations:**
   ```bash
   npm run migrate
   ```

## Running the Application

### Development mode
```bash
npm run start:dev
```

### Production mode
```bash
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Health Check
- `GET /health` - Check service status

### Agent Management
- `POST /api/agents` - Create new agent
- `GET /api/agents` - List agents
- `GET /api/agents/:id` - Get agent details
- `POST /api/agents/credentials` - Get FreeSWITCH SIP credentials
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### Call Records (CDR)
- `GET /api/cdrs` - List call records
- `GET /api/cdrs/:id` - Get call details

### FreeSWITCH Integration (Internal)
- `GET /fs/directory` - Dynamic user directory
- `GET /fs/dialplan` - Dynamic dialplan
- `POST /fs/cdr` - Receive CDR from FreeSWITCH
- `POST /fs/recording` - Receive recording notification

## Database Migrations

```bash
# Run all pending migrations
npm run migrate

# Undo last migration
npm run migrate:undo

# Undo all migrations
npm run migrate:undo:all
```

## Project Structure

```
call-service/
├── src/
│   ├── agent/          # Agent management
│   ├── cdr/            # Call Detail Records
│   ├── contact/        # Contact management
│   ├── esl/            # FreeSWITCH Event Socket Layer
│   ├── fs/             # FreeSWITCH integration
│   ├── models/         # Sequelize models
│   ├── shared/         # Shared utilities
│   └── app/            # Main application module
├── migrations/         # Database migrations
├── freeswitch/        # FreeSWITCH configuration files
└── package.json
```

## Multi-Tenancy

This service supports multiple projects/tenants using a single database with tenant isolation via `projectId` column. Each project:

- Has its own API key for authentication
- Can bring their own Telnyx credentials or rent from you
- Has isolated agents and call records
- Can configure custom webhooks for call events

## FreeSWITCH Setup

1. Install FreeSWITCH on your server
2. Copy configuration files from `freeswitch/conf/` to your FreeSWITCH installation
3. Update `vars.xml` with your settings
4. Configure `xml_curl.conf.xml` to point to your API:
   ```xml
   <param name="gateway-url" value="http://your-api:3000/fs/directory"/>
   ```
5. Restart FreeSWITCH

## Development

```bash
# Start in watch mode
npm run start:dev

# Run linter
npm run lint

# Format code
npm run format
```

## License

MIT

