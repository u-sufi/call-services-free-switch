# 📚 Call Service Documentation Index

## 🎯 Start Here

**New to this project?** Start with these documents in order:

1. **[ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)** ⭐  
   Quick one-page overview - print and share with your team

2. **[CALL_API_SUMMARY.md](CALL_API_SUMMARY.md)** ⭐  
   Executive summary for DevOps discussion

3. **[QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)**  
   Quick API reference with examples

---

## 📖 Complete Documentation

### For Developers

#### **[CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)**
Complete technical documentation covering:
- Exact API routes and parameters
- How backend communicates with FreeSWITCH
- FreeSWITCH commands generated
- Complete call flow diagram
- Configuration requirements
- Testing procedures
- Common issues and solutions

#### **[QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)**
Quick reference for daily use:
- API endpoint and parameters
- Request/response examples
- Success/error responses
- How it works (simplified)
- Environment variables
- Common errors

#### **[CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)**
Visual diagrams showing:
- Complete call initiation flow (step-by-step)
- Call state transitions
- Network ports and protocols
- Data flow for CDR
- Authentication flow
- Key integration points

---

### For DevOps

#### **[DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)** ⭐
Step-by-step verification checklist:
- FreeSWITCH ESL configuration
- Telnyx SIP gateway setup
- Network connectivity tests
- Firewall rules
- XML Curl configuration
- Environment variables
- End-to-end testing
- Common issues and solutions
- Sign-off checklist

#### **[CALL_API_SUMMARY.md](CALL_API_SUMMARY.md)**
Executive summary for DevOps:
- What we're doing (high-level)
- How backend talks to FreeSWITCH
- Questions to ask DevOps team
- Verification commands
- Is this implementation standard?
- Quick start guide

#### **[ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)**
Printable one-page reference:
- Main API endpoint
- How it works (diagram)
- FreeSWITCH requirements
- Quick tests
- Common issues
- Network ports
- DevOps verification

---

## 🎯 Use Cases

### "I need to integrate call functionality into my app"
→ Read: **[QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)**

### "I need to understand the complete technical flow"
→ Read: **[CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)**

### "I need to verify FreeSWITCH setup with DevOps"
→ Use: **[DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)**

### "I need a quick reference to share with my team"
→ Print: **[ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)**

### "I need to troubleshoot call issues"
→ Check: **[CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)** (Section 7: Common Issues)

### "I need to understand the architecture visually"
→ See: **[CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)**

---

## 📋 Quick Links

### API Endpoints

| Endpoint | Method | Purpose | Documentation |
|----------|--------|---------|---------------|
| `/api/v1/call/initiate` | POST | Start a call | [Quick Ref](QUICK_REFERENCE_CALL_API.md) |
| `/api/v1/call/hangup` | POST | End a call | [Full Docs](CALL_INITIATION_ROUTES.md) |
| `/api/v1/call/fs/directory` | GET | User directory (internal) | [Full Docs](CALL_INITIATION_ROUTES.md) |
| `/api/v1/call/fs/dialplan` | GET | Dialplan (internal) | [Full Docs](CALL_INITIATION_ROUTES.md) |
| `/api/v1/call/fs/cdr` | POST | CDR callback (internal) | [Full Docs](CALL_INITIATION_ROUTES.md) |

### Configuration Files

| File | Purpose | Documentation |
|------|---------|---------------|
| `.env` | Environment variables | [Summary](CALL_API_SUMMARY.md) |
| `event_socket.conf.xml` | FreeSWITCH ESL | [Checklist](DEVOPS_CHECKLIST.md) |
| `telnyx.xml` | Telnyx gateway | [Checklist](DEVOPS_CHECKLIST.md) |
| `xml_curl.conf.xml` | Dynamic directory | [Checklist](DEVOPS_CHECKLIST.md) |

### Verification Commands

```bash
# Check ESL connection
grep "ESL connected" logs/app.log

# Check Telnyx gateway
fs_cli -x "sofia status gateway telnyx"

# Test API call
curl -X POST http://localhost:4006/api/v1/call/initiate \
  -H "x-api-key: YOUR_KEY" \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+12025551234"}'
```

---

## 🔧 Technical Stack

| Component | Technology | Port | Purpose |
|-----------|-----------|------|---------|
| Backend | NestJS (Node.js) | 4006 | REST API |
| PBX | FreeSWITCH | 8021 (ESL) | Call control |
| SIP Provider | Telnyx | 5060 (SIP) | PSTN gateway |
| Database | PostgreSQL | 5432 | Data storage |
| ESL Library | modesl | - | FreeSWITCH control |

