import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../lib/database/prisma.service';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { UpdateHackathonDto } from './dto/update-hackathon.dto';

const AUTHOR_SELECT = { id: true, name: true, email: true };

@Injectable()
export class HackathonService {
  constructor(private readonly prisma: PrismaService) {}

  create(authorId: string, dto: CreateHackathonDto) {
    return this.prisma.hackathon.create({
      data: { ...dto, authorId },
      include: { author: { select: AUTHOR_SELECT } },
    });
  }

  findAll() {
    return this.prisma.hackathon.findMany({
      include: { author: { select: AUTHOR_SELECT } },
    });
  }

  async findOne(id: string) {
    const hackathon = await this.prisma.hackathon.findUnique({
      where: { id },
      include: { author: { select: AUTHOR_SELECT } },
    });
    if (!hackathon) throw new NotFoundException(`Hackathon ${id} not found`);
    return hackathon;
  }

  async update(id: string, dto: UpdateHackathonDto) {
    await this.findOne(id);
    return this.prisma.hackathon.update({
      where: { id },
      data: dto,
      include: { author: { select: AUTHOR_SELECT } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.hackathon.delete({ where: { id } });
  }

  async join(hackathonId: string, userId: string) {
    const hackathon = await this.prisma.hackathon.findUnique({
      where: { id: hackathonId },
    });
    if (!hackathon)
      throw new NotFoundException(`Hackathon ${hackathonId} not found`);
    if (!hackathon.isActive)
      throw new BadRequestException('Hackathon is not active');
    if (hackathon.endDate < new Date())
      throw new BadRequestException('Hackathon has already ended');

    const existing = await this.prisma.hackathonParticipant.findUnique({
      where: { hackathonId_userId: { hackathonId, userId } },
    });
    if (existing)
      throw new ConflictException('You have already joined this hackathon');

    return this.prisma.hackathonParticipant.create({
      data: { hackathonId, userId },
      include: {
        hackathon: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }
}
