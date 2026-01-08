import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Connection } from 'modesl';

@Injectable()
export class EslService implements OnModuleInit {
  private readonly logger = new Logger(EslService.name);
  private conn!: Connection;
  private isConnected = false;

  constructor() {}

  onModuleInit() {
    const host = process.env.FREESWITCH_ESL_HOST || 'localhost';
    const port = parseInt(process.env.FREESWITCH_ESL_PORT || '8021', 10);
    const pass = process.env.FREESWITCH_ESL_PASSWORD || 'ClueCon';
    
    this.logger.log(`🔌 Connecting to FreeSWITCH ESL: ${host}:${port}`);
    
    try {
      this.conn = new Connection(host, port, pass, () => {
        this.isConnected = true;
        this.logger.log(`✅ ESL connected to ${host}:${port}`);
        this.conn.subscribe('all');
      });
      
      this.conn.on('error', (e) => {
        this.isConnected = false;
        this.logger.error('❌ ESL Error:', e);
      });
      
      this.conn.on('esl::end', () => {
        this.isConnected = false;
        this.logger.warn('⚠️ ESL connection ended');
      });
    } catch (error) {
      this.logger.error('❌ Failed to initialize ESL connection:', error);
    }
  }

  bgapi(cmd: string): Promise<string> {
    this.logger.debug(`📡 ESL bgapi: ${cmd}`);
    
    if (!this.isConnected || !this.conn) {
      this.logger.warn('⚠️ ESL not connected, command will fail');
      return Promise.reject(new Error('ESL not connected to FreeSWITCH'));
    }
    
    return new Promise((resolve, reject) => {
      try {
        this.conn.bgapi(cmd, (response) => {
          const body = response.getBody();
          this.logger.debug(`📥 ESL response: ${body}`);
          resolve(body);
        });
      } catch (error) {
        this.logger.error('❌ ESL bgapi error:', error);
        reject(error);
      }
    });
  }

  // Conference helpers
  confDial(room: string, dial: string, flags?: string) {
    const f = flags ? ` flags{${flags}}` : '';
    return this.bgapi(`conference ${room}@default dial ${dial}${f}`);
  }
  confList(room: string) {
    return this.bgapi(`conference ${room}@default list`);
  }
  confRecord(room: string, path: string) {
    return this.bgapi(`conference ${room}@default record ${path}`);
  }
  confNoRecord(room: string, path: string) {
    return this.bgapi(`conference ${room}@default norecord ${path}`);
  }
  confRelate(room: string, supId: string, agentId: string, action = 'clear') {
    return this.bgapi(
      `conference ${room}@default relate ${supId} ${agentId} ${action}`
    );
  }
  confMute(room: string, memberId: string) {
    return this.bgapi(`conference ${room}@default mute ${memberId}`);
  }
  originateViaGw(gw: string, e164: string, vars: Record<string, string> = {}) {
    const chanvars = Object.entries(vars)
      .map(([k, v]) => `${k}=${v}`)
      .join(',');
    return this.bgapi(
      `originate {${chanvars}}sofia/gateway/${gw}/${e164} &park()`
    );
  }
  hangupUuid(uuid: string) {
    return this.bgapi(`uuid_kill ${uuid}`);
  }
}
