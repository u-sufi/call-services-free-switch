import { Controller, Get, Post, Query, Body, Res, Header, UseGuards, Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { toXml, xmlToJson } from '../shared/utils';
import { FsService } from './fs.service';
import { CdrService } from '../cdr/cdr.service';
import { ContactService } from '../contact/contact.service';
import { AgentService } from '../agent/agent.service';
import dialplan from './data/dialplan.json';

interface FsRecordingUploadDto {
  fileUrl: string;
  blobName: string;
}

@Injectable()
class FsSecretGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const apiSecret = request.query.api_secret;
    const expectedSecret = process.env.BACKEND_SECRET_KEY || 'abc1234';
    
    if (!apiSecret || apiSecret !== expectedSecret) {
      throw new UnauthorizedException('Invalid FreeSWITCH API secret');
    }
    return true;
  }
}

@Controller('v1/call/fs')
@UseGuards(FsSecretGuard)
export class FsController {
  constructor(
    private readonly fsService: FsService,
    private readonly cdrService: CdrService,
    private readonly contactService: ContactService,
    private readonly agentService: AgentService
  ) {}

  @Get('directory')
  @Header('Content-Type', 'text/xml')
  async getDirectory() {
    const directory = await this.fsService.getDirectory();
    const agentsXml = toXml({ data: directory, addHeader: true });
    return agentsXml;
  }

  @Get('dialplan')
  @Header('Content-Type', 'text/xml')
  async getDialPlan(
    @Query('from') fromParam: string,
    @Query('to') toParam: string,
    @Query('variable_sip_req_user') variableSipReqUserParam: string
  ) {
    const payload = {
      from: fromParam,
      to: toParam,
      variableSipReqUser: variableSipReqUserParam,
    };
    const { from, to, variableSipReqUser } = payload || {};

    // Determine direction
    const direction =
      variableSipReqUser == process.env.TELNYX_CALLER_ID_NUMBER
        ? 'inbound'
        : 'outbound';

    if (to !== 'ahktelnyx') {
      const contactPhoneNumber = direction === 'inbound' ? from : to;
      const agentFsId = direction === 'inbound' ? to : from;

      const agent = await this.agentService.find({
        fsId: parseInt(agentFsId, 10),
      });
      const agentId = agent?.id;
      // Create contact if phone number provided
      if (contactPhoneNumber) {
        try {
          // Clean phone number: remove special chars, dashes, and leading +
          const cleanedPhone = contactPhoneNumber
            .replace(/[^\d]/g, '') // Remove all non-digits (special chars, dashes, spaces, +)
            .replace(/^\+/, ''); // Remove leading + if still present (redundant but safe)

          if (cleanedPhone) {
            // Check if contact already exists (without agentId filter to check globally)
            const existingContacts = await this.contactService.findAll({
              phone: cleanedPhone,
              limit: 1,
              // Don't pass agentId to check globally
            });

            // Create contact if doesn't exist
            if (existingContacts.count === 0) {
              await this.contactService.create({
                agentId,
                phone: cleanedPhone,
                name: null, // Name empty/null as requested
              });
            }
          }
        } catch (error) {
          // Log error but don't fail dialplan response
          console.error('Failed to create contact:', error);
        }
      }
    }
    const dialplanXml = toXml({ data: dialplan, addHeader: true });
    return dialplanXml;
  }

  @Post('cdr')
  async postCdr(@Body() body: any, @Res() res: Response) {
    // FreeSWITCH sends CDR as XML in the body
    const cdr = typeof body === 'string' ? body : body.cdr;
    const jsonCdr = await xmlToJson(cdr);
    const simplifiedCdr = this.fsService.simplifyFsCdr(jsonCdr);

    let contactId: string | null = null;
    let agentId: string | null = null;

    const { from, to, direction } = simplifiedCdr;

    // Determine which is contact phone and which is agent fsId
    // Agent fsId is usually numeric (integer), contact phone is string with digits

    const contactPhone = direction === 'inbound' ? from : to;
    const agentFsId = direction === 'inbound' ? to : from;

    // Find contact by phone number
    if (contactPhone) {
      const cleanedPhone = contactPhone
        .replace(/[^\d]/g, '') // Remove all non-digits
        .replace(/^\+/, ''); // Remove leading +

      if (cleanedPhone) {
        const contacts = await this.contactService.findAll({
          phone: cleanedPhone,
          limit: 1,
        });

        if (contacts.count > 0 && contacts.rows[0]) {
          contactId = contacts.rows[0].id;
        }
      }
    }

    // Find agent by fsId
    if (agentFsId) {
      const agents = await this.agentService.findAllPaginated({
        fsId: parseInt(agentFsId, 10),
        limit: 1,
      });

      if (agents.count > 0 && agents.rows[0]) {
        agentId = agents.rows[0].id;
      }
    }

    const createdCdr = await this.cdrService.create({
      ...simplifiedCdr,
      contactId,
      agentId,
    });

    res.status(200).json({ success: true, cdrId: createdCdr.id });
  }

  @Post('recording')
  async postRecording(@Body() payload: FsRecordingUploadDto) {
    // For now, just acknowledge the recording upload
    // Transcription job processing will be added later
    console.log(`Recording uploaded: ${payload.blobName}`);
    return { success: true, message: 'Recording received' };
  }
}
