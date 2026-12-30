export function QuickReplies({ options, onPick }: { options: string[]; onPick: (option: string) => void }) {
  return (
    <div className="flex flex-col gap-2.5">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onPick(o)}
          className="bg-card hover:border-tint cursor-pointer rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold">
          {o}
        </button>
      ))}
    </div>
  );
}
