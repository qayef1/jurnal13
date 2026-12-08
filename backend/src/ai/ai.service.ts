import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiService {
  constructor(private readonly config: ConfigService) {}

  // Jurnal Tugas 1: tambahkan method suggestPriority() di sini.
  // Nilai .env dibaca dengan: this.config.get<string>('AI_API_KEY')
}
