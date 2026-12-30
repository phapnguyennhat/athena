import { WelcomeHero } from './welcome-hero';
import { WelcomeSteps } from './welcome-steps';

export function WelcomeBody() {
  return (
    <div className="grid flex-1 items-center gap-10 md:grid-cols-2">
      <WelcomeHero />
      <WelcomeSteps />
    </div>
  );
}
