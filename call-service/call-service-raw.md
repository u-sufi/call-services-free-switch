Project overview:
The call service is part of a microservices project, and it is a service used for making calls using a SIP trunk (connected with a DID) [SIP trunk and DID purchased from Telnyx]. The call service uses FreeSWITCH for SIP proxy, SIP signaling, and media engine.

There is another service called the auth service, which is integrated with the API gateway, and all major authentication is done on the API gateway.

There is also another service named the user service, which manages users.

We have users of type admin (who have the permissions of agents [calling agents]); they can use our call service.

All of our services are isolated and not accessible by the public—only through the API gateway. However, FreeSWITCH is public, so there is another layer of security at the FreeSWITCH level (as FreeSWITCH has its own user directory). FreeSWITCH cooperates with our backend to authenticate user agents by calling our backend API gateway, which then calls the call service and returns the user directory XML to FreeSWITCH (FreeSWITCH uses mod_xml_curl to retrieve the directory from our backend). The backend (API gateway → call service) returns the user directory but with passwords in the form of an MD5 hash. Every time a user tries to connect to FreeSWITCH, the user asks our backend for FreeSWITCH credentials. The backend generates a FreeSWITCH password each time, saves the hash in the database, and when FreeSWITCH requests it, the backend returns it.

On the frontend, we are using SIP.js to connect to FreeSWITCH and make calls.

Whenever a call is initiated by the user agent, FreeSWITCH asks our backend for the dialplan (using mod_xml_curl). Our backend returns the XML dialplan to FreeSWITCH, where we can validate whether the user agent is allowed to call a specific number or not.

When the call is finished, the CDR is posted to our backend in the form of XML (using mod_cdr_xml).

We have defined in our dialplan to start recording the session when the call is initiated, and when the call is finished (hangup hook), a command is run using the bgapi command, which runs a JS script in the background. The JS script uploads the recording to Azure and notifies our backend when the recording file has been uploaded. Upon notification, our backend initiates processing of the recording file. The backend queues the transcription job (using BullMQ, Redis, and workers to process it), i.e., OpenAI Whisper model transcribes the recording file, and the transcription is saved in the database against the CDR record. Another job is triggered by the transcription worker, and that job is for sentiment analysis. Another queue and worker process the transcription using the OpenAI ChatGPT model to perform sentiment analysis and determine whether the call is a red flag or not (i.e., agent behavior) and also checks if our agents tried to move the conversation outside our platform. The results are saved in the database against the CDR record.

There are two profiles in FreeSWITCH: internal and external. The external profile is connected with the Telnyx SIP trunk to make outbound calls, and the internal one is used by agents to connect to FreeSWITCH.

When any call is initiated from outside to our Telnyx SIP, it is routed to our FreeSWITCH, and FreeSWITCH asks our backend for the public dialplan and is returned with the XML dialplan.

The dialplan routes the call to the call center module (mod_callcenter), where all the agents are configured in the same queue, and the call center module itself distributes all inbound calls to user agents.