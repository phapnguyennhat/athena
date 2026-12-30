import { getDashboard } from '@/api/learning';
import { getMe, type Me } from '@/api/me';
import { useLoad } from '@/hooks/use-load';

export function useProfile() {
  const { data, setData, error, reload } = useLoad(() => Promise.all([getMe(), getDashboard()]));
  const setMe = (me: Me) => setData((d) => d && [me, d[1]]);
  return { me: data?.[0], dashboard: data?.[1], error, reload, setMe };
}
