import { Injectable } from '@nestjs/common';
import { Agent } from '../models';
import { AgentService } from '../agent/agent.service';

export type CdrStatus = 'answered' | 'missed' | 'busy' | 'cancelled' | 'failed';
export type CallDirection = 'inbound' | 'outbound' | 'internal' | 'unknown';

export interface SimpleCdr {
  from: string | null;
  to: string | null;
  direction: CallDirection;
  duration: number; // billable seconds (talk time)
  startTime: string | null; // ISO8601
  endTime: string | null; // ISO8601
  recording: string | null;
  status: CdrStatus;
}

@Injectable()
export class FsService {
  constructor(private readonly agentService: AgentService) {}

  private decode(v?: string): string | undefined {
    if (!v) return v;
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  }

  private parseStamp(stamp?: string): string | null {
    if (!stamp) return null;
    const decoded = this.decode(stamp)!; // "2025-11-17 15:19:07"
    return decoded.replace(' ', 'T') + 'Z'; // "2025-11-17T15:19:07Z"
  }

  private mapStatus(vars: any, direction: CallDirection): CdrStatus {
    const hangup = (vars.hangup_cause?.[0] ?? '').toUpperCase();
    const lastBridgeCause = (
      vars.last_bridge_hangup_cause?.[0] ?? ''
    ).toUpperCase();
    const originateDisposition = (
      vars.originate_disposition?.[0] ?? ''
    ).toUpperCase();
    const dialStatus = (vars.DIALSTATUS?.[0] ?? '').toUpperCase();

    const billsec = Number(vars.billsec?.[0] ?? 0);
    const answerEpoch = Number(vars.answer_epoch?.[0] ?? 0);
    const answered = billsec > 0 || answerEpoch > 0;

    const cause =
      hangup || lastBridgeCause || originateDisposition || dialStatus;

    const inboundCall = direction == 'inbound';
    const outboundCall = direction == 'outbound';

    // 1) Answered calls
    if (answered) {
      return 'answered';
    }

    // 2) Busy always wins
    if (
      cause === 'USER_BUSY' ||
      cause === 'SUBSCRIBER_ABSENT' ||
      cause === 'BUSY'
    ) {
      return 'busy';
    }

    // 3) Inbound customer -> us, never answered  => MISSED
    //    (even if cause is ORIGINATOR_CANCEL or NORMAL_CLEARING)
    if (inboundCall) {
      return 'missed';
    }

    // 4) General no-answer conditions
    if (cause.includes('NO_ANSWER') || cause === 'NOANSWER') {
      return 'missed';
    }

    // 5) Outbound calls cancelled by us before answer
    if (
      outboundCall &&
      (cause === 'ORIGINATOR_CANCEL' || cause === 'NORMAL_CLEARING')
    ) {
      return 'cancelled';
    }

    // 6) Fallback
    return 'failed';
  }

  private getFileName(path: string): string {
    // Normalize slashes and get last segment
    const normalized = path.replace(/\\/g, '/');
    const parts = normalized.split('/');
    return parts[parts.length - 1] || normalized;
  }

  private extractRecording(cdr: any): string | null {
    const vars = cdr.variables?.[0] ?? {};

    const direct = vars.recording_file?.[0] ?? vars.recording_path?.[0];

    if (direct) {
      const decoded = this.decode(direct) ?? direct;
      return this.getFileName(decoded);
    }

    const appLog = cdr.app_log?.[0];
    const apps = appLog?.application ?? [];

    for (const app of apps) {
      const a = app.$;
      if (!a) continue;
      if (a.app_name === 'record_session' && a.app_data) {
        // Example: "C:/Program Files/.../file.wav 2"
        const parts = a.app_data.split(' ');

        if (parts.length >= 2 && /^\d+$/.test(parts[parts.length - 1])) {
          parts.pop(); // drop "2"
        }

        const path = parts.join(' ');
        const decoded = this.decode(path) ?? path;
        return this.getFileName(decoded);
      }
    }

    return null;
  }

