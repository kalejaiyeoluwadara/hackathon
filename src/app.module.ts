import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ArcjetModule } from './lib/arcjet/arcjet.module';
import { ArcjetGuard } from './common/guards/arcjet.guard';
import { PrismaModule } from './lib/database/prisma.module';

@Module({
  imports: [
    // Loads .env and exposes ConfigService globally.
    ConfigModule.forRoot({ isGlobal: true }),
    ArcjetModule,
    PrismaModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Protect every route with Arcjet by default.
    {
      provide: APP_GUARD,
      useClass: ArcjetGuard,
    },
  ],
})
export class AppModule {}
