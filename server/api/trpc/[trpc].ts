import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { toWebRequest } from 'h3';
import { createTrpcContext } from '../../trpc/context';
import { appRouter } from '../../trpc/router';

export default defineEventHandler((event) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: toWebRequest(event),
    router: appRouter,
    createContext: () => createTrpcContext(event),
  });
});
