import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { withAccelerate } from '@prisma/extension-accelerate';

type ExtendedClient = ReturnType<typeof extend>;

function extend() {
  // Prisma 7 requires accelerateUrl or adapter — types lag behind runtime API
  return new PrismaClient({
    accelerateUrl: process.env.DATABASE_URL,
  } as ConstructorParameters<typeof PrismaClient>[0]).$extends(withAccelerate());
}

@Injectable()
export class PrismaService implements OnModuleInit {
  private readonly client: ExtendedClient = extend();

  async onModuleInit() {
    await this.client.$connect();
  }

  get user() {
    return this.client.user;
  }

  get hackathon() {
    return this.client.hackathon;
  }

  get hackathonParticipant() {
    return this.client.hackathonParticipant;
  }
}
