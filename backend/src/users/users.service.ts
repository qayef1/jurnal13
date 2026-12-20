import { ConflictException, Injectable, OnModuleInit } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { PrismaService } from '../prisma/prisma.service';

const scrypt = promisify(scryptCb) as (pw: string, salt: string, len: number) => Promise<Buffer>;

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  /** Membuat akun demo (demo / demo123) jika belum ada. */
  async onModuleInit() {
    if (process.env.NODE_ENV !== 'production' && !(await this.prisma.user.findUnique({ where: { username: 'demo' } }))) {
      await this.create('demo', 'demo123');
    }
  }

  async create(username: string, password: string): Promise<User> {
    if (await this.prisma.user.findUnique({ where: { username } })) {
      throw new ConflictException('Username sudah dipakai');
    }
    const salt = randomBytes(16).toString('hex');
    const hash = (await scrypt(password, salt, 64)).toString('hex');
    try {
      return await this.prisma.user.create({ data: { username, passwordHash: `${salt}:${hash}` } });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Username sudah dipakai');
      }
      throw error;
    }
  }

  async validate(username: string, password: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user) return null;
    const [salt, hash] = user.passwordHash.split(':');
    const candidate = await scrypt(password, salt, 64);
    return timingSafeEqual(candidate, Buffer.from(hash, 'hex')) ? user : null;
  }
}
