# Quick Reference: Call Initiation API

## 🎯 The Main Route You Need

```
POST http://localhost:4006/api/v1/call/initiate
```

---

## 📝 Request Example

```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_PROJECT_API_KEY" \
  -d '{
    "agentId": "uuid-of-agent",
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
```

---

## 📦 Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `toNumber` | string | ✅ Yes | Destination phone (E.164: `+12025551234`) |
| `agentId` | string | ❌ No | UUID of agent making the call |
| `fromNumber` | string | ❌ No | SIP extension (e.g., `1001`) |
| `callerId` | string | ❌ No | Caller ID to display |

---

## ✅ Success Response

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

## ❌ Error Response

```json
{
  "statusCode": 400,
  "message": "Invalid phone number format. Use E.164 format (e.g., +1234567890)",
  "error": "Bad Request"
}
```

---

## 🔌 How It Works (Backend → FreeSWITCH)

```
Your App
   │
   │ POST /api/v1/call/initiate
   ▼
NestJS Backend (Port 4006)
   │
   │ ESL Connection (Port 8021)
   │ Command: originate {vars}sofia/gateway/telnyx/+1234567890 &bridge(user/1001)
   ▼
FreeSWITCH Server
   │
   │ SIP INVITE
   ▼
Telnyx Gateway (sip.telnyx.com)
   │
   │ PSTN Call
   ▼
Destination Phone
```

---

## 🔧 FreeSWITCH Setup Requirements

**For Your DevOps Team:**

1. ✅ **ESL Enabled**: Port `8021`, Password: `ClueCon`
2. ✅ **Telnyx Gateway**: Named `telnyx`, registered to `sip.telnyx.com`
3. ✅ **Network Access**: Backend can reach FreeSWITCH port `8021`
4. ✅ **External SIP Profile**: Active and running

---

## 🧪 Test Connection

```bash
# Check if backend connected to FreeSWITCH
# Look for this in backend logs:
✅ ESL connected to freeswitch.ahksolution.com:8021

# Check Telnyx gateway status on FreeSWITCH
fs_cli -x "sofia status gateway telnyx"
# Should show: State: REGED
```

---

## 📋 Environment Variables

```env
# Backend connects to FreeSWITCH via ESL
FREESWITCH_ESL_HOST=freeswitch.ahksolution.com
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD

# Telnyx SIP credentials (configured in FreeSWITCH)
TELNYX_SIP_USER=ahktelnyx
TELNYX_SIP_PASSWORD=YOUR_TELNYX_PASSWORD
TELNYX_CALLER_ID_NUMBER=19495431333
```

---

## 🚨 Common Errors

| Error | Solution |
|-------|----------|
| `ESL not connected to FreeSWITCH` | Check ESL port `8021` is accessible |
| `Invalid phone number format` | Use E.164: `+12025551234` |
| `Gateway not registered` | Check Telnyx gateway: `sofia status gateway telnyx` |
| `Agent not found` | Verify `agentId` exists and belongs to project |

---

## 📞 Other Routes

### Hangup Call
```bash
POST /api/v1/call/hangup
{
  "callUuid": "12345-abcde-67890"
}
```

### Health Check
```bash
GET http://localhost:4006/health
```

---

## 🎯 Summary for DevOps

**Question**: "Is this implementation okay according to your FreeSWITCH setup?"

**Answer**: Yes, if:
- ✅ FreeSWITCH has ESL enabled on port `8021`
- ✅ Telnyx SIP gateway is configured and registered
- ✅ Backend can connect to FreeSWITCH ESL port
- ✅ External SIP profile is active

**This is a standard FreeSWITCH ESL integration** - nothing custom or unusual.

---

**Need the full details?** See `CALL_INITIATION_ROUTES.md`


