# 📞 Call Service API - Complete Documentation

> **TL;DR**: We use FreeSWITCH ESL (port 8021) to control calls. You call our API, we send commands to FreeSWITCH, FreeSWITCH calls via Telnyx. Standard setup, nothing custom.

---

## 🚀 Quick Start

### The One Route You Need

```bash
POST http://localhost:4006/api/v1/call/initiate

# Example
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_PROJECT_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "agentId": "uuid-of-agent",
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
```

**That's it!** This starts a call.

---

## 📚 Documentation Suite

We've created **6 comprehensive documents** to help you understand and implement call functionality:

### 🌟 Start Here (Pick One)

| Document | Best For | Time to Read |
|----------|----------|--------------|
| **[ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)** | Quick overview, print & share | 2 min |
| **[CALL_API_SUMMARY.md](CALL_API_SUMMARY.md)** | DevOps discussion | 5 min |
| **[QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)** | Daily API reference | 3 min |

### 📖 Deep Dive

| Document | What's Inside | Time to Read |
|----------|---------------|--------------|
| **[CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)** | Complete technical docs | 15 min |
| **[CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)** | Visual architecture diagrams | 10 min |
| **[DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)** | Step-by-step verification | 20 min |

### 📋 Index

| Document | Purpose |
|----------|---------|
| **[CALL_DOCUMENTATION_INDEX.md](CALL_DOCUMENTATION_INDEX.md)** | Master index of all docs |

---

## 🎯 Choose Your Path

### 👨‍💻 I'm a Developer
**Goal**: Integrate call API into my application

1. Read: [QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)
2. Test: Use curl example above
3. Integrate: Add to your app
4. Troubleshoot: Check [CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md) Section 7

**Key Info:**
- Endpoint: `POST /api/v1/call/initiate`
- Auth: `x-api-key` header
- Phone format: E.164 (`+12025551234`)

---

### 🔧 I'm DevOps
**Goal**: Verify FreeSWITCH setup is compatible

1. Print: [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)
2. Follow: [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)
3. Verify: All checkboxes ✅
4. Test: End-to-end call

**Key Questions:**
- ✅ Is ESL enabled on port 8021?
- ✅ Is Telnyx gateway registered?
- ✅ Can backend reach FreeSWITCH?

**Answer**: If all ✅, setup is compatible!

---

### 🏗️ I'm an Architect
**Goal**: Understand the complete architecture

1. Review: [CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)
2. Read: [CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)
3. Validate: Architecture decisions
4. Plan: Scaling strategy

**Key Concepts:**
- ESL (Event Socket Layer) - FreeSWITCH control
- SIP Gateway (Telnyx) - PSTN connectivity
- Standard FreeSWITCH setup - No custom code

---

### 👔 I'm a Manager
**Goal**: Understand what we're doing and if it's standard

1. Read: [CALL_API_SUMMARY.md](CALL_API_SUMMARY.md)
2. Share: [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md) with team
3. Verify: [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md) sign-off

**Key Points:**
- ✅ Standard FreeSWITCH ESL integration
- ✅ No custom or proprietary code
- ✅ Industry-standard SIP trunking
- ✅ Well-documented and testable

---

## 🔄 How It Works (Simple)

```
┌─────────────┐
│  Your App   │  1. POST /api/v1/call/initiate
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Backend   │  2. Sends ESL command to FreeSWITCH
│  (Port 4006)│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ FreeSWITCH  │  3. Calls via Telnyx SIP gateway
│ (Port 8021) │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Telnyx    │  4. Routes to PSTN
│ (SIP Gateway)│
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Destination │  5. Phone rings!
│    Phone    │
└─────────────┘
```

**For detailed diagrams**: See [CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)

---

## 🔌 Technical Stack

| Component | Technology | Port | Purpose |
|-----------|-----------|------|---------|
| **Backend** | NestJS (Node.js) | 4006 | REST API |
| **PBX** | FreeSWITCH | 8021 | Call control (ESL) |
| **SIP Provider** | Telnyx | 5060 | PSTN gateway |
| **ESL Library** | modesl | - | FreeSWITCH client |

---

## ✅ FreeSWITCH Requirements

Your DevOps team needs to verify:

- ✅ **ESL enabled** on port 8021
- ✅ **Telnyx gateway** registered (State: REGED)
- ✅ **External SIP profile** running
- ✅ **Network access** from backend to FreeSWITCH

**Verification commands:**
```bash
# Check ESL
netstat -tuln | grep 8021

# Check gateway
fs_cli -x "sofia status gateway telnyx"

# Test connection
telnet freeswitch.ahksolution.com 8021
```

**Full checklist**: [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)

---

## 🧪 Quick Test

### 1. Check Backend Connection
```bash
# Look for this in logs:
✅ ESL connected to freeswitch.ahksolution.com:8021
```

### 2. Check FreeSWITCH Gateway
```bash
fs_cli -x "sofia status gateway telnyx"
# Must show: State: REGED
```

### 3. Test API Call
```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+12025551234"}'

# Expected response:
{
  "success": true,
  "message": "Call initiated successfully",
  "eslResponse": "+OK Job-UUID: ..."
}
```

---

## 🚨 Common Issues

