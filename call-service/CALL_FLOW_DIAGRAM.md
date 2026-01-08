# Call Flow Architecture Diagram

## 🎯 Complete Call Initiation Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          YOUR APPLICATION                                   │
│                                                                             │
│  ┌──────────────┐                                                          │
│  │   Frontend   │  User clicks "Call" button                               │
│  │   (React/    │                                                          │
│  │    Vue/etc)  │                                                          │
│  └──────┬───────┘                                                          │
│         │                                                                   │
│         │ HTTP POST Request                                                │
│         │ URL: http://localhost:4006/api/v1/call/initiate                  │
│         │ Headers: { "x-api-key": "YOUR_PROJECT_API_KEY" }                 │
│         │ Body: {                                                          │
│         │   "agentId": "uuid-123",                                         │
│         │   "toNumber": "+12025551234",                                    │
│         │   "callerId": "+19495431333"                                     │
│         │ }                                                                │
│         │                                                                   │
└─────────┼───────────────────────────────────────────────────────────────────┘
          │
          │ ① API Request
          ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    NESTJS BACKEND (Port 4006)                               │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  CallController (/api/v1/call/initiate)                             │   │
│  │  ────────────────────────────────────────────────────────────────   │   │
│  │  ② Validates API Key (ApiKeyGuard)                                 │   │
│  │  ③ Validates phone number (E.164 format)                           │   │
│  │  ④ Looks up Agent by agentId                                        │   │
│  │     - Gets agent.fsId (SIP extension: 1001, 1002, etc)             │   │
│  │  ⑤ Builds FreeSWITCH originate command:                            │   │
│  │     originate {                                                     │   │
│  │       origination_caller_id_number=+19495431333,                   │   │
│  │       origination_caller_id_name=ProjectName,                      │   │
│  │       project_id=project-uuid                                       │   │
│  │     }sofia/gateway/telnyx/+12025551234 &bridge(user/1001)          │   │
│  └─────────────────────────┬───────────────────────────────────────────┘   │
│                            │                                                │
│  ┌─────────────────────────▼───────────────────────────────────────────┐   │
│  │  EslService (ESL Client)                                            │   │
│  │  ────────────────────────────────────────────────────────────────   │   │
│  │  ⑥ Maintains persistent connection to FreeSWITCH                   │   │
│  │     - Host: freeswitch.ahksolution.com                              │   │
│  │     - Port: 8021                                                    │   │
│  │     - Password: ClueCon                                             │   │
│  │  ⑦ Sends command via ESL:                                          │   │
│  │     bgapi(originate command)                                        │   │
│  └─────────────────────────┬───────────────────────────────────────────┘   │
│                            │                                                │
└────────────────────────────┼────────────────────────────────────────────────┘
                             │
                             │ ⑧ ESL Protocol (Port 8021)
                             │    TCP Socket Connection
                             │    Command: originate ...
                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FREESWITCH SERVER                                        │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  Event Socket Layer (ESL)                                           │   │
│  │  ────────────────────────────────────────────────────────────────   │   │
│  │  ⑨ Receives originate command                                      │   │
│  │  ⑩ Parses command and prepares call                                │   │
│  └─────────────────────────┬───────────────────────────────────────────┘   │
│                            │                                                │
│  ┌─────────────────────────▼───────────────────────────────────────────┐   │
│  │  Sofia SIP Stack                                                    │   │
│  │  ────────────────────────────────────────────────────────────────   │   │
│  │  ⑪ Looks up gateway: sofia/gateway/telnyx                          │   │
│  │  ⑫ Sends SIP INVITE to Telnyx gateway                              │   │
│  │     - From: +19495431333 (Caller ID)                                │   │
│  │     - To: +12025551234 (Destination)                                │   │
│  └─────────────────────────┬───────────────────────────────────────────┘   │
│                            │                                                │
│  ┌─────────────────────────▼───────────────────────────────────────────┐   │
│  │  Telnyx Gateway Configuration                                       │   │
│  │  ────────────────────────────────────────────────────────────────   │   │
│  │  Gateway Name: telnyx                                               │   │
│  │  Username: ahktelnyx                                                │   │
│  │  Realm: sip.telnyx.com                                              │   │
│  │  Status: REGISTERED ✅                                              │   │
│  └─────────────────────────┬───────────────────────────────────────────┘   │
│                            │                                                │
└────────────────────────────┼────────────────────────────────────────────────┘
                             │
                             │ ⑬ SIP INVITE (UDP/TCP Port 5060/5061)
                             │    Via: Telnyx SIP Trunk
                             ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    TELNYX SIP GATEWAY                                       │
