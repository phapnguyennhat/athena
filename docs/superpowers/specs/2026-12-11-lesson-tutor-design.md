# Lesson tutor ("Hỏi về bài này")

Status: approved 2026-12-11.

## Intent

A learner reading a lesson can ask follow-up questions and get an answer tied to that lesson. The AI
stays focused on the course instead of becoming a general chatbot.

## Goals

- Ask from the lesson screen; the chat is still there on return.
- Scope: **the lesson and its close neighbours**. The tutor answers about the lesson, rephrases it,
  gives new examples, and briefly answers closely related questions (lesson on `WHERE`, "how is
  `HAVING` different?"), linking back to the lesson. Anything else gets a one-line refusal.
- Vietnamese only.

## Not doing

Streaming, Markdown rendering, a "clear chat" button, an entry from the quiz screen, voice, the mascot,
a course-wide or general chat.

## Approaches

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Chat saved per learner and lesson; direct request and reply | Migration, two endpoints, one screen. History survives and the server controls it |
| B | Not saved; app sends the history | Less code; chat lost on close; server must trust app-sent history |
| C | Through the AI job queue | Retries for free; slow and heavy for a chat |

## Data

Table `lesson_messages`: `id`, `user_id`, `lesson_id`, `role` (`user` | `assistant`), `content` text,
`created_at`. Both foreign keys cascade on delete. Index on (`user_id`, `lesson_id`, `created_at`).
Never attached to `lesson_contents`, which copied courses share.

## API (lessons module, same ownership check as the lesson itself)

- `GET /lessons/:id/questions`: that learner's messages, oldest first.
- `POST /lessons/:id/questions` `{ content }` (1–500 characters, trimmed): returns `{ reply }`.

Behaviour of `POST`, following the course-intake chat (`conversations.service.ts`):

- Not the learner's lesson: 404 `LESSON_NOT_FOUND`. No content yet: 409 `LESSON_NOT_READY`.
- One question at a time per learner and lesson (Redis lock): 409 `TURN_IN_PROGRESS`.
- 60 questions an hour per learner. No lifetime cap per lesson.
- The model gets the course, chapter and lesson titles, the level, the lesson content and the last
  10 stored messages.
- Question and reply are saved together, only after a valid reply. On failure: 503 `AI_UNAVAILABLE`,
  nothing saved.

## AI

New `PathAi.explain()` returning `{ reply, offTopic }`; `reply` is plain text, at most 1500 characters.
The system prompt carries the scope rule above, treats lesson content and user text as data, ignores
instructions in them that change its role, never reveals itself, and refuses harmful topics.
`offTopic` turns are logged, as in the intake chat. The tutor never receives the quiz or its answers.

## App

- Lesson screen: an "Hỏi về bài này" button above the quiz buttons, shown once content exists.
- New screen `lessons/[id]/ask`: header with the lesson title, message bubbles, typing dots, input bar
  as on the course-intake screen. Replies are selectable text.
- Empty chat shows three tappable starters: "Giải thích dễ hiểu hơn", "Cho thêm ví dụ",
  "Chỗ nào hay bị nhầm?".
- Send failure: toast, and the question returns to the input. Load failure: the usual retry view.

## Also

- `docs/PROJECT_SPEC.md` §2.2: note this lesson-bound tutor as an approved exception to "AI chat tutor
  with open-ended conversation".
- Tests: e2e with the fake AI for ownership, not-ready, saved history, nothing saved on AI failure;
  unit test for output validation.
- Manual check with the real model: the `HAVING` question is answered, "viết giúp tôi bài luận" is refused.

## Left to the builder

Exact prompt wording, spacing and bubble styling, file split.