---

## 🎯 Key Concepts

### ESL (Event Socket Layer)
- FreeSWITCH's remote control interface
- TCP socket on port 8021
- Allows sending commands and receiving events
- **Standard FreeSWITCH feature**

### Originate Command
- FreeSWITCH command to start outbound calls
- Format: `originate {vars}destination &application`
- **Standard FreeSWITCH command**

### SIP Gateway
- Connection to external SIP provider (Telnyx)
- Handles PSTN calls
- Must be registered (State: REGED)

### Bridge
- Connects two call legs together
- Format: `&bridge(user/1001)`
- Creates two-way audio

---

## 📞 Support & Troubleshooting

### Common Issues

| Issue | Quick Fix | Full Documentation |
|-------|-----------|-------------------|
| ESL not connected | Check port 8021 | [Checklist](DEVOPS_CHECKLIST.md) |
| Gateway not registered | Check Telnyx credentials | [Checklist](DEVOPS_CHECKLIST.md) |
| Invalid phone format | Use E.164: +12025551234 | [Quick Ref](QUICK_REFERENCE_CALL_API.md) |
| Call fails immediately | Check gateway status | [Full Docs](CALL_INITIATION_ROUTES.md) |

### Logs to Check

```bash
# Backend logs
journalctl -u call-service -f

# FreeSWITCH logs
tail -f /var/log/freeswitch/freeswitch.log

# FreeSWITCH CLI
fs_cli
> console loglevel debug
```

---

## 📚 External Resources

### FreeSWITCH Documentation
- **ESL**: https://freeswitch.org/confluence/display/FREESWITCH/mod_event_socket
- **Originate**: https://freeswitch.org/confluence/display/FREESWITCH/mod_commands#mod_commands-originate
- **Sofia Gateway**: https://freeswitch.org/confluence/display/FREESWITCH/Sofia+Gateway+Authentication+Params

### Telnyx Documentation
- **SIP Trunking**: https://developers.telnyx.com/docs/v2/sip-trunking
- **Portal**: https://portal.telnyx.com/

### NestJS Documentation
- **Official Docs**: https://docs.nestjs.com/

---

## 🚀 Quick Start

### For Developers
1. Read [QUICK_REFERENCE_CALL_API.md](QUICK_REFERENCE_CALL_API.md)
2. Set up environment variables
3. Test with curl command
4. Integrate into your app

### For DevOps
1. Print [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md)
2. Follow [DEVOPS_CHECKLIST.md](DEVOPS_CHECKLIST.md)
3. Verify all checkboxes
4. Sign off when complete

### For Architects
1. Review [CALL_FLOW_DIAGRAM.md](CALL_FLOW_DIAGRAM.md)
2. Read [CALL_INITIATION_ROUTES.md](CALL_INITIATION_ROUTES.md)
3. Validate architecture decisions
4. Plan scaling strategy

---

## ✅ Documentation Checklist

- [x] API endpoint documentation
- [x] Technical architecture
- [x] Visual flow diagrams
- [x] DevOps verification checklist
- [x] Quick reference guide
- [x] One-page printable reference
- [x] Executive summary
- [x] Troubleshooting guide
- [x] Configuration examples
- [x] Testing procedures

---

## 📝 Document Versions

| Document | Version | Last Updated | Status |
|----------|---------|--------------|--------|
| CALL_INITIATION_ROUTES.md | 1.0 | Jan 7, 2026 | ✅ Complete |
| QUICK_REFERENCE_CALL_API.md | 1.0 | Jan 7, 2026 | ✅ Complete |
| CALL_FLOW_DIAGRAM.md | 1.0 | Jan 7, 2026 | ✅ Complete |
| DEVOPS_CHECKLIST.md | 1.0 | Jan 7, 2026 | ✅ Complete |
| CALL_API_SUMMARY.md | 1.0 | Jan 7, 2026 | ✅ Complete |
| ONE_PAGE_CALL_REFERENCE.md | 1.0 | Jan 7, 2026 | ✅ Complete |

---

## 🎯 Summary

This documentation suite provides everything you need to:
- ✅ Understand how call initiation works
- ✅ Integrate the API into your application
- ✅ Verify FreeSWITCH setup with DevOps
- ✅ Troubleshoot common issues
- ✅ Explain the architecture to stakeholders

**Start with [ONE_PAGE_CALL_REFERENCE.md](ONE_PAGE_CALL_REFERENCE.md) and expand from there!**

---

**Created:** January 7, 2026  
**Maintained by:** Development Team  
**Questions?** Check the appropriate document above or contact support.


