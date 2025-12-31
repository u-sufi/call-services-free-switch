# Quick Start Guide

## What Has Been Built

You now have a **fully functional multi-tenant NestJS call service** that:

✅ **Runs as a standalone HTTP server** (no longer a microservice)  
✅ **Supports multiple projects/tenants** with single database isolation  
✅ **Provides REST APIs** for agent management, CDR retrieval, and more  
✅ **Integrates with FreeSWITCH** for SIP calling  
✅ **Uses API key authentication** for tenant isolation  
✅ **Has complete database schema** with migrations ready  

## Prerequisites

Before running, ensure you have:
- PostgreSQL database running
- Node.js 18+ installed
- (Optional) FreeSWITCH installed for actual calling

## Installation Steps

### 1. Install Dependencies
```bash
cd call-service
npm install
```

### 2. Configure Environment
Create a `.env` file (or copy from `.env.example`):
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=postgres
DB_NAME=call_service

# App
PORT=3000
NODE_ENV=development

# FreeSWITCH
BACKEND_BASE_URL=http://localhost:3000
BACKEND_SECRET_KEY=test-secret-123
```

### 3. Create Database
```bash
createdb call_service
```

### 4. Run Migrations
```bash
npm run migrate
```

This will create:
- `projects` table
- `agents` table (with `project_id`)
- `cdrs` table (with `project_id`)
- `contacts` table (with `project_id`)

### 5. Start the Application
```bash
npm run start:dev
```

The server will start on `http://localhost:3000`

## Testing the API

### Step 1: Create a Project (Tenant)

```bash
curl -X POST http://localhost:3000/admin/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My First Project",
    "telnyxMode": "own",
    "telnyxSipUsername": "your-telnyx-username",
    "telnyxSipPassword": "your-telnyx-password",
    "telnyxSipDomain": "sip.telnyx.com",
    "webhookUrl": "https://myapp.com/webhooks/calls"
  }'
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "My First Project",
  "apiKey": "pk_live_AbCdEf123456...",
  "telnyxMode": "own",
  ...
}
```

**Save the `apiKey`** - you'll need it for all subsequent requests!

### Step 2: Create an Agent

```bash
curl -X POST http://localhost:3000/api/agents \
  -H "Content-Type: application/json" \
  -H "X-API-Key: pk_live_AbCdEf123456..." \
  -d '{
    "externalUserId": "user-123",
    "adminId": "admin-456"
  }'
```

**Response:**
```json
{
  "id": "agent-uuid",
  "projectId": "550e8400-e29b-41d4-a716-446655440000",
  "externalUserId": "user-123",
  "fsId": 1001,
  "status": "offline",
  ...
}
```

The `fsId` (1001) is the SIP extension number for FreeSWITCH.

### Step 3: Get SIP Credentials

```bash
curl -X POST http://localhost:3000/api/agents/credentials \
  -H "Content-Type: application/json" \
  -H "X-API-Key: pk_live_AbCdEf123456..." \
  -d '{
    "externalUserId": "user-123"
  }'
```

**Response:**
```json
{
  "id": "agent-uuid",
  "fsId": 1001,
  "fsPassword": "temp_xyz123",
  ...
}
```

Use these credentials to register a SIP client with FreeSWITCH!

### Step 4: List Agents (Tenant-Isolated)

```bash
curl -X GET http://localhost:3000/api/agents \
  -H "X-API-Key: pk_live_AbCdEf123456..."
```

Only agents belonging to this project will be returned.

### Step 5: List CDRs (Call Records)

```bash
curl -X GET http://localhost:3000/api/cdrs \
  -H "X-API-Key: pk_live_AbCdEf123456..."
```

Only CDRs for this project's calls will be returned.

## Multi-Tenancy in Action

### Create a Second Project

```bash
curl -X POST http://localhost:3000/admin/projects \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Project B",
    "telnyxMode": "own",
    ...
  }'
```

You'll get a **different API key** (e.g., `pk_live_XyZ789...`).

### Test Isolation

