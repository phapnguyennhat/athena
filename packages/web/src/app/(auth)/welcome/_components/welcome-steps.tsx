const STEPS = [
  ['Nói mục tiêu, nhận lộ trình.', 'Athena chia chủ đề thành module và bài học ngắn, theo trình độ của bạn.'],
  ['Bài học vừa đủ ngắn.', 'Lý thuyết, ví dụ và ý chính. Kèm video tham khảo khi tìm được.'],
  ['Quiz để biết mình đã hiểu.', 'Câu hỏi bám sát bài học, có giải thích ngay sau khi trả lời.'],
  ['Học mỗi ngày, giữ chuỗi.', 'Xong một bài hoặc một quiz là tính một ngày học. Tiến độ luôn hiện rõ.'],
];

export function WelcomeSteps() {
  return (
    <ol className="space-y-3">
      {STEPS.map(([title, body], i) => (
        <li key={title} className="bg-card rounded-3xl border p-5">
          <p className="text-tint-ink text-sm font-bold">Bước {i + 1}</p>
          <h2 className="text-lg font-extrabold">{title}</h2>
          <p className="text-muted-foreground">{body}</p>
        </li>
      ))}
    </ol>
  );
}
