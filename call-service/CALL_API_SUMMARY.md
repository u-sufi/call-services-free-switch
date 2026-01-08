# Call API Summary - For DevOps Discussion

## 🎯 What You Need to Know

**You asked:** "Give me exact route and make me understand what we're doing to initiate call"

**Answer:** We're using **FreeSWITCH ESL (Event Socket Layer)** to control FreeSWITCH from our NestJS backend.

---

## 📞 The Exact Route

```
POST http://localhost:4006/api/v1/call/initiate
```

**This is the ONLY route you call to start a call.**

---

## 🔄 What Happens When You Call This Route

```
1. Your App sends HTTP POST to backend
   ↓
2. Backend validates API key and phone number
   ↓
3. Backend connects to FreeSWITCH via ESL (port 8021)
   ↓
4. Backend sends "originate" command to FreeSWITCH
   ↓
5. FreeSWITCH calls destination via Telnyx SIP gateway
   ↓
6. When answered, FreeSWITCH bridges to agent's phone
   ↓
7. Two-way call established
```

---

## 🔌 How Backend Talks to FreeSWITCH

### Method: ESL (Event Socket Layer)
- **Protocol:** TCP Socket
- **Port:** 8021
- **Library:** `modesl` (Node.js ESL client)
- **Connection:** Persistent (stays open)

### What is ESL?
ESL is FreeSWITCH's **remote control interface**. It lets you:
- Send commands to FreeSWITCH
- Start/stop calls
- Get call status
- Control conferences
- Receive events

**This is a STANDARD FreeSWITCH feature** - nothing custom.

---

## 📋 For Your DevOps Team

### Question to Ask:
> "Is FreeSWITCH ESL enabled on port 8021, and is the Telnyx SIP gateway registered?"

### What They Need to Verify:

1. ✅ **ESL Enabled**
   - Port 8021 is open and listening
   - Password is set (default: `ClueCon`)
   - Backend can connect to this port

2. ✅ **Telnyx Gateway Configured**
   - Gateway name: `telnyx`
   - Registered to `sip.telnyx.com`
   - Status shows: `REGED`

3. ✅ **Network Access**
   - Backend → FreeSWITCH port 8021 (ESL)
   - FreeSWITCH → Telnyx port 5060 (SIP)
   - FreeSWITCH → Backend port 4006 (HTTP callbacks)

### Commands They Can Run:

```bash
# Check ESL is listening
netstat -tuln | grep 8021

# Check Telnyx gateway status
fs_cli -x "sofia status gateway telnyx"
# Must show: State: REGED

# Test ESL connection
telnet freeswitch.ahksolution.com 8021
```

---

## 📝 Example API Call

```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-project-api-key" \
  -d '{
    "agentId": "uuid-of-agent",
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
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

---

## 🔧 The FreeSWITCH Command We Send

When you call the API, we send this command to FreeSWITCH via ESL:

```
originate {origination_caller_id_number=+19495431333,origination_caller_id_name=ProjectName,project_id=project-uuid}sofia/gateway/telnyx/+12025551234 &bridge(user/1001)
```

**Translation:**
- `originate` = Start a new call
- `{variables}` = Set caller ID and project info
- `sofia/gateway/telnyx/+12025551234` = Call this number via Telnyx
- `&bridge(user/1001)` = Connect to agent's SIP extension

---

## 🎯 Is This Implementation Standard?

**YES!** This is a **standard FreeSWITCH ESL integration**.

### What We're Using:
- ✅ FreeSWITCH ESL (built-in feature)
- ✅ Standard `originate` command
- ✅ SIP gateway (Telnyx)
- ✅ User directory (SIP extensions)

### What We're NOT Using:
- ❌ Custom FreeSWITCH modules
- ❌ Modified FreeSWITCH source code
- ❌ Non-standard protocols
- ❌ Proprietary APIs

---

## 📚 Documentation References

### FreeSWITCH ESL
- https://freeswitch.org/confluence/display/FREESWITCH/mod_event_socket
- Standard TCP socket protocol
- Port 8021 (default)

### Originate Command
- https://freeswitch.org/confluence/display/FREESWITCH/mod_commands#mod_commands-originate
- Standard FreeSWITCH command
- Used for outbound calls

### SIP Gateways
- https://freeswitch.org/confluence/display/FREESWITCH/Sofia+Gateway+Authentication+Params
- Standard SIP trunk configuration
- Works with any SIP provider (Telnyx, Twilio, etc.)

---

## 🚀 Quick Start for DevOps

### 1. Verify FreeSWITCH Setup
```bash
# Run this on FreeSWITCH server
fs_cli -x "sofia status gateway telnyx"
# Should show: State: REGED
```

### 2. Verify ESL Access
```bash
# Run this from backend server
telnet freeswitch.ahksolution.com 8021
# Should connect successfully
```

### 3. Start Backend
```bash
npm run start:dev
# Look for: ✅ ESL connected to freeswitch.ahksolution.com:8021
```

### 4. Test Call
```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+12025551234"}'
```

---

## ✅ Checklist for DevOps

- [ ] FreeSWITCH is running
- [ ] ESL is enabled on port 8021
- [ ] Telnyx gateway is registered (State: REGED)
- [ ] Firewall allows backend → FreeSWITCH port 8021
- [ ] Firewall allows FreeSWITCH → Telnyx port 5060
- [ ] Backend can connect to FreeSWITCH ESL
- [ ] Test call succeeds

---

## 🎯 Bottom Line

**What we're doing:**
- Backend sends commands to FreeSWITCH via ESL (port 8021)
- FreeSWITCH makes calls via Telnyx SIP gateway
- This is a **standard FreeSWITCH setup**

**What DevOps needs to verify:**
- ESL is enabled and accessible
- Telnyx gateway is registered
- Network connectivity is working

**That's it!** Nothing complex or custom.

---

## 📄 Related Documents

For more details, see:
- **CALL_INITIATION_ROUTES.md** - Complete technical documentation
- **QUICK_REFERENCE_CALL_API.md** - Quick API reference
- **CALL_FLOW_DIAGRAM.md** - Visual flow diagrams
- **DEVOPS_CHECKLIST.md** - Step-by-step verification checklist

---

**Created:** January 7, 2026  
**Version:** 1.0  
**Purpose:** DevOps discussion and FreeSWITCH setup verification


