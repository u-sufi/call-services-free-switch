import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
// import { ConfigService } from '@nestjs/config';
// import { Connection } from 'modesl';

@Injectable()
export class EslService implements OnModuleInit {
  private readonly logger = new Logger(EslService.name);
  // private conn!: Connection;

  constructor() // private readonly cfg: ConfigService
  {}

  onModuleInit() {
    // const host = this.cfg.get('ESL_HOST', '127.0.0.1');
    // const port = +this.cfg.get('ESL_PORT', '8021');
    // const pass = this.cfg.get('ESL_PASS', 'ClueCon');
    // this.conn = new Connection(host, port, pass, () => {
    //   this.logger.log(`ESL connected ${host}:${port}`);
    //   this.conn.subscribe('all');
    // });
    // this.conn.on('error', (e) => this.logger.error(e));
  }

  bgapi(cmd: string): Promise<string> {
    this.logger.debug(`ESL bgapi: ${cmd}`);
    return new Promise(
      (resolve) => resolve('')
      // this.conn.bgapi(cmd, (r) => resolve(r.getBody()))
    );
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
