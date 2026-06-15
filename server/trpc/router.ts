import { applicationsRouter } from './routers/applications';
import { authRouter } from './routers/auth';
import { jobsRouter } from './routers/jobs';
import { portfolioRouter } from './routers/portfolio';
import { profileRouter } from './routers/profile';
import { router } from './trpc';

export const appRouter = router({
  auth: authRouter,
  profile: profileRouter,
  portfolio: portfolioRouter,
  jobs: jobsRouter,
  applications: applicationsRouter,
});

export type AppRouter = typeof appRouter;
