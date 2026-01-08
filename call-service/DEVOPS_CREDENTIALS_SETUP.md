# 🔐 FreeSWITCH Credentials Setup - DevOps Provided

## ✅ Credentials Received from DevOps

Your DevOps team confirmed FreeSWITCH is working and provided these ESL credentials:

```
Method: ESL (Event Socket Layer)
Host:     157.173.117.207
Port:     8021
Password: ClueCon
Status:   ✅ Working on FreeSWITCH level
```

---

## 🔧 Update Your Backend Configuration

### Step 1: Update `.env` File

Open your `.env` file and update these three lines:

```env
# FreeSWITCH ESL Configuration (Remote Server)
FREESWITCH_ESL_HOST=157.173.117.207
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD
```

### Step 2: Keep Other Settings

Make sure these are also set in your `.env`:

```env
# Backend API
PORT=4006
NODE_ENV=development

# FreeSWITCH Backend Secret (for FreeSWITCH callbacks to backend)
BACKEND_SECRET_KEY=YOUR_BACKEND_SECRET

# Telnyx Configuration
TELNYX_CALLER_ID_NUMBER=19495431333
```

---

## 📝 Complete `.env` Example

Here's what your FreeSWITCH section should look like:

```env
# ============================================
# FreeSWITCH ESL Configuration
# ============================================
FREESWITCH_ESL_HOST=157.173.117.207
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD

# FreeSWITCH Backend Secret (for callbacks)
BACKEND_SECRET_KEY=YOUR_BACKEND_SECRET

# Internal Domain
INTERNAL_DOMAIN=157.173.117.207

# ============================================
# Telnyx Configuration
# ============================================
TELNYX_SIP_USER=ahktelnyx
TELNYX_SIP_DOMAIN=sip.telnyx.com
TELNYX_SIP_PASSWORD=YOUR_TELNYX_PASSWORD
TELNYX_CALLER_ID_NUMBER=19495431333
```

---

## 🧪 Test the Connection

### Step 1: Start Your Backend

```bash
npm run start:dev
```

### Step 2: Check Logs for ESL Connection

Look for this message in your logs:

```
🔌 Connecting to FreeSWITCH ESL: 157.173.117.207:8021
✅ ESL connected to 157.173.117.207:8021
```

**If you see ✅**, the connection is working!

**If you see ❌**, check:
- Firewall allows your backend to reach `157.173.117.207:8021`
- ESL password is exactly `ClueCon`
- FreeSWITCH is running on that IP

### Step 3: Test Call Initiation

```bash
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_PROJECT_API_KEY" \
  -d '{
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Call initiated successfully",
  "to": "+12025551234",
  "callerId": "+19495431333",
  "eslResponse": "+OK Job-UUID: ..."
}
```

---

## 🔍 Verify FreeSWITCH Setup (Ask DevOps)

Since DevOps said "it's working on FreeSWITCH level", verify they have:

### ✅ ESL Enabled
```bash
# On FreeSWITCH server (157.173.117.207)
netstat -tuln | grep 8021
# Should show: tcp 0.0.0.0:8021 LISTEN
```

### ✅ Telnyx Gateway Registered
```bash
# On FreeSWITCH server
fs_cli -x "sofia status gateway telnyx"
# Should show: State: REGED
```

### ✅ External SIP Profile Running
```bash
# On FreeSWITCH server
fs_cli -x "sofia status profile external"
# Should show: State: RUNNING
```

---

## 🌐 Network Requirements

### Firewall Rules Needed

**Your Backend Server → FreeSWITCH Server:**
- Allow outbound TCP to `157.173.117.207:8021` (ESL)

**FreeSWITCH Server → Your Backend Server:**
- Allow inbound HTTP to `YOUR_BACKEND_IP:4006` (for directory/dialplan/CDR callbacks)

### Test Network Connectivity

**From your backend server:**
```bash
# Test ESL port
telnet 157.173.117.207 8021
# Should connect and show: "Content-Type: auth/request"

# Or use nc (netcat)
nc -zv 157.173.117.207 8021
# Should show: Connection succeeded
```

**From FreeSWITCH server:**
```bash
# Test backend API
curl http://YOUR_BACKEND_IP:4006/health
# Should return: {"status":"ok"}
```

---

## 🔄 How It Works Now

