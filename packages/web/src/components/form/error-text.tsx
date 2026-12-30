export function ErrorText({ id, children }: { id?: string; children?: React.ReactNode }) {
  return children ? (
    <p id={id} aria-live="polite" className="text-tint-ink text-sm">
      {children}
    </p>
  ) : null;
}
