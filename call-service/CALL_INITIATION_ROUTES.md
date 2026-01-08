# Call Initiation Routes & FreeSWITCH Integration Guide

## 🎯 Purpose
This document explains **exactly** how calls are initiated in this system and how the backend communicates with FreeSWITCH. Share this with your DevOps team to verify the FreeSWITCH setup is compatible.

---

## 📡 Base API Information

- **Base URL**: `http://localhost:4006` (or your deployed domain)
- **API Prefix**: `/api`
- **Call Service Port**: `4006`
- **FreeSWITCH ESL Port**: `8021`

---

## 🔑 1. API Route to Initiate a Call

### **POST** `/api/v1/call/initiate`

This is the **main endpoint** you call to start an outbound call.

#### **Authentication**
- **Header**: `x-api-key: YOUR_PROJECT_API_KEY`
- Uses `ApiKeyGuard` to validate your project

#### **Request Body**
```json
{
  "agentId": "uuid-of-agent",           // Optional: Agent who makes the call
  "fromNumber": "1001",                 // Optional: SIP extension number
  "toNumber": "+1234567890",            // Required: Destination phone (E.164 format)
  "callerId": "+19495431333"            // Optional: Caller ID to display
}
```

#### **What Happens Behind the Scenes**

1. **Validates** the phone number (E.164 format: `+1234567890`)
2. **Looks up** the agent (if `agentId` provided) and gets their SIP extension (`fsId`)
3. **Builds** a FreeSWITCH `originate` command
4. **Sends** the command to FreeSWITCH via ESL (Event Socket Layer)
5. **Returns** the response

#### **Example Request**
```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-project-api-key" \
  -d '{
    "agentId": "123e4567-e89b-12d3-a456-426614174000",
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
```

#### **Example Response**
```json
{
  "success": true,
  "message": "Call initiated successfully",
  "from": "1001",
  "to": "+12025551234",
  "callerId": "+19495431333",
  "eslResponse": "+OK Job-UUID: 12345-abcde"
}
```

---

## 🔌 2. How Backend Communicates with FreeSWITCH

### **Connection Method: ESL (Event Socket Layer)**

The backend connects to FreeSWITCH using the **modesl** library (Node.js ESL client).

#### **Connection Details**
```typescript
// From src/esl/esl.service.ts
Host: process.env.FREESWITCH_ESL_HOST || 'localhost'
Port: process.env.FREESWITCH_ESL_PORT || 8021
Password: process.env.FREESWITCH_ESL_PASSWORD || 'ClueCon'
```

#### **Environment Variables Required**
```env
FREESWITCH_ESL_HOST=freeswitch.ahksolution.com
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD
```

---

## 📞 3. The FreeSWITCH Command Generated

When you call `/api/v1/call/initiate`, the backend generates this FreeSWITCH command:

### **With Agent (Bridge Call)**
```
originate {origination_caller_id_number=+19495431333,origination_caller_id_name=ProjectName,project_id=project-uuid}sofia/gateway/telnyx/+12025551234 &bridge(user/1001)
```

### **Without Agent (Park Call)**
```
originate {origination_caller_id_number=+19495431333,origination_caller_id_name=ProjectName,project_id=project-uuid}sofia/gateway/telnyx/+12025551234 &park()
```

### **Command Breakdown**

| Component | Description |
|-----------|-------------|
| `originate` | FreeSWITCH command to initiate outbound call |
| `{variables}` | Channel variables (caller ID, project info) |
| `sofia/gateway/telnyx/+12025551234` | Call destination via Telnyx SIP trunk |
| `&bridge(user/1001)` | Connect to agent's SIP extension when answered |
| `&park()` | Just park the call (for testing without agent) |

---

## 🔄 4. Complete Call Flow Diagram

```
┌─────────────┐
│   Your App  │
│  (Frontend) │
└──────┬──────┘
       │ 1. POST /api/v1/call/initiate
       │    { "agentId": "...", "toNumber": "+1234567890" }
       ▼
┌─────────────────────────────────────────────────┐
│          NestJS Backend (Port 4006)             │
│                                                 │
│  ┌──────────────────────────────────────────┐  │
│  │  CallController                          │  │
│  │  - Validates request                     │  │
│  │  - Looks up agent                        │  │
│  │  - Builds originate command              │  │
│  └─────────────┬────────────────────────────┘  │
│                │                                │
│  ┌─────────────▼────────────────────────────┐  │
│  │  EslService                              │  │
│  │  - Connected to FreeSWITCH via ESL       │  │
│  │  - Sends: bgapi(originate command)       │  │
│  └─────────────┬────────────────────────────┘  │
└────────────────┼────────────────────────────────┘
                 │ 2. ESL Connection (Port 8021)
                 │    originate {vars}sofia/gateway/telnyx/+1234567890 &bridge(user/1001)
                 ▼
┌─────────────────────────────────────────────────┐
│       FreeSWITCH Server (Port 8021 ESL)         │
│                                                 │
│  3. Processes originate command                 │
│  4. Calls Telnyx SIP trunk                      │
│  5. Bridges to agent's SIP extension            │
└─────────────┬───────────────────────────────────┘
              │ 4. SIP INVITE
              ▼
┌─────────────────────────────────────────────────┐
│         Telnyx SIP Gateway                      │
│         (sip.telnyx.com)                        │
│                                                 │
│  5. Routes call to destination number           │
└─────────────┬───────────────────────────────────┘
              │ 6. PSTN Call
              ▼
┌─────────────────────────────────────────────────┐
│       Destination Phone (+1234567890)           │
└─────────────────────────────────────────────────┘
```

