import type { H3Event } from 'h3';

export type SessionUser = {
  id: number;
  email: string;
  role: 'client' | 'creator';
  displayName: string | null;
};

export type TrpcContext = {
  event: H3Event;
  user: SessionUser | null;
};

export const createTrpcContext = async (event: H3Event): Promise<TrpcContext> => {
  // getUserSession авто-импортируется из nuxt-auth-utils на сервере.
  const session = await getUserSession(event);

  return {
    event,
    user: (session.user as SessionUser | undefined) ?? null,
  };
};
