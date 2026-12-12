import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LessonMessages1764300000000 implements MigrationInterface {
  name = 'LessonMessages1764300000000';

  async up(q: QueryRunner): Promise<void> {
    await q.query(`CREATE TABLE "lesson_messages" (
      "id" uuid NOT NULL DEFAULT gen_random_uuid(),
      "user_id" uuid NOT NULL,
      "lesson_id" uuid NOT NULL,
      "role" character varying(16) NOT NULL,
      "content" text NOT NULL,
      "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
      CONSTRAINT "PK_lesson_messages" PRIMARY KEY ("id"),
      CONSTRAINT "FK_lesson_messages_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
      CONSTRAINT "FK_lesson_messages_lesson" FOREIGN KEY ("lesson_id") REFERENCES "path_lessons"("id") ON DELETE CASCADE)`);
    await q.query(
      `CREATE INDEX "IDX_lesson_messages_user_lesson_created" ON "lesson_messages" ("user_id", "lesson_id", "created_at")`,
    );
  }

  async down(q: QueryRunner): Promise<void> {
    await q.query(`DROP TABLE "lesson_messages"`);
  }
}