│                    (sip.telnyx.com)                                         │
│                                                                             │
│  ⑭ Receives SIP INVITE from FreeSWITCH                                     │
│  ⑮ Validates credentials (ahktelnyx)                                       │
│  ⑯ Routes call to PSTN network                                             │
│  ⑰ Sends SIP 100 Trying → 180 Ringing → 200 OK                            │
│                                                                             │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │
                              │ ⑱ PSTN Call (Public Switched Telephone Network)
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DESTINATION PHONE                                        │
│                    (+12025551234)                                           │
│                                                                             │
│  ⑲ Phone rings                                                             │
│  ⑳ User answers                                                            │
│                                                                             │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │
                              │ ㉑ Call Answered (200 OK)
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    FREESWITCH SERVER                                        │
│                                                                             │
│  ㉒ Receives 200 OK from Telnyx                                             │
│  ㉓ Executes bridge command: &bridge(user/1001)                             │
│  ㉔ Connects destination to agent's SIP extension                           │
│                                                                             │
└─────────────────────────────┬───────────────────────────────────────────────┘
                              │
                              │ ㉕ SIP INVITE to Agent
                              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                    AGENT'S SIP PHONE                                        │
│                    (Extension 1001)                                         │
│                                                                             │
│  ㉖ Agent's phone rings                                                     │
│  ㉗ Agent answers                                                           │
│  ㉘ Two-way audio established                                               │
│                                                                             │
│  🎙️ Agent ←→ FreeSWITCH ←→ Telnyx ←→ Destination                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Call State Transitions

```
IDLE
  │
  │ POST /api/v1/call/initiate
  ▼
INITIATING (Backend sends originate command)
  │
  │ FreeSWITCH processes command
  ▼
CALLING (SIP INVITE sent to Telnyx)
  │
  │ Destination phone rings
  ▼
RINGING (180 Ringing)
  │
  │ Destination answers
  ▼
ANSWERED (200 OK)
  │
  │ Bridge to agent
  ▼
BRIDGING (Connecting to agent's extension)
  │
  │ Agent answers
  ▼
ACTIVE (Two-way conversation)
  │
  │ Either party hangs up
  ▼
HANGUP
  │
  │ CDR generated and sent to backend
  ▼
COMPLETED (Call record saved)
```

---

## 🔌 Network Ports & Protocols

```
┌──────────────┬──────────┬──────────┬─────────────────────────────┐
│ Connection   │ Protocol │ Port     │ Purpose                     │
├──────────────┼──────────┼──────────┼─────────────────────────────┤
│ Frontend →   │ HTTP     │ 4006     │ API calls to backend        │
│ Backend      │          │          │                             │
├──────────────┼──────────┼──────────┼─────────────────────────────┤
│ Backend →    │ ESL/TCP  │ 8021     │ FreeSWITCH control          │
│ FreeSWITCH   │          │          │ (Event Socket Layer)        │
├──────────────┼──────────┼──────────┼─────────────────────────────┤
│ FreeSWITCH → │ SIP/UDP  │ 5060     │ SIP signaling to Telnyx     │
│ Telnyx       │          │          │                             │
├──────────────┼──────────┼──────────┼─────────────────────────────┤
│ FreeSWITCH → │ RTP/UDP  │ 16384-   │ Audio stream (voice)        │
│ Telnyx       │          │ 32768    │                             │
├──────────────┼──────────┼──────────┼─────────────────────────────┤
│ FreeSWITCH → │ SIP/UDP  │ 5060     │ SIP signaling to agent      │
│ Agent Phone  │          │          │                             │
├──────────────┼──────────┼──────────┼─────────────────────────────┤
│ FreeSWITCH → │ HTTP     │ 4006     │ Directory/dialplan lookups  │
│ Backend      │          │          │ CDR posting                 │
└──────────────┴──────────┴──────────┴─────────────────────────────┘
```

