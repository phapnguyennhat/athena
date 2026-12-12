import { ConflictException, Inject, Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import type { Redis } from 'ioredis';
import { DataSource } from 'typeorm';
import { REDIS } from '../../redis/redis.module.js';
import { AiError } from '../learning-paths/ai-output.js';
import { PathAi } from '../learning-paths/path-ai.js';
import { LessonMessage } from './entities/lesson-message.entity.js';
import { validateExplainOutput } from './lesson-output.js';
import { LessonsService } from './lessons.service.js';

const LOCK_TTL_SECONDS = 45;
const HISTORY_STORED = 10;

export type TutorMessage = Pick<LessonMessage, 'role' | 'content'>;

@Injectable()
export class LessonTutorService {
  private readonly log = new Logger(LessonTutorService.name);

  constructor(
    private readonly ds: DataSource,
    private readonly lessons: LessonsService,
    private readonly ai: PathAi,
    @Inject(REDIS) private readonly redis: Redis,
  ) {}

  async list(userId: string, lessonId: string): Promise<TutorMessage[]> {
    await this.lessons.own(userId, lessonId);
    const rows = await this.ds.getRepository(LessonMessage).find({
      where: { userId, lessonId },
      order: { createdAt: 'ASC' },
    });
    return rows.map(({ role, content }) => ({ role, content }));
  }

  async ask(userId: string, lessonId: string, question: string): Promise<{ reply: string }> {
    const { lesson, content, moduleTitle, path } = await this.lessons.own(userId, lessonId);
    if (!content.content)
      throw new ConflictException({ statusCode: 409, code: 'LESSON_NOT_READY', message: 'No content yet.' });

    const key = `tutor:${userId}:${lessonId}`;
    if ((await this.redis.set(key, '1', 'EX', LOCK_TTL_SECONDS, 'NX')) !== 'OK')
      throw new ConflictException({
        statusCode: 409,
        code: 'TURN_IN_PROGRESS',
        message: 'The previous question is still being answered.',
      });

    try {
      const messages = this.ds.getRepository(LessonMessage);
      const stored = await messages.find({
        where: { userId, lessonId },
        order: { createdAt: 'DESC' },
        take: HISTORY_STORED,
      });

      let out;
      try {
        out = validateExplainOutput(
          await this.ai.explain({
            level: path.preferences.level,
            pathTitle: path.title,
            moduleTitle,
            lessonTitle: lesson.title,
            content: content.content,
            history: [
              ...stored.reverse().map(({ role, content }) => ({ role, content })),
              { role: 'user', content: question },
            ],
          }),
        );
      } catch (e) {
        if (!(e instanceof AiError)) throw e;
        this.log.warn(`tutor failed for user ${userId}: ${e.code}`);
        throw new ServiceUnavailableException({
          statusCode: 503,
          code: 'AI_UNAVAILABLE',
          message: 'The tutor is unavailable. Try again shortly.',
        });
      }
      if (out.offTopic) this.log.log(`off-topic question from user ${userId}`);

      // The lesson may have been removed or hidden while the model was thinking.
      await this.lessons.own(userId, lessonId);
      // Distinct timestamps: both rows of one insert would otherwise tie on now().
      const at = new Date();
      await messages.insert([
        { userId, lessonId, role: 'user', content: question, createdAt: at },
        { userId, lessonId, role: 'assistant', content: out.reply, createdAt: new Date(at.getTime() + 1) },
      ]);
      return { reply: out.reply };
    } finally {
      await this.redis.del(key);
    }
  }
}
