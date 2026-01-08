import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';

/**
 * FreeSWITCH Secret Guard
 * Validates the api_secret query parameter sent by FreeSWITCH
 */
@Injectable()
export class FsSecretGuard implements CanActivate {
  private readonly logger = new Logger(FsSecretGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const apiSecret = request.query.api_secret;
    const expectedSecret = process.env.BACKEND_SECRET_KEY || 'abc1234';

    if (!apiSecret) {
      this.logger.warn('FreeSWITCH request missing api_secret parameter');
      throw new UnauthorizedException('Missing API secret');
    }

    if (apiSecret !== expectedSecret) {
      this.logger.warn(`Invalid FreeSWITCH API secret: ${apiSecret}`);
      throw new UnauthorizedException('Invalid API secret');
    }

    this.logger.debug('FreeSWITCH API secret validated successfully');
    return true;
  }
}

