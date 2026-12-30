import type { Me } from '@/api/me';

import { Avatar } from './avatar';

export function ProfileHeader({ me, onChange }: { me: Me; onChange: (me: Me) => void }) {
  return (
    <div className="flex items-center gap-4">
      <Avatar me={me} onChange={onChange} />
      <div className="min-w-0">
        <p className="text-2xl font-extrabold">{me.fullName}</p>
        <p className="text-muted-foreground truncate">{me.email}</p>
      </div>
    </div>
  );
}
