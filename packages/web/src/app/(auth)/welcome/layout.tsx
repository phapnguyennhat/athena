export default function WelcomeLayout({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col gap-10 px-5 py-4">{children}</main>;
}