```
┌─────────────────────────────────────────────────────────────┐
│                    YOUR APPLICATION                         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ POST /api/v1/call/initiate
                        ▼
┌─────────────────────────────────────────────────────────────┐
│           YOUR BACKEND (NestJS - Port 4006)                 │
│                                                             │
│  Environment Variables:                                     │
│  - FREESWITCH_ESL_HOST=157.173.117.207                     │
│  - FREESWITCH_ESL_PORT=8021                                │
│  - FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD                         │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ ESL Connection (TCP Port 8021)
                        │ Command: originate ...
                        ▼
┌─────────────────────────────────────────────────────────────┐
│         FREESWITCH SERVER (157.173.117.207:8021)            │
│                                                             │
│  ✅ ESL Enabled                                             │
│  ✅ Telnyx Gateway Registered                               │
│  ✅ Working (confirmed by DevOps)                           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ SIP INVITE
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              TELNYX SIP GATEWAY                             │
│              (sip.telnyx.com)                               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ PSTN Call
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              DESTINATION PHONE                              │
│              (+12025551234)                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 📋 Quick Checklist

### Backend Configuration
- [ ] Updated `FREESWITCH_ESL_HOST=157.173.117.207` in `.env`
- [ ] Updated `FREESWITCH_ESL_PORT=8021` in `.env`
- [ ] Updated `FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD` in `.env`
- [ ] Set `TELNYX_CALLER_ID_NUMBER=19495431333` in `.env`
- [ ] Set `BACKEND_SECRET_KEY=YOUR_BACKEND_SECRET` in `.env`

### Network Connectivity
- [ ] Backend can reach `157.173.117.207:8021` (test with telnet)
- [ ] FreeSWITCH can reach backend on port `4006` (for callbacks)
- [ ] No firewall blocking ESL port

### FreeSWITCH Setup (Ask DevOps to Confirm)
- [ ] ESL enabled on port 8021
- [ ] Telnyx gateway registered (State: REGED)
- [ ] External SIP profile running
- [ ] FreeSWITCH can reach backend for directory/dialplan

### Testing
- [ ] Backend starts without errors
- [ ] Logs show: `✅ ESL connected to 157.173.117.207:8021`
- [ ] API call returns: `{"success": true}`
- [ ] Test call rings destination phone

---

## 🚨 Troubleshooting

### Issue: Backend Can't Connect to ESL

**Error in logs:**
```
❌ ESL Error: connect ECONNREFUSED 157.173.117.207:8021
```

**Solutions:**
1. Check firewall allows outbound to `157.173.117.207:8021`
2. Verify ESL is listening: `netstat -tuln | grep 8021` on FreeSWITCH server
3. Verify password is exactly `ClueCon` (case-sensitive)
4. Test connection: `telnet 157.173.117.207 8021`

---

### Issue: ESL Connects But Call Fails

**Error:**
```
-ERR GATEWAY_DOWN
```

**Solutions:**
1. Ask DevOps to check: `fs_cli -x "sofia status gateway telnyx"`
2. Gateway must show: `State: REGED`
3. If not registered, check Telnyx credentials on FreeSWITCH

---

### Issue: FreeSWITCH Can't Reach Backend

**Problem:** Directory/dialplan lookups fail

**Solutions:**
1. Verify FreeSWITCH can reach your backend IP on port 4006
2. Check `xml_curl.conf.xml` on FreeSWITCH points to your backend
3. Test: `curl http://YOUR_BACKEND_IP:4006/api/v1/call/fs/directory?api_secret=abc1234`

---

## 📞 Questions for DevOps (If Issues Occur)

1. **ESL Access:**
   - Is ESL listening on `0.0.0.0:8021` or specific IP?
   - Is there a firewall rule blocking my backend IP?

2. **Telnyx Gateway:**
   - Is the Telnyx gateway registered? (`sofia status gateway telnyx`)
   - What's the gateway name? (should be `telnyx`)

3. **Callbacks:**
   - Can FreeSWITCH reach my backend at `YOUR_BACKEND_IP:4006`?
   - Is `xml_curl.conf.xml` configured to point to my backend?

---

## ✅ Success Indicators

You'll know everything is working when:

1. **Backend Logs:**
   ```
   ✅ ESL connected to 157.173.117.207:8021
   ```

2. **API Response:**
   ```json
   {
     "success": true,
     "message": "Call initiated successfully"
   }
   ```

3. **Phone Behavior:**
   - Destination phone rings
   - When answered, agent's phone rings
   - Two-way audio works

---

## 🎯 Summary

**What DevOps Gave You:**
```
Host:     157.173.117.207
Port:     8021
Password: ClueCon
Status:   Working ✅
```

**What You Need to Do:**
1. Update `.env` with these credentials
2. Restart backend: `npm run start:dev`
3. Check logs for: `✅ ESL connected`
4. Test API call
5. Verify phone rings

**What to Tell DevOps:**
> "Thanks for the ESL credentials! I've configured my backend to connect to 157.173.117.207:8021. Can you verify:
> 1. My backend IP can reach port 8021
> 2. Telnyx gateway is registered
> 3. FreeSWITCH can reach my backend at port 4006 for callbacks"

---

## 📚 Related Documentation

- **[START_HERE_CALL_DOCS.md](START_HERE_CALL_DOCS.md)** - Main starting point
- **[QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)** - API usage
- **[DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)** - Full verification checklist
- **[CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)** - Complete technical docs

---

**You're ready to connect!** Update your `.env` and test the connection. 🚀

---

**Created:** January 7, 2026  
**Status:** ✅ DevOps Credentials Received  
**Next Step:** Update `.env` and test connection


