import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Task } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: number): Promise<Task[]> {
    return this.prisma.task.findMany({ where: { userId }, orderBy: { id: 'asc' } });
  }

  create(userId: number, dto: CreateTaskDto): Promise<Task> {
    return this.prisma.task.create({
      data: {
        userId,
        title: dto.title.trim(),
        description: dto.description?.trim() ?? '',
        priority: dto.priority,
      },
    });
  }

  async toggle(userId: number, id: number): Promise<Task> {
    const task = await this.prisma.task.findFirst({ where: { id, userId } });
    if (!task) throw new NotFoundException('Task tidak ditemukan');
    try {
      return await this.prisma.task.update({ where: { id, userId }, data: { done: !task.done } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Task tidak ditemukan');
      }
      throw error;
    }
  }

  async remove(userId: number, id: number): Promise<void> {
    const result = await this.prisma.task.deleteMany({ where: { id, userId } });
    if (!result.count) throw new NotFoundException('Task tidak ditemukan');
  }
}
