import { computed } from 'vue';

type Role = 'client' | 'creator';

interface SessionUser {
  id: number;
  email: string;
  role: Role;
  displayName: string | null;
}

export const useAuth = () => {
  const session = useUserSession();

  const user = computed(() => (session.user.value as SessionUser | null) ?? null);
  const loggedIn = computed(() => Boolean(session.loggedIn.value));
  const role = computed<Role | null>(() => user.value?.role ?? null);
  const isClient = computed(() => role.value === 'client');
  const isCreator = computed(() => role.value === 'creator');

  const refresh = async () => {
    await session.fetch();
  };

  const logout = async () => {
    try {
      await useTrpc().auth.logout.mutate();
    } finally {
      await session.clear();
      await navigateTo('/login');
    }
  };

  return {
    user,
    role,
    loggedIn,
    isClient,
    isCreator,
    refresh,
    logout,
  };
};
