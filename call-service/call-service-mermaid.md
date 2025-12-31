---
config:
  layout: elk
---
flowchart LR
 subgraph Clients["Clients"]
        FE["Web Frontend - sip.js"]
  end
 subgraph Backend["Backend - Private Network"]
        APIGW["API Gateway"]
        AUTH["Auth Service"]
        USERS["User Service"]
        CALL["Call Service"]
        DB[("Database")]
        REDIS[("Redis")]
  end
 subgraph Jobs["Async Jobs - BullMQ Workers"]
        TRW["Transcription Worker - OpenAI Whisper"]
        SAW["Sentiment Analysis Worker - OpenAI ChatGPT"]
  end
 subgraph FS["FreeSWITCH - Public"]
        FS_INT["Internal Profile - Agents"]
        FS_EXT["External Profile - Telnyx"]
        MODXML["mod_xml_curl"]
        MODCDR["mod_cdr_xml"]
        MODCC["mod_callcenter"]
  end
 subgraph Telco["Telephony Layer"]
        TELNYX["Telnyx - SIP Trunk + DIDs"]
        FS
  end
    FE -- HTTPS / WebSockets\nApp API --> APIGW
    APIGW --> AUTH & USERS & CALL & CALL & CALL & CALL
    FE -- SIP over WebSocket --> FS_INT
    FS_INT -- "Directory & Dialplan - mod_xml_curl" --> APIGW
    FS_EXT -- "Public Dialplan - mod_xml_curl" --> APIGW
    TELNYX <--> FS_EXT
    FS_EXT --> MODCC
    MODCC --> FS_INT
    FS_INT -- Start/Stop\nRecording --> AZURE[("Azure Blob Storage - Recordings")]
    FS_EXT -- Start/Stop\nRecording --> AZURE
    FS_INT -. bgapi JS Notify .-> CALL
    FS_EXT -. bgapi JS Notify .-> CALL
    MODCDR -- Post XML CDR --> APIGW
    CALL --> DB & DB
    CALL -- Enqueue Jobs --> REDIS
    REDIS --> TRW & SAW
    TRW -- Transcript + Update --> DB
    TRW -- Trigger Sentiment Job --> REDIS
    SAW -- Sentiment / Flags --> DB
    TRW -- Download / Read Audio --> AZURE
    FE -- Fetch CDRs,\nTranscripts,\nSentiment --> APIGW