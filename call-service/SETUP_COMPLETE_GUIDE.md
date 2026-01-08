# ✅ Setup Complete Guide - You're Ready!

## 🎉 Great News!

Your DevOps team confirmed FreeSWITCH is working and provided ESL credentials:

```
✅ Host:     157.173.117.207
✅ Port:     8021
✅ Password: ClueCon
✅ Status:   Working on FreeSWITCH level
```

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Update Your `.env` File

Open your `.env` file and change these three lines:

```env
FREESWITCH_ESL_HOST=157.173.117.207
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD
```

**That's it!** Just these three lines.

---

### Step 2: Start Your Backend

```bash
npm run start:dev
```

**Look for this in the logs:**
```
🔌 Connecting to FreeSWITCH ESL: 157.173.117.207:8021
✅ ESL connected to 157.173.117.207:8021
```

**If you see ✅**, you're connected! Move to Step 3.

**If you see ❌**, check:
- Your firewall allows connection to `157.173.117.207:8021`
- Test with: `telnet 157.173.117.207 8021`

---

### Step 3: Test a Call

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
  "eslResponse": "+OK Job-UUID: ..."
}
```

**If you get this response, YOU'RE DONE!** 🎉

---

## 📋 What Changed?

### Before (Old Config):
```env
FREESWITCH_ESL_HOST=freeswitch.ahksolution.com
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD
```

### After (New Config - DevOps Provided):
```env
FREESWITCH_ESL_HOST=157.173.117.207
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD
```

**Only the HOST changed!** Port and password stayed the same.

---

## 🔍 Visual Flow

```
┌─────────────────┐
│   Your Backend  │  Running on: localhost:4006
│   (Port 4006)   │  
└────────┬────────┘
         │
         │ ESL Connection (TCP)
         │ Host: 157.173.117.207
         │ Port: 8021
         │ Password: ClueCon
         ▼
┌─────────────────┐
│  FreeSWITCH     │  IP: 157.173.117.207
│  (DevOps Setup) │  ESL Port: 8021
│                 │  Status: ✅ Working
└────────┬────────┘
         │
         │ SIP to Telnyx
         ▼
┌─────────────────┐
│  Telnyx Gateway │
│  (sip.telnyx.com)│
└────────┬────────┘
         │
         │ PSTN Call
         ▼
┌─────────────────┐
│ Destination     │
│ Phone Rings! 📞 │
└─────────────────┘
```

---

## ✅ Checklist

- [ ] Updated `.env` with `FREESWITCH_ESL_HOST=157.173.117.207`
- [ ] Started backend: `npm run start:dev`
- [ ] Saw in logs: `✅ ESL connected to 157.173.117.207:8021`
- [ ] Tested API call with curl
- [ ] Got response: `{"success": true}`

**All checked?** You're ready to make calls! 🚀

---

## 🧪 Test Network Connection (Optional)

If you want to verify the connection before starting the backend:

```bash
# Test if you can reach the ESL port
telnet 157.173.117.207 8021

# You should see:
# Content-Type: auth/request
# 
# This means ESL is accessible!
```

---

## 📞 Make Your First Call

Once everything is set up:

```bash
# Replace YOUR_PROJECT_API_KEY with your actual API key
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_PROJECT_API_KEY" \
  -d '{
    "agentId": "your-agent-uuid",
    "toNumber": "+12025551234",
    "callerId": "+19495431333"
  }'
```

**What happens:**
1. Your backend sends command to FreeSWITCH (157.173.117.207)
2. FreeSWITCH calls the destination via Telnyx
3. Destination phone rings
4. When answered, agent's phone rings
5. Two-way call established!

---

## 🚨 Troubleshooting

### Issue: Can't Connect to ESL

**Error:**
```
❌ ESL Error: connect ECONNREFUSED
```

**Solution:**
```bash
# Test connection manually
telnet 157.173.117.207 8021

# If this fails, check:
# 1. Your firewall allows outbound to 157.173.117.207:8021
# 2. FreeSWITCH is running on that IP
# 3. Ask DevOps to verify ESL is listening
```

---

### Issue: ESL Connects But Call Fails

**Error:**
```json
{
  "success": false,
  "message": "Failed to initiate call: GATEWAY_DOWN"
}
```

**Solution:**
Ask DevOps to verify:
```bash
# On FreeSWITCH server (157.173.117.207)
fs_cli -x "sofia status gateway telnyx"
# Should show: State: REGED
```

---

### Issue: Invalid Phone Number

**Error:**
```json
{
  "statusCode": 400,
  "message": "Invalid phone number format. Use E.164 format"
}
```

**Solution:**
Use E.164 format: `+12025551234`
- ✅ Correct: `+12025551234`
- ❌ Wrong: `(202) 555-1234`
- ❌ Wrong: `202-555-1234`

---

## 📚 Documentation Reference

### Quick Start
- **[START_HERE_CALL_DOCS.md](START_HERE_CALL_DOCS.md)** - Main starting point
- **[DEVOPS_CREDENTIALS_SETUP.md](DEVOPS_CREDENTIALS_SETUP.md)** - Detailed setup guide
- **[ENV_DEVOPS_PROVIDED.txt](ENV_DEVOPS_PROVIDED.txt)** - Quick reference

### API Usage
- **[QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)** - API reference
- **[ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)** - Printable reference

### Complete Docs
- **[CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)** - Full technical docs
- **[CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)** - Visual diagrams
- **[DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)** - Verification checklist

---

## 🎯 Summary

**What DevOps Gave You:**
- ✅ FreeSWITCH IP: `157.173.117.207`
- ✅ ESL Port: `8021`
- ✅ Password: `ClueCon`
- ✅ Status: Working

**What You Need to Do:**
1. Update 3 lines in `.env`
2. Restart backend
3. Check logs for ✅
4. Test with curl

**Expected Result:**
- Backend connects to FreeSWITCH ✅
- API returns success ✅
- Phone rings ✅
- Call works ✅

---

## 🎉 You're Ready!

**Next Steps:**
1. Update your `.env` file now
2. Run `npm run start:dev`
3. Look for `✅ ESL connected`
4. Test with the curl command above

**Questions?** Check [DEVOPS_CREDENTIALS_SETUP.md](DEVOPS_CREDENTIALS_SETUP.md) for detailed help.

---

**Status:** ✅ Ready to Connect  
**Action Required:** Update `.env` and restart backend  
**Time to Complete:** 2 minutes  
**Difficulty:** Easy - just change 1 line!

---

**Let's go! Update that `.env` file and start making calls! 📞🚀**


