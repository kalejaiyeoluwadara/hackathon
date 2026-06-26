import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';
import type { Request } from 'express';
import { ArcjetService } from '../../lib/arcjet/arcjet.service';

/**
 * Runs Arcjet's protection rules on every request and maps a denial to the
 * appropriate HTTP response. Registered globally via `APP_GUARD` in
 * `AppModule`; apply with `@UseGuards(ArcjetGuard)` for per-route use instead.
 */
@Injectable()
export class ArcjetGuard implements CanActivate {
  private readonly logger = new Logger(ArcjetGuard.name);

  constructor(private readonly arcjet: ArcjetService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const decision = await this.arcjet.protect(request);

    if (decision.isDenied()) {
      this.logger.warn(`Request denied by Arcjet: ${request.method} ${request.url}`);

      if (decision.reason.isRateLimit()) {
        throw new HttpException('Too many requests', HttpStatus.TOO_MANY_REQUESTS);
      }
      if (decision.reason.isBot()) {
        throw new ForbiddenException('Automated clients are not allowed');
      }
      throw new ForbiddenException('Request denied');
    }

    return true;
  }
}
