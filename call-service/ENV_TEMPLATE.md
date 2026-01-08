# Environment Variables Template

Copy this to your `.env` file:

```env
PORT=4006
NODE_ENV=development
CORS_ORIGIN=*

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=1234
DB_NAME=call_service
DB_SSL=false

# Database Connection Pool
DB_POOL_MAX=10
DB_POOL_MIN=1
DB_POOL_IDLE_MS=10000
DB_POOL_ACQUIRE_MS=30000

# FreeSWITCH ESL Configuration (Remote Server)
FREESWITCH_ESL_HOST=freeswitch.ahksolution.com
FREESWITCH_ESL_PORT=8021
FREESWITCH_ESL_PASSWORD=YOUR_ESL_PASSWORD

# FreeSWITCH Backend Secret
BACKEND_SECRET_KEY=YOUR_BACKEND_SECRET

# Internal Domain
INTERNAL_DOMAIN=freeswitch.ahksolution.com

# Telnyx Configuration
TELNYX_SIP_USER=ahktelnyx
TELNYX_SIP_DOMAIN=sip.telnyx.com
TELNYX_SIP_PASSWORD=YOUR_TELNYX_PASSWORD
TELNYX_CALLER_ID_NUMBER=19495431333

# Azure Blob Storage (for call recordings)
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=YOUR_ACCOUNT_NAME;AccountKey=YOUR_ACCOUNT_KEY;EndpointSuffix=core.windows.net
AZURE_STORAGE_CONTAINER_NAME=call-recordings

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# OpenAI Configuration (for transcription/AI features)
OPENAI_API_KEY=sk-proj-YOUR_OPENAI_API_KEY_HERE
```

## Instructions

1. Copy the content above to your `.env` file
2. Update the `PORT` from `3000` to `4006`
3. All other Telnyx, FreeSWITCH, and Azure credentials are already filled in

