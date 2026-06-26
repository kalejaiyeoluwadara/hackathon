import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  ArcjetModule as ArcjetCoreModule,
  detectBot,
  fixedWindow,
  shield,
} from '@arcjet/nest';
import { ArcjetService } from './arcjet.service';

/**
 * Arcjet infrastructure module.
 *
 * Wraps the upstream `@arcjet/nest` module so the rest of the app depends on
 * our own {@link ArcjetService}, in line with the project's "every
 * infrastructure integration gets its own module and service" convention.
 *
 * The site key is read at runtime via `ConfigService` (not at import time),
 * so it is only required once `ConfigModule` has loaded the environment.
 */
@Global()
@Module({
  imports: [
    ArcjetCoreModule.forRootAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        // DRY_RUN (default) only logs; LIVE enforces. Driven by ARCJET_MODE.
        const mode =
          config.get<string>('ARCJET_MODE') === 'LIVE' ? 'LIVE' : 'DRY_RUN';

        return {
          key: config.getOrThrow<string>('ARCJET_KEY'),
          // Base rules applied to every protected request.
          rules: [
            // Shield inspects requests for common attacks (SQLi, XSS, etc.).
            shield({ mode }),
            // Block automated clients, but allow well-known search engines.
            fixedWindow({ 
              mode : 'LIVE',
              window: '60s',
              max: 10,
             }),
            detectBot({
              mode,
              allow: ['CATEGORY:SEARCH_ENGINE'],
            }),
          ],
        };
      },
    }),
  ],
  providers: [ArcjetService],
  exports: [ArcjetService],
})
export class ArcjetModule {}
