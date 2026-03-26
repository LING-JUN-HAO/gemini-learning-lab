import { BadRequestException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class GeminiService {
  constructor(private readonly configService: ConfigService) {}

  async generateText(prompt: string) {
    if (!prompt?.trim()) {
      throw new BadRequestException('prompt is required');
    }

    const apiKey = this.configService.get<string>('gemini.apiKey');

    if (!apiKey) {
      throw new BadRequestException(
        'Missing GEMINI_API_KEY. Copy .env.example to .env and fill in your API key.',
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = this.configService.getOrThrow<string>('gemini.model');

    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      return {
        text: response.text ?? '',
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown Gemini API error';

      throw new InternalServerErrorException(`Gemini request failed: ${message}`);
    }
  }
}