| Error | Quick Fix | Full Docs |
|-------|-----------|-----------|
| `ESL not connected` | Check port 8021 accessible | [Docs](CALL_INITIATION_ROUTES.md) |
| `Gateway not registered` | Check Telnyx credentials | [Checklist](DEVOPS_CHECKLIST.md) |
| `Invalid phone format` | Use E.164: `+12025551234` | [Quick Ref](QUICK_REFERENCE_CALL_API.md) |

**Full troubleshooting**: [CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md) Section 7

---

## 📝 Environment Variables

```env
# Backend → FreeSWITCH ESL
FREESWITCH_ESL_HOST=freeswitch.ahksolution.com
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD

# Telnyx Configuration
TELNYX_CALLER_ID_NUMBER=19495431333

# Backend API
PORT=4006
BACKEND_SECRET_KEY=YOUR_BACKEND_SECRET
```

**Full configuration**: [CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)

---

## 🎯 Is This Implementation Standard?

### ✅ YES! This is a standard FreeSWITCH ESL integration.

**What we're using:**
- ✅ FreeSWITCH ESL (built-in feature)
- ✅ Standard `originate` command
- ✅ SIP gateway (Telnyx)
- ✅ Industry-standard protocols

**What we're NOT using:**
- ❌ Custom FreeSWITCH modules
- ❌ Modified source code
- ❌ Proprietary APIs
- ❌ Non-standard protocols

**Proof**: See [CALL_API_SUMMARY.md](CALL_API_SUMMARY.md) Section 6

---

## 📞 API Reference

### Initiate Call
```
POST /api/v1/call/initiate
```

**Headers:**
```
x-api-key: YOUR_PROJECT_API_KEY
Content-Type: application/json
```

**Body:**
```json
{
  "agentId": "uuid-of-agent",      // Optional: Agent making the call
  "fromNumber": "1001",            // Optional: SIP extension
  "toNumber": "+12025551234",      // Required: Destination (E.164)
  "callerId": "+19495431333"       // Optional: Caller ID to display
}
```

**Response:**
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

### Hangup Call
```
POST /api/v1/call/hangup
```

**Body:**
```json
{
  "callUuid": "12345-abcde-67890"
}
```

**Full API reference**: [QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)

---

## 📚 External Resources

### FreeSWITCH
- **ESL Documentation**: https://freeswitch.org/confluence/display/FREESWITCH/mod_event_socket
- **Originate Command**: https://freeswitch.org/confluence/display/FREESWITCH/mod_commands#mod_commands-originate

### Telnyx
- **SIP Trunking**: https://developers.telnyx.com/docs/v2/sip-trunking
- **Portal**: https://portal.telnyx.com/

---

## 🎓 Learning Path

### Beginner
1. Read: [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)
2. Test: Use curl command
3. Understand: How it works (diagram above)

### Intermediate
1. Read: [QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)
2. Integrate: Into your application
3. Review: [CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)

### Advanced
1. Read: [CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)
2. Verify: [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)
3. Customize: For your use case

---

## 🤝 For Your DevOps Team

**Print and share**: [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)

**Key message:**
> "We're using FreeSWITCH ESL (port 8021) to control calls. This is a standard FreeSWITCH feature. We need ESL enabled and Telnyx gateway registered. Can you verify the setup using this checklist?"

**Hand them**: [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)

---

## 📊 Document Map

```
CALL_API_README.md (You are here)
├── Quick Start
│   ├── ONE_PAGE_CALL_REFERENCE.md ⭐ (Print this!)
│   ├── CALL_API_SUMMARY.md (For DevOps discussion)
│   └── QUICK_REFERENCE_CALL_API.md (Daily reference)
│
├── Complete Documentation
│   ├── CALL_INITIATION_ROUTES.md (Full technical docs)
│   ├── CALL_FLOW_DIAGRAM.md (Visual diagrams)
│   └── DEVOPS_CHECKLIST.md (Verification steps)
│
└── Index
    └── CALL_DOCUMENTATION_INDEX.md (Master index)
```

---

## ✨ Summary

**What you asked:**
> "Give me exact route and make me understand what we're doing to initiate call so I can ask my DevOps if this implementation is okay according to your FreeSWITCH setup"

**What we provided:**
- ✅ **Exact route**: `POST /api/v1/call/initiate`
- ✅ **How it works**: Backend → ESL (port 8021) → FreeSWITCH → Telnyx → Destination
- ✅ **What we're doing**: Sending standard FreeSWITCH `originate` commands via ESL
- ✅ **Is it standard?**: YES - standard FreeSWITCH ESL integration
- ✅ **DevOps checklist**: Complete verification guide
- ✅ **Documentation**: 6 comprehensive documents

**Next steps:**
1. Print: [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)
2. Share with DevOps: [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)
3. Ask: "Can you verify these items?"
4. Test: End-to-end call

---

## 🎯 Bottom Line

**For DevOps:**
> "Is FreeSWITCH ESL enabled on port 8021, and is the Telnyx gateway registered? If yes, we're good to go!"

**For Developers:**
> "Call `POST /api/v1/call/initiate` with phone number. That's it!"

**For Everyone:**
> "This is a standard FreeSWITCH setup. Nothing custom or unusual."

---

**Questions?** Check [CALL_DOCUMENTATION_INDEX.md](CALL_DOCUMENTATION_INDEX.md) for the right document.

**Ready to start?** Begin with [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)!

---

**Version:** 1.0  
**Created:** January 7, 2026  
**Status:** ✅ Complete and Ready to Use


