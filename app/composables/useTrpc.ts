import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '../../server/trpc/router';

export const useTrpc = () => {
  const url = useRequestURL();

  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: `${url.origin}/api/trpc`,
      }),
    ],
  });
};
