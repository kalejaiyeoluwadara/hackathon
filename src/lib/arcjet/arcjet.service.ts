import { Inject, Injectable } from '@nestjs/common';
import { ARCJET, type ArcjetNest } from '@arcjet/nest';
import type { Request } from 'express';

/**
 * Thin, injectable wrapper around the Arcjet instance.
 *
 * Inject this anywhere you need to run Arcjet's configured rules against the
 * current request and inspect the decision yourself. For blanket protection
 * the global `ArcjetGuard` already calls into this service.
 */
@Injectable()
export class ArcjetService {
  constructor(@Inject(ARCJET) private readonly arcjet: ArcjetNest) {}

  /**
   * Evaluate the configured Arcjet rules for an incoming request and return
   * the decision. The caller decides how to act on `decision.isDenied()`.
   */
  protect(request: Request) {
    return this.arcjet.protect(request);
  }
}
