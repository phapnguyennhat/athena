import { ThemeToggle } from '@/components/theme-toggle';

export function WelcomeHeader() {
  return (
    <header className="flex items-center justify-between">
      <span className="text-xl font-black">Athena</span>
      <ThemeToggle />
    </header>
  );
}
