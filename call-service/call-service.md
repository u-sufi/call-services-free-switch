# Call Service Architecture & Workflow Report

## 1. Overview

Call Service is a dedicated microservice within a larger microservices
ecosystem responsible for managing SIP-based calling functionality. It
integrates with FreeSWITCH as the SIP proxy, signaling engine, and media
server. The system supports both inbound and outbound calling, agent
registration, call routing, call recordings, transcription, and
sentiment analysis.

This document provides a complete technical overview of the
architecture, workflows, integrations, and processing pipelines used by
the Call Service.

## 2. System Components

### 2.1 Microservices

-   **API Gateway**: Central access point for all client requests.
    Handles authentication through the Auth Service.
-   **Auth Service**: Responsible for authentication/authorization.
    Integrated with API Gateway.
-   **User Service**: Manages system users including admins and agents.
-   **Call Service**: Manages SIP interactions, dialplans, user
    directory, recording processing, transcription, and sentiment
    analysis.

### 2.2 External Systems

-   **FreeSWITCH**: SIP server for registration, signaling, media
    handling, dialplan execution, callcenter module, and CDR generation.
-   **Telnyx**: SIP trunking provider for inbound/outbound PSTN
    connectivity via DID numbers.
-   **Azure Blob Storage**: Stores recorded call audio files.
-   **Redis + BullMQ**: Queue and job processing infrastructure for
    asynchronous tasks.
-   **OpenAI Whisper**: Used for call audio transcription.
-   **OpenAI ChatGPT Model**: Used for sentiment analysis and compliance
    checks.

## 3. Security Model

### 3.1 Network Isolation

-   All backend services are private and only reachable through the API
    Gateway.
-   FreeSWITCH is publicly reachable for SIP signaling and media.

### 3.2 FreeSWITCH Authentication

FreeSWITCH uses **mod_xml_curl** to fetch dynamic user directory XML
from the backend.

Workflow: 1. Agent requests SIP credentials from backend. 2. Backend
generates a temporary FreeSWITCH password and stores its MD5 hash. 3.
When FreeSWITCH receives a registration attempt, it calls API Gateway →
Call Service. 4. Call Service returns dynamic XML directory with MD5
password.

This ensures: - No long-term SIP credentials exist. - Agents
authenticate securely through the backend.

## 4. Call Flows

### 4.1 Agent Registration Flow

1.  Agent logs into frontend.
2.  Agent requests FreeSWITCH SIP credentials.
3.  Backend generates ephemeral SIP password and stores its MD5 hash.
4.  Frontend (using sip.js) registers with FreeSWITCH Internal Profile.
5.  FreeSWITCH validates credentials using mod_xml_curl → backend.

### 4.2 Outbound Call Flow

1.  Agent initiates a call via sip.js.
2.  FreeSWITCH requests internal dialplan from backend.
3.  Call Service validates the following:
    -   User permissions.
    -   Destination number validity.
4.  FreeSWITCH executes dialplan → routes call using External Profile →
    Telnyx SIP trunk.
5.  Recording begins automatically.
6.  On call hangup:
    -   FreeSWITCH triggers bgapi command.
    -   Background JS script uploads recording to Azure.
    -   Backend is notified when upload completes.

### 4.3 Inbound Call Flow

1.  PSTN call arrives at Telnyx DID.
2.  Telnyx forwards SIP INVITE to FreeSWITCH External Profile.
3.  FreeSWITCH requests public dialplan from backend.
4.  Backend returns dialplan routing call to **mod_callcenter** queue.
5.  Callcenter module distributes call to available agents.

## 5. Dialplan Architecture

### 5.1 Dynamic Dialplans (mod_xml_curl)

Backend generates XML dialplans for: - Internal profile (agent outbound
calls) - External profile (inbound calls from Telnyx)

### 5.2 Outbound Dialplan Capabilities

-   Per-agent call permissions.
-   Per-destination validation.
-   Automatic call recording.
-   Hangup hooks for processing.

### 5.3 Inbound Dialplan Capabilities

-   DID-based routing.
-   Queue assignment using mod_callcenter.
-   Welcome prompts, hold music, etc.

## 6. Call Recording Workflow

1.  Dialplan starts audio recording when the call begins.
2.  When the call ends, hangup hook fires.
3.  FreeSWITCH runs `bgapi` to execute a JavaScript script.
4.  Script uploads recorded file to Azure Blob Storage.
5.  Script notifies backend (Call Service).

## 7. Post-Call Processing Pipeline

Once backend receives notification of uploaded recording:

### 7.1 Transcription Job (BullMQ Queue)

-   A BullMQ worker downloads audio file.
-   Uses **OpenAI Whisper** to transcribe.
-   Saves transcription into DB linked to CDR.
-   Triggers next processing job.

### 7.2 Sentiment Analysis Job

-   Takes transcription text.
-   Uses **OpenAI ChatGPT** model to:
    -   Perform sentiment analysis.
    -   Evaluate agent performance.
    -   Detect red-flag behavior.
    -   Identify attempts to move conversation outside platform.
-   Saves analysis results in DB.

## 8. Callcenter Queue Management

### 8.1 Agent Queue

-   All agents (admins + calling agents) belong to a single queue.
-   mod_callcenter handles ring strategy and distribution.

### 8.2 Queue Features Used

-   Agent availability.
-   Wrap-up times.
-   Skilled routing if needed.

## 9. CDR Handling

### 9.1 CDR Generation

FreeSWITCH uses **mod_cdr_xml** to generate XML CDRs.

### 9.2 CDR Posting

-   After call ends, FreeSWITCH posts CDR XML to backend.
-   Backend stores CDR in the database.
-   Recording/transcription data is linked later.

## 10. Frontend SIP Integration

### 10.1 sip.js

-   Used for WebRTC-based SIP over WebSocket.
-   Connects to FreeSWITCH Internal Profile.
-   Supports registration, inbound/outbound calls, call controls.

## 11. Summary

The Call Service is a secure, modular, and scalable system for managing
SIP-based voice calls. It leverages FreeSWITCH for real-time media and
signaling, Telnyx for PSTN connectivity, and modern AI models for
advanced post-call analytics. With dynamic dialplans, ephemeral
credentials, and asynchronous job processing, the system ensures secure
and reliable call workflows across all scenarios.
