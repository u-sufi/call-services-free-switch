#!/bin/bash

echo "=========================================="
echo "FreeSWITCH Configuration Verification"
echo "=========================================="
echo ""

echo "1. Checking FreeSWITCH Container Status..."
docker ps | grep freeswitch
echo ""

echo "2. Checking Environment Variables..."
echo "-----------------------------------"
docker exec freeswitch fs_cli -x "eval \$\${external_rtp_ip}" 2>/dev/null || echo "Could not retrieve external_rtp_ip"
docker exec freeswitch fs_cli -x "eval \$\${external_sip_ip}" 2>/dev/null || echo "Could not retrieve external_sip_ip"
docker exec freeswitch fs_cli -x "eval \$\${domain}" 2>/dev/null || echo "Could not retrieve domain"
docker exec freeswitch fs_cli -x "eval \$\${global_codec_prefs}" 2>/dev/null || echo "Could not retrieve codecs"
echo ""

echo "3. Checking SIP Profiles..."
echo "-----------------------------------"
docker exec freeswitch fs_cli -x "sofia status" 2>/dev/null || echo "Could not retrieve sofia status"
echo ""

echo "4. Checking Gateway Status (Telnyx)..."
echo "-----------------------------------"
docker exec freeswitch fs_cli -x "sofia status gateway telnyx" 2>/dev/null || echo "Could not retrieve gateway status"
echo ""

echo "5. Checking Active Channels..."
echo "-----------------------------------"
docker exec freeswitch fs_cli -x "show channels" 2>/dev/null || echo "Could not retrieve channels"
echo ""

echo "6. Checking Active Calls..."
echo "-----------------------------------"
docker exec freeswitch fs_cli -x "show calls" 2>/dev/null || echo "Could not retrieve calls"
echo ""

echo "=========================================="
echo "Verification Complete"
echo "=========================================="
echo ""
echo "To apply the RTP port range fix:"
echo "1. The configuration has been updated in switch.conf.xml"
echo "2. Restart FreeSWITCH: docker restart freeswitch"
echo "3. Wait 30 seconds for FreeSWITCH to fully start"
echo "4. Run this script again to verify"