---

## 🔧 5. FreeSWITCH Configuration Requirements

### **Your DevOps team needs to verify:**

#### ✅ **ESL (Event Socket Layer) Enabled**
- File: `freeswitch/conf/autoload_configs/event_socket.conf.xml`
- Must listen on port `8021`
- Password must match `FREESWITCH_ESL_PASSWORD`

```xml
<configuration name="event_socket.conf" description="Socket Client">
  <settings>
    <param name="nat-map" value="false"/>
    <param name="listen-ip" value="0.0.0.0"/>
    <param name="listen-port" value="8021"/>
    <param name="password" value="ClueCon"/>
  </settings>
</configuration>
```

#### ✅ **Telnyx SIP Gateway Configured**
- File: `freeswitch/conf/sip_profiles/external/telnyx.xml`
- Gateway name: `telnyx`
- Must be registered and active

```xml
<gateway name="telnyx">
  <param name="username" value="ahktelnyx"/>
  <param name="password" value="rTw1R00.*A6k"/>
  <param name="realm" value="sip.telnyx.com"/>
  <param name="proxy" value="sip.telnyx.com"/>
  <param name="register" value="true"/>
  <param name="caller-id-in-from" value="true"/>
</gateway>
```

#### ✅ **SIP Profile External Active**
- File: `freeswitch/conf/sip_profiles/external.xml`
- Must be running and registered to Telnyx

#### ✅ **User Directory (Dynamic)**
- Backend provides user directory via: `GET /api/v1/call/fs/directory`
- FreeSWITCH must be configured to fetch user directory from backend

```xml
<!-- freeswitch/conf/autoload_configs/xml_curl.conf.xml -->
<param name="gateway-url" value="http://localhost:4006/api/v1/call/fs/directory?api_secret=abc1234"/>
```

---

## 🧪 6. Testing the Setup

### **Step 1: Check ESL Connection**
```bash
# From your backend logs, you should see:
🔌 Connecting to FreeSWITCH ESL: freeswitch.ahksolution.com:8021
✅ ESL connected to freeswitch.ahksolution.com:8021
```

### **Step 2: Test Call Initiation**
```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_API_KEY" \
  -d '{
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
```

### **Step 3: Check FreeSWITCH Logs**
```bash
# SSH into FreeSWITCH server
fs_cli -x "console loglevel debug"

# You should see:
# - Originate command received
# - SIP INVITE to Telnyx gateway
# - Call progress updates
```

---

## 🚨 7. Common Issues & Solutions

### **Issue: "ESL not connected to FreeSWITCH"**
- **Check**: FreeSWITCH ESL port `8021` is accessible
- **Check**: Firewall allows connection from backend to FreeSWITCH
- **Check**: ESL password matches in both configs

### **Issue: "Failed to initiate call: Gateway not registered"**
- **Check**: Telnyx gateway is registered
- **Run**: `fs_cli -x "sofia status gateway telnyx"`
- **Should show**: `State: REGED`

### **Issue: "Invalid phone number format"**
- **Use**: E.164 format: `+12025551234`
- **Not**: `(202) 555-1234` or `202-555-1234`

---

## 📋 8. Questions for Your DevOps Team

**Ask your DevOps team:**

1. ✅ Is FreeSWITCH ESL enabled on port `8021`?
2. ✅ Can the backend server (port `4006`) connect to FreeSWITCH ESL port `8021`?
3. ✅ Is the Telnyx SIP gateway named `telnyx` and registered?
4. ✅ Can FreeSWITCH reach `http://localhost:4006/api/v1/call/fs/directory` for user directory?
5. ✅ Is the external SIP profile running and accepting calls?
6. ✅ Are there any firewall rules blocking ESL or SIP traffic?

---

## 📞 9. Additional Call Control Routes

### **Hangup a Call**
```bash
POST /api/v1/call/hangup
{
  "callUuid": "12345-abcde-67890"
}
```

### **FreeSWITCH Callbacks (Internal)**
These routes are called BY FreeSWITCH, not by you:

- `GET /api/v1/call/fs/directory` - User directory lookup
- `GET /api/v1/call/fs/dialplan` - Dialplan routing
- `POST /api/v1/call/fs/cdr` - Call detail records
- `POST /api/v1/call/fs/recording` - Recording notifications

---

## 🎯 Summary for DevOps

**This is what we're doing:**

1. Your app calls our backend: `POST /api/v1/call/initiate`
2. Backend connects to FreeSWITCH via **ESL (Event Socket Layer)** on port `8021`
3. Backend sends `originate` command to FreeSWITCH
4. FreeSWITCH calls the destination via **Telnyx SIP gateway**
5. When answered, FreeSWITCH bridges the call to the agent's SIP extension

**FreeSWITCH Requirements:**
- ESL enabled on port `8021` with password `ClueCon`
- Telnyx gateway named `telnyx` registered to `sip.telnyx.com`
- External SIP profile active
- Network connectivity between backend and FreeSWITCH

**That's it!** This is a standard FreeSWITCH setup with ESL control.

---

## 📚 References

- **FreeSWITCH ESL**: https://freeswitch.org/confluence/display/FREESWITCH/mod_event_socket
- **Originate Command**: https://freeswitch.org/confluence/display/FREESWITCH/mod_commands#mod_commands-originate
- **Telnyx SIP**: https://developers.telnyx.com/docs/v2/sip-trunking

---

**Created**: January 7, 2026  
**Version**: 1.0