---

## 📊 Data Flow: Call Detail Record (CDR)

```
Call Ends
  │
  ▼
FreeSWITCH generates CDR (XML)
  │
  │ POST /api/v1/call/fs/cdr
  ▼
Backend receives CDR
  │
  ├─ Converts XML to JSON
  ├─ Simplifies CDR data
  ├─ Looks up contact by phone
  ├─ Looks up agent by fsId
  └─ Saves to database
      │
      ▼
    CDR Record:
    - Call UUID
    - From/To numbers
    - Duration
    - Status (answered/missed/busy)
    - Recording filename
    - Timestamps
    - Contact ID
    - Agent ID
```

---

## 🔐 Authentication Flow

```
Request: POST /api/v1/call/initiate
Header: x-api-key: abc123xyz
  │
  ▼
ApiKeyGuard
  │
  ├─ Looks up Project by API key
  │
  ├─ If not found → 401 Unauthorized
  │
  └─ If found → Attach project to request
      │
      ▼
    CallController
      │
      ├─ Validates agentId belongs to project
      │
      └─ Proceeds with call initiation
```

---

## 🎯 Key Integration Points

### 1️⃣ **Backend → FreeSWITCH (ESL)**
- **Protocol**: Event Socket Layer (TCP)
- **Port**: 8021
- **Library**: `modesl` (Node.js)
- **Commands**: `originate`, `uuid_kill`, `conference`

### 2️⃣ **FreeSWITCH → Telnyx (SIP)**
- **Protocol**: SIP (Session Initiation Protocol)
- **Port**: 5060 (UDP)
- **Gateway**: `sofia/gateway/telnyx`
- **Authentication**: Username/Password

### 3️⃣ **FreeSWITCH → Backend (HTTP)**
- **Endpoints**:
  - `GET /api/v1/call/fs/directory` - User directory
  - `GET /api/v1/call/fs/dialplan` - Call routing
  - `POST /api/v1/call/fs/cdr` - Call records
  - `POST /api/v1/call/fs/recording` - Recording uploads

### 4️⃣ **Frontend → Backend (REST API)**
- **Endpoints**:
  - `POST /api/v1/call/initiate` - Start call
  - `POST /api/v1/call/hangup` - End call
  - `GET /api/v1/cdrs` - Get call history

---

## ✅ DevOps Checklist

```
□ FreeSWITCH ESL enabled on port 8021
□ ESL password set to "ClueCon" (or update env var)
□ Telnyx SIP gateway configured and registered
□ Gateway name is "telnyx" (case-sensitive)
□ External SIP profile active
□ Firewall allows:
  □ Backend → FreeSWITCH port 8021 (ESL)
  □ FreeSWITCH → Telnyx port 5060 (SIP)
  □ FreeSWITCH → Backend port 4006 (HTTP)
  □ FreeSWITCH → Internet UDP 16384-32768 (RTP)
□ FreeSWITCH can resolve backend hostname
□ Backend can resolve FreeSWITCH hostname
□ Network latency < 100ms (for good audio quality)
```

---

## 🚀 Quick Test Commands

### Test ESL Connection
```bash
# From backend logs
grep "ESL connected" logs/app.log
# Should show: ✅ ESL connected to freeswitch.ahksolution.com:8021
```

### Test Telnyx Gateway
```bash
# On FreeSWITCH server
fs_cli -x "sofia status gateway telnyx"
# Should show: State: REGED
```

### Test Call Initiation
```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+12025551234"}'
```

---

**This diagram shows the complete flow from your app to the destination phone!**