  private extractMissedAgent(vars: any, callerProfile: any): string | null {
    // 1. Direct from dialed_extension
    const dialedExt = vars.dialed_extension?.[0];
    if (dialedExt) return dialedExt;

    // 2. Parse loopback_app_arg → "default domain 1001"
    const loopArg = vars.loopback_app_arg?.[0];
    if (loopArg) {
      const parts = loopArg.split(/\s+/);
      const last = parts[parts.length - 1];
      if (/^\d+$/.test(last)) return last;
    }

    // 3. Parse callee_id_number → "default domain 1001"
    const callee = callerProfile.callee_id_number?.[0];
    if (callee) {
      const parts = callee.split(/\s+/);
      const last = parts[parts.length - 1];
      if (/^\d+$/.test(last)) return last;
    }

    return null;
  }

  simplifyFsCdr(payload: Record<string, any>): SimpleCdr {
    console.log(payload)
    const cdr = payload.cdr ?? payload;

    const vars = cdr.variables?.[0] ?? {};
    const callflow = cdr.callflow?.[0] ?? {};
    const callerProfile = callflow.caller_profile?.[0] ?? {};

    const originationProfile =
      callerProfile.origination?.[0]?.origination_caller_profile?.[0] ?? {};

    const directionRaw =
      vars.call_direction?.[0] ?? vars.direction?.[0] ?? 'unknown';
    const direction: 'inbound' | 'outbound' | 'internal' | 'unknown' =
      directionRaw === 'inbound' || directionRaw === 'outbound'
        ? directionRaw
        : 'unknown';

    // FROM (CLI)
    const externalCliNumber =
      this.decode(vars.effective_caller_id_number?.[0]) ??
      this.decode(originationProfile.caller_id_number?.[0]) ??
      this.decode(callerProfile.caller_id_number?.[0]) ??
      this.decode(vars.sip_from_user?.[0]) ??
      null;

    // Prefer the agent's internal id / extension
    const from =
      this.decode(callerProfile.username?.[0]) ?? // "1001"
      this.decode(vars.user_name?.[0]) ?? // "1001"
      this.decode(vars.sip_from_user?.[0]) ?? // "1001"
      externalCliNumber ?? // fallback
      null;

    // TO (destination)
    let to =
      this.decode(callerProfile.destination_number?.[0]) ??
      this.decode(callerProfile.callee_id_number?.[0]) ??
      this.decode(vars.sip_to_user?.[0]) ??
      this.decode(vars.sip_req_user?.[0]) ??
      null;

    const missedAgent = this.extractMissedAgent(vars, callerProfile);
    if (vars.loopback_app?.[0] === 'voicemail' && missedAgent) {
      to = missedAgent; // instead of "voicemail"
    }

    const duration = Number(
      vars.billsec?.[0] ?? // talk time
        vars.duration?.[0] ??
        0
    );

    const startTime = this.parseStamp(vars.start_stamp?.[0]);
    const endTime = this.parseStamp(vars.end_stamp?.[0]);

    const recording = this.extractRecording(cdr);
    const status = this.mapStatus(vars, direction);

    return {
      from,
      to,
      direction,
      duration,
      startTime,
      endTime,
      recording,
      status,
    };
  }

  private generateFsUserConf(agent: Agent) {
    const user = {
      id: `${agent.fsId}`,
      params: {
        param: [
          {
            name: 'a1-hash',
            value: agent.fsPassword,
          },
        ],
      },
      variables: {
        variable: [
          { name: 'user_context', value: 'default' },
          {
            name: 'effective_caller_id_name',
            value: 'RHK Properties',
          },
          { name: 'effective_caller_id_number', value: `${agent.fsId}` },
        ],
      },
    };
    return user;
  }

  private genertaeDirectory(agents: Agent[]) {
    return {
      '#tag': 'document',
      type: 'freeswitch/xml',
      section: {
        name: 'directory',
        domain: {
          name: '$${INTERNAL_DOMAIN}',
          params: {
            param: [
              {
                name: 'dial-string',
                value:
                  '{^^:sip_invite_domain=${dialed_domain}:presence_id=${dialed_user}@${dialed_domain}}${sofia_contact(*/${dialed_user}@${dialed_domain})},${verto_contact(${dialed_user}@${dialed_domain})}',
              },
              { name: 'jsonrpc-allowed-methods', value: 'verto' },
            ],
          },
          groups: {
            group: {
              name: 'default',
              users: {
                user: agents.map((agent) => this.generateFsUserConf(agent)),
              },
            },
          },
        },
      },
    };
  }

  async getDirectory() {
    const agents = await this.agentService.findAll();
    const directory = this.genertaeDirectory(agents);
    return directory;
  }
}
