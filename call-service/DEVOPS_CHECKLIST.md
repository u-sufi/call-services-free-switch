# DevOps Checklist: FreeSWITCH Setup Verification

## 📋 Quick Verification Checklist

Use this checklist to verify your FreeSWITCH setup is compatible with this call service implementation.

---

## ✅ 1. FreeSWITCH ESL (Event Socket Layer)

### Check ESL Configuration
```bash
# File: /etc/freeswitch/autoload_configs/event_socket.conf.xml
# OR: /usr/local/freeswitch/conf/autoload_configs/event_socket.conf.xml
```

**Required Settings:**
- [ ] ESL is enabled
- [ ] Listen IP: `0.0.0.0` (or specific IP)
- [ ] Listen Port: `8021`
- [ ] Password: `ClueCon` (or matches `FREESWITCH_ESL_PASSWORD` env var)

**Verify ESL is Running:**
```bash
netstat -tuln | grep 8021
# Should show: tcp 0.0.0.0:8021 LISTEN
```

**Test ESL Connection:**
```bash
# From FreeSWITCH CLI
fs_cli
> status
# Should show FreeSWITCH is running

# Or test from remote:
telnet freeswitch.ahksolution.com 8021
# Should connect and ask for password
```

---

## ✅ 2. Telnyx SIP Gateway

### Check Gateway Configuration
```bash
# File: /etc/freeswitch/sip_profiles/external/telnyx.xml
```

**Required Settings:**
- [ ] Gateway name: `telnyx` (case-sensitive)
- [ ] Username: `ahktelnyx`
- [ ] Password: `rTw1R00.*A6k`
- [ ] Realm: `sip.telnyx.com`
- [ ] Proxy: `sip.telnyx.com`
- [ ] Register: `true`

**Verify Gateway Status:**
```bash
fs_cli -x "sofia status gateway telnyx"
```

**Expected Output:**
```
Gateway: telnyx
Profile: external
Scheme: Digest
Realm: sip.telnyx.com
Username: ahktelnyx
From: <sip:ahktelnyx@sip.telnyx.com>
Contact: <sip:ahktelnyx@YOUR_IP:5060>
Status: REGED (Registered)  ← THIS MUST SHOW "REGED"
```

**If NOT registered:**
```bash
# Check SIP profile
fs_cli -x "sofia status profile external"

# Restart external profile
fs_cli -x "sofia profile external restart"

# Check logs
tail -f /var/log/freeswitch/freeswitch.log | grep telnyx
```

---

## ✅ 3. External SIP Profile

### Verify External Profile is Running
```bash
fs_cli -x "sofia status profile external"
```

**Expected Output:**
```
Name: external
Type: profile
State: RUNNING  ← THIS MUST SHOW "RUNNING"
```

---

## ✅ 4. Network Connectivity

### Backend → FreeSWITCH ESL (Port 8021)
```bash
# From backend server, test connection to FreeSWITCH ESL
telnet freeswitch.ahksolution.com 8021
# Should connect successfully
```

### FreeSWITCH → Backend HTTP (Port 4006)
```bash
# From FreeSWITCH server, test connection to backend
curl http://localhost:4006/health
# Should return: {"status":"ok"}
```

### FreeSWITCH → Telnyx SIP (Port 5060)
```bash
# From FreeSWITCH server
nc -zvu sip.telnyx.com 5060
# Should show: Connection to sip.telnyx.com 5060 port [udp/sip] succeeded
```

---

## ✅ 5. Firewall Rules

### Required Ports Open

**Inbound to FreeSWITCH:**
- [ ] Port `8021` TCP - ESL from backend
- [ ] Port `5060` UDP - SIP from Telnyx
- [ ] Port `5080` UDP - SIP internal (if using)
- [ ] Port `16384-32768` UDP - RTP (audio streams)

**Outbound from FreeSWITCH:**
- [ ] Port `8021` TCP - ESL responses to backend
- [ ] Port `5060` UDP - SIP to Telnyx
- [ ] Port `4006` TCP - HTTP to backend (directory/dialplan/CDR)
- [ ] Port `16384-32768` UDP - RTP (audio streams)

**Test Firewall:**
```bash
# From backend server
telnet freeswitch.ahksolution.com 8021

# From FreeSWITCH server
curl http://localhost:4006/health
```

---

## ✅ 6. XML Curl Configuration (Dynamic Directory)

### Check XML Curl Configuration
```bash
# File: /etc/freeswitch/autoload_configs/xml_curl.conf.xml
```

**Required Settings:**
- [ ] XML Curl is enabled
- [ ] Gateway URL points to backend:
  ```xml
  <param name="gateway-url" 
         value="http://localhost:4006/api/v1/call/fs/directory?api_secret=abc1234"/>
  ```

**Test Directory Lookup:**
```bash
curl "http://localhost:4006/api/v1/call/fs/directory?api_secret=abc1234"
# Should return XML with user directory
```

---

## ✅ 7. Environment Variables (Backend)

### Verify Backend Configuration
```bash
# File: .env on backend server
```

**Required Variables:**
- [ ] `FREESWITCH_ESL_HOST=freeswitch.ahksolution.com`
- [ ] `FREESWITCH_ESL_PORT=8021`
- [ ] `FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD`
- [ ] `TELNYX_CALLER_ID_NUMBER=19495431333`
- [ ] `BACKEND_SECRET_KEY=YOUR_BACKEND_SECRET`

---

## ✅ 8. Test End-to-End Call

### Step 1: Start Backend
```bash
cd /path/to/call-service
npm run start:dev
```

**Check logs for:**
```
🔌 Connecting to FreeSWITCH ESL: freeswitch.ahksolution.com:8021
✅ ESL connected to freeswitch.ahksolution.com:8021
```

### Step 2: Initiate Test Call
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

### Step 3: Monitor FreeSWITCH Logs
```bash
fs_cli
> console loglevel debug
```

**Look for:**
1. Originate command received
2. SIP INVITE sent to Telnyx gateway
3. 100 Trying, 180 Ringing, 200 OK responses
4. Call connected

---

## ✅ 9. Common Issues & Solutions

### Issue: ESL Connection Failed
```
❌ ESL Error: connect ECONNREFUSED
```

**Solutions:**
- [ ] Check FreeSWITCH is running: `systemctl status freeswitch`
- [ ] Check ESL port is open: `netstat -tuln | grep 8021`
- [ ] Check firewall: `iptables -L | grep 8021`
- [ ] Verify ESL password matches

### Issue: Gateway Not Registered
```
Status: NOREG (Not Registered)
```

**Solutions:**
- [ ] Check Telnyx credentials are correct
- [ ] Check FreeSWITCH can reach `sip.telnyx.com:5060`
- [ ] Check firewall allows UDP 5060 outbound
- [ ] Restart external profile: `sofia profile external restart`
- [ ] Check Telnyx account is active

### Issue: Call Fails Immediately
```
-ERR NORMAL_CLEARING
```

**Solutions:**
- [ ] Check gateway is registered: `sofia status gateway telnyx`
- [ ] Check phone number format (E.164: +12025551234)
- [ ] Check Telnyx account has credits
- [ ] Check caller ID is valid Telnyx number

---

## ✅ 10. Security Checklist

- [ ] ESL password changed from default `ClueCon`
- [ ] `BACKEND_SECRET_KEY` is strong and unique
- [ ] Firewall rules restrict ESL access to backend IP only
- [ ] API keys are unique per project/tenant
- [ ] SIP profile uses authentication (not anonymous)
- [ ] TLS/SRTP enabled for SIP (optional but recommended)

---

## 📊 Final Verification Commands

Run these commands to verify everything is working:

```bash
# 1. Check FreeSWITCH is running
systemctl status freeswitch

# 2. Check ESL is listening
netstat -tuln | grep 8021

# 3. Check Telnyx gateway is registered
fs_cli -x "sofia status gateway telnyx" | grep State

# 4. Check external profile is running
fs_cli -x "sofia status profile external" | grep State

# 5. Test backend health
curl http://localhost:4006/health

# 6. Test ESL connection from backend logs
journalctl -u call-service -f | grep "ESL connected"

# 7. Test call initiation
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+12025551234"}'
```

---

## ✅ Sign-Off

Once all items are checked, the FreeSWITCH setup is compatible with this call service implementation.

**Verified By:** ___________________  
**Date:** ___________________  
**Signature:** ___________________

---

## 📞 Support

If you encounter issues:

1. Check FreeSWITCH logs: `/var/log/freeswitch/freeswitch.log`
2. Check backend logs: `journalctl -u call-service -f`
3. Enable debug logging: `fs_cli > console loglevel debug`
4. Review this checklist again

---

**This is a standard FreeSWITCH ESL integration. Nothing custom or unusual.**

If all checkboxes are ✅, the setup is correct and compatible.


