import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { SuggestPriorityDto } from './dto/suggest-priority.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';

@Controller('ai')
@UseGuards(JwtAuthGuard) // semua route di controller ini wajib login
export class AiController {
  constructor(private readonly aiService: AiService) { }

  // Jurnal Tugas 1: tambahkan route POST /ai/suggest-priority di sini.
  @Post('suggest-priority')
  suggestPriority(@Body() dto: SuggestPriorityDto) {
    return this.aiService.suggestPriority(dto.title, dto.description);
  }
}
