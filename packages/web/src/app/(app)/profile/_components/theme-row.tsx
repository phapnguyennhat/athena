import { ThemeToggle } from '@/components/theme-toggle';

/** The sidebar with its toggle is hidden on phones. */
export function ThemeRow() {
  return (
    <div className="flex items-center justify-between md:hidden">
      <span>Giao diện</span>
      <ThemeToggle />
    </div>
  );
}
