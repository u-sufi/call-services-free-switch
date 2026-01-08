# 📞 Call Service - One Page Reference

## 🎯 Main API Endpoint

```
POST http://localhost:4006/api/v1/call/initiate
Header: x-api-key: YOUR_PROJECT_API_KEY
Body: {
  "agentId": "uuid-of-agent",      // Optional
  "toNumber": "+12025551234",      // Required (E.164 format)
  "callerId": "+19495431333"       // Optional
}
```

---

## 🔄 How It Works

```
Your App → Backend (Port 4006) → FreeSWITCH (ESL Port 8021) → Telnyx → Destination
```

1. **Your app** calls `/api/v1/call/initiate`
2. **Backend** sends ESL command to FreeSWITCH
3. **FreeSWITCH** calls via Telnyx SIP gateway
4. **Destination** phone rings
5. **When answered**, bridges to agent's phone

---

## 🔌 Backend ↔ FreeSWITCH Connection

| What | Value |
|------|-------|
| **Method** | ESL (Event Socket Layer) |
| **Protocol** | TCP Socket |
| **Port** | 8021 |
| **Host** | freeswitch.ahksolution.com |
| **Password** | ClueCon |
| **Library** | modesl (Node.js) |

---

## 📋 FreeSWITCH Requirements

✅ **ESL enabled** on port 8021  
✅ **Telnyx gateway** registered (name: `telnyx`)  
✅ **External SIP profile** running  
✅ **Network access** from backend to port 8021  

---

## 🧪 Quick Tests

### 1. Check ESL Connection (Backend Logs)
```
✅ ESL connected to freeswitch.ahksolution.com:8021
```

### 2. Check Telnyx Gateway (FreeSWITCH)
```bash
fs_cli -x "sofia status gateway telnyx"
# Must show: State: REGED
```

### 3. Test API Call
```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+12025551234"}'
```

---

## 🔧 FreeSWITCH Command Generated

```
originate {
  origination_caller_id_number=+19495431333,
  origination_caller_id_name=ProjectName,
  project_id=project-uuid
}
sofia/gateway/telnyx/+12025551234 
&bridge(user/1001)
```

**Translation:**
- Call `+12025551234` via Telnyx gateway
- Show caller ID as `+19495431333`
- Bridge to agent extension `1001`

---

## 🚨 Common Issues

| Error | Solution |
|-------|----------|
| ESL not connected | Check port 8021 accessible |
| Gateway not registered | Check `sofia status gateway telnyx` |
| Invalid phone format | Use E.164: `+12025551234` |
| Call fails | Check Telnyx gateway is REGED |

---

## 🌐 Network Ports

| From → To | Port | Protocol | Purpose |
|-----------|------|----------|---------|
| Backend → FreeSWITCH | 8021 | TCP | ESL control |
| FreeSWITCH → Telnyx | 5060 | UDP | SIP signaling |
| FreeSWITCH → Telnyx | 16384-32768 | UDP | RTP audio |
| FreeSWITCH → Backend | 4006 | HTTP | Callbacks |

---

## ✅ DevOps Verification

```bash
# 1. ESL listening?
netstat -tuln | grep 8021

# 2. Gateway registered?
fs_cli -x "sofia status gateway telnyx"

# 3. Can backend connect?
telnet freeswitch.ahksolution.com 8021

# 4. Backend running?
curl http://localhost:4006/health
```

---

## 📝 Environment Variables

```env
FREESWITCH_ESL_HOST=freeswitch.ahksolution.com
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD
TELNYX_CALLER_ID_NUMBER=19495431333
```

---

## 🎯 For DevOps Team

**Question:** "Is this implementation okay according to your FreeSWITCH setup?"

**Answer:** YES, if:
- ✅ ESL enabled on port 8021
- ✅ Telnyx gateway registered
- ✅ Backend can reach port 8021
- ✅ External SIP profile active

**This is a STANDARD FreeSWITCH ESL integration** - nothing custom.

---

## 📚 Full Documentation

- `CALL_INITIATION_ROUTES.md` - Complete technical details
- `QUICK_REFERENCE_CALL_API.md` - API reference
- `CALL_FLOW_DIAGRAM.md` - Visual diagrams
- `DEVOPS_CHECKLIST.md` - Step-by-step checklist
- `CALL_API_SUMMARY.md` - Executive summary

---

## 🚀 Success Response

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

**Print this page and share with your DevOps team!**

---

**Version:** 1.0 | **Date:** January 7, 2026 | **Port:** 4006 | **ESL Port:** 8021