1. Create agents in Project A using `pk_live_AbCdEf...`
2. Create agents in Project B using `pk_live_XyZ789...`
3. List agents with Project A's key → only see Project A's agents
4. List agents with Project B's key → only see Project B's agents

**Data is completely isolated by `projectId`!**

## API Endpoints Reference

### Admin APIs (No Authentication)
```
POST   /admin/projects              - Create project
GET    /admin/projects              - List all projects
GET    /admin/projects/:id          - Get project details
PUT    /admin/projects/:id          - Update project
DELETE /admin/projects/:id          - Delete project
POST   /admin/projects/:id/regenerate-api-key
```

### Agent APIs (Requires X-API-Key)
```
POST   /api/agents                  - Create agent
GET    /api/agents                  - List agents (filtered by project)
GET    /api/agents/:id              - Get agent
POST   /api/agents/credentials      - Get FreeSWITCH SIP credentials
PUT    /api/agents/:id              - Update agent
DELETE /api/agents/:id              - Delete agent
```

### CDR APIs (Requires X-API-Key)
```
GET    /api/cdrs                    - List CDRs (filtered by project)
GET    /api/cdrs/:id                - Get CDR details
PUT    /api/cdrs/:id                - Update CDR
DELETE /api/cdrs/:id                - Delete CDR
```

### FreeSWITCH Integration (Internal)
```
GET    /fs/directory                - Dynamic user directory (for mod_xml_curl)
GET    /fs/dialplan                 - Dynamic dialplan (for mod_xml_curl)
POST   /fs/cdr                      - Receive CDR from FreeSWITCH
POST   /fs/recording                - Recording upload notification
```

### Health Check
```
GET    /health                      - Service health
GET    /                            - API info
```

## Next Steps

### To Enable Actual Calling:

1. **Install FreeSWITCH** on your server
2. **Copy FreeSWITCH configs** from `freeswitch/conf/` to your FreeSWITCH installation
3. **Update `vars.xml`** with your settings
4. **Configure `xml_curl.conf.xml`** to point to your API:
   ```xml
   <param name="gateway-url" value="http://your-api:3000/fs/directory"/>
   ```
5. **Restart FreeSWITCH**

### To Add More Features:

- **Webhooks**: Implement webhook notifications in CDR processing
- **API-initiated calls**: Add ESL integration for programmatic calling
- **Call recording**: Re-enable recording upload and storage
- **Transcription**: Add OpenAI Whisper integration
- **Sentiment analysis**: Add OpenAI ChatGPT integration
- **Admin authentication**: Secure admin endpoints with JWT
- **Rate limiting**: Add rate limiting per project
- **Logging**: Add structured logging

## Troubleshooting

### Build Errors
```bash
npm run build
```
Should complete without errors.

### Database Connection Issues
Check your `.env` file and ensure PostgreSQL is running:
```bash
psql -U postgres -d call_service -c "SELECT 1;"
```

### Port Already in Use
Change `PORT` in `.env` to a different port.

## Project Structure

```
call-service/
├── src/
│   ├── agent/          # Agent management (multi-tenant)
│   ├── auth/           # API key authentication
│   ├── cdr/            # Call Detail Records (multi-tenant)
│   ├── contact/        # Contact management
│   ├── esl/            # FreeSWITCH Event Socket Layer
│   ├── fs/             # FreeSWITCH integration
│   ├── models/         # Sequelize models (Project, Agent, CDR, Contact)
│   ├── project/        # Project/tenant management
│   ├── shared/         # Shared utilities
│   └── app/            # Main application module
├── migrations/         # Database migrations
├── freeswitch/        # FreeSWITCH configuration files
├── README.md
├── QUICK_START.md     # This file
└── IMPLEMENTATION_STATUS.md
```

## Success! 🎉

You now have a working multi-tenant call service. Each project can:
- Manage their own agents
- Make/receive calls through FreeSWITCH
- View their own call history
- All data is isolated by `projectId`

**The foundation is complete - now you can build your business logic on top!**

