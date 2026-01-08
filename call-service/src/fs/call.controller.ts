import { Controller, Post, Body, UseGuards, BadRequestException } from '@nestjs/common';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { Project } from '../models';
import { CurrentProject } from '../auth/project.decorator';
import { EslService } from '../esl/esl.service';
import { AgentService } from '../agent/agent.service';

class InitiateCallDto {
  agentId?: string;        // Agent to make the call
  fromNumber?: string;     // Or use a specific number
  toNumber!: string;       // Destination number (required)
  callerId?: string;       // Caller ID to display
}

@Controller('v1/call')
@UseGuards(ApiKeyGuard)
export class CallController {
  constructor(
    private readonly eslService: EslService,
    private readonly agentService: AgentService,
  ) {}

  /**
   * Initiate an outbound call via API
   * POST /api/v1/call/initiate
   */
  @Post('initiate')
  async initiateCall(
    @CurrentProject() project: Project,
    @Body() dto: InitiateCallDto,
  ) {
    const { agentId, fromNumber, toNumber, callerId } = dto;

    if (!toNumber) {
      throw new BadRequestException('toNumber is required');
    }

    // Validate phone number format (E.164)
    const phoneRegex = /^\+?[1-9]\d{1,14}$/;
    if (!phoneRegex.test(toNumber)) {
      throw new BadRequestException('Invalid phone number format. Use E.164 format (e.g., +1234567890)');
    }

    let fromUser = fromNumber;
    let callerIdNumber = callerId || process.env.TELNYX_CALLER_ID_NUMBER || '';

    // If agentId is provided, get agent's SIP extension
    if (agentId) {
      const agent = await this.agentService.findOne(agentId);
      
      // Verify agent belongs to this project
      if (agent.projectId !== project.id) {
        throw new BadRequestException('Agent not found or does not belong to this project');
      }
      
      fromUser = agent.fsId.toString();
    }

    // Build originate command
    // Format: originate {variables}sofia/gateway/telnyx/+1234567890 &bridge(user/1001)
    // This will:
    // 1. Call the destination number via Telnyx
    // 2. When answered, bridge it to the agent's extension
    
    const variables = [
      `origination_caller_id_number=${callerIdNumber}`,
      `origination_caller_id_name=${project.name}`,
      `project_id=${project.id}`,
    ].join(',');

    let dialString: string;
    
    if (fromUser) {
      // Bridge to agent's extension
      dialString = `originate {${variables}}sofia/gateway/telnyx/${toNumber} &bridge(user/${fromUser})`;
    } else {
      // Just call and park (for testing)
      dialString = `originate {${variables}}sofia/gateway/telnyx/${toNumber} &park()`;
    }

    try {
      const result = await this.eslService.bgapi(dialString);
      
      return {
        success: true,
        message: 'Call initiated successfully',
        from: fromUser || 'system',
        to: toNumber,
        callerId: callerIdNumber,
        eslResponse: result,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to initiate call: ${error.message}`);
    }
  }

  /**
   * Hangup an active call
   * POST /api/v1/call/hangup
   */
  @Post('hangup')
  async hangupCall(
    @CurrentProject() project: Project,
    @Body() body: { callUuid: string },
  ) {
    const { callUuid } = body;

    if (!callUuid) {
      throw new BadRequestException('callUuid is required');
    }

    try {
      const result = await this.eslService.hangupUuid(callUuid);
      
      return {
        success: true,
        message: 'Call hangup initiated',
        callUuid,
        eslResponse: result,
      };
    } catch (error) {
      throw new BadRequestException(`Failed to hangup call: ${error.message}`);
    }
  }
}

