# Postman Collection Guide

## 📦 Import the Collection

1. Open Postman
2. Click **Import** button
3. Select `postman-collection.json` from the `call-service` folder
4. The collection will be imported with all endpoints and variables

---

## 🔑 Collection Variables

The collection uses these variables (auto-populated after creating a project):

| Variable | Description | Example |
|----------|-------------|---------|
| `baseUrl` | API base URL | `http://localhost:3000` |
| `apiKey` | Project API key | `pk_live_1Sk3Gvrc__r34-WqbPpZBNTpffwlVJmW` |
| `projectId` | Project UUID | `2d5872a1-2469-4820-8dce-d1bcd2aba046` |
| `agentId` | Agent UUID | Auto-set after creating agent |

---

## 🚀 Quick Start Flow

### Step 1: Check Health
```
GET /health
```
No authentication required. Should return:
```json
{
  "status": "ok",
  "timestamp": "2025-12-31T08:00:00.000Z",
  "service": "call-service"
}
```

### Step 2: Create a Project (Admin)
```
POST /api/admin/projects
```
**Body:**
```json
{
  "name": "My Project",
  "telnyxMode": "rented"
}
```

**Response:**
```json
{
  "id": "uuid-here",
  "name": "My Project",
  "apiKey": "pk_live_xxxxx",
  "telnyxMode": "rented",
  "telnyxSipDomain": "sip.telnyx.com",
  ...
}
```

> ✅ The `apiKey` and `projectId` are automatically saved to collection variables!

### Step 3: Create an Agent
```
POST /api/agents
Header: x-api-key: {{apiKey}}
```
**Body:**
```json
{
  "adminId": "user123",
  "fsId": "1001",
  "fsPassword": "securepass123"
}
```

**Response:**
```json
{
  "id": "agent-uuid",
  "adminId": "user123",
  "fsId": 1001,
  "fsPassword": "hashed-password",
  "status": "offline",
  "projectId": "project-uuid",
  ...
}
```

> ✅ The `agentId` is automatically saved to collection variables!

### Step 4: Get All Agents
```
GET /api/agents
Header: x-api-key: {{apiKey}}
```

**Response:**
```json
{
  "rows": [
    {
      "id": "agent-uuid",
      "adminId": "user123",
      "fsId": 1001,
      "status": "offline",
      ...
    }
  ],
  "count": 1
}
```

---

## 📋 Endpoint Categories

### 1. Health Check
- `GET /health` - Check if server is running

### 2. Admin - Projects (No Auth Required)
- `POST /api/admin/projects` - Create a new project
- `GET /api/admin/projects` - Get all projects
- `GET /api/admin/projects/:id` - Get project by ID
- `PUT /api/admin/projects/:id` - Update project
- `DELETE /api/admin/projects/:id` - Delete project

### 3. Agents (Requires API Key)
- `POST /api/agents` - Create agent
- `GET /api/agents` - Get all agents (paginated)
- `GET /api/agents/:id` - Get agent by ID
- `GET /api/agents/me?adminId=xxx` - Get agent by adminId
- `GET /api/agents/:id/credentials` - Get FreeSWITCH credentials
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### 4. CDRs (Requires API Key)
- `GET /api/cdrs` - Get all CDRs (paginated)
- `GET /api/cdrs/:id` - Get CDR by ID

### 5. Contacts (Requires API Key)
- `POST /api/contacts` - Create contact
- `GET /api/contacts` - Get all contacts (paginated)
- `GET /api/contacts/:id` - Get contact by ID
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact

### 6. FreeSWITCH Integration (No Auth)
- `GET /api/fs/directory` - Get SIP directory XML
- `GET /api/fs/dialplan` - Get dialplan XML
- `POST /api/fs/cdr` - Post CDR (XML format)

---

## 🔐 Authentication

### Admin Endpoints
No authentication required (should be protected in production!)

### Project Endpoints
Require `x-api-key` header:
```
x-api-key: pk_live_xxxxx
```

### FreeSWITCH Endpoints
No authentication (called by FreeSWITCH server)

---

## 📝 Common Query Parameters

### Pagination
```
?limit=50&offset=0
```

### Filtering Agents
```
?adminId=user123
?fsId=1001
?search=1001
```

### Filtering CDRs
```
?agentId=agent-uuid
?contactId=contact-uuid
```

### Filtering Contacts
```
?search=john
```

---

## 🧪 Testing Multi-Tenancy

### Create Two Projects
1. Create Project A → Get `apiKeyA`
2. Create Project B → Get `apiKeyB`

### Create Agents for Each
1. Use `apiKeyA` to create Agent 1
2. Use `apiKeyB` to create Agent 2

### Verify Isolation
1. Use `apiKeyA` to get agents → Should only see Agent 1
2. Use `apiKeyB` to get agents → Should only see Agent 2

---

## 🎯 Example: Complete Flow

```bash
# 1. Create Project
POST /api/admin/projects
{
  "name": "Acme Corp",
  "telnyxMode": "own",
  "telnyxSipUsername": "acme_user",
  "telnyxSipPassword": "acme_pass",
  "telnyxSipDomain": "sip.telnyx.com",
  "webhookUrl": "https://acme.com/webhooks/cdr"
}
# Response: apiKey = pk_live_abc123

# 2. Create Agent
POST /api/agents
Header: x-api-key: pk_live_abc123
{
  "adminId": "john@acme.com",
  "fsId": "1001",
  "fsPassword": "secure123"
}
# Response: agentId = agent-uuid-123

# 3. Get Agent Credentials (for SIP client)
GET /api/agents/agent-uuid-123/credentials
Header: x-api-key: pk_live_abc123
# Response: { fsId: 1001, fsPassword: "hashed", sipDomain: "sip.telnyx.com" }

# 4. Create Contact
POST /api/contacts
Header: x-api-key: pk_live_abc123
{
  "name": "Jane Doe",
  "phone": "+1234567890",
  "email": "jane@example.com"
}

# 5. Get All CDRs (after calls are made)
GET /api/cdrs?limit=50&offset=0
Header: x-api-key: pk_live_abc123
```

---

## 🐛 Troubleshooting

### 401 Unauthorized
- Check if `x-api-key` header is present
- Verify the API key is correct
- Ensure you're using the right project's API key

### 404 Not Found
- Verify the endpoint URL is correct
- Check if the resource ID exists
- Ensure you're using `/api/` prefix for most endpoints

### 500 Internal Server Error
- Check server logs
- Verify database connection
- Ensure all required fields are provided

---

## 📚 Additional Resources

- **API Documentation**: See `README.md`
- **Folder Structure**: See `FOLDER_STRUCTURE_ANALYSIS.md`
- **Implementation Status**: See `IMPLEMENTATION_STATUS.md`
- **Architecture**: See `SUMMARY.md`

