import { orchidORM } from 'orchid-orm/postgres-js';
import { dbConfig } from './config';
import { ApplicationTable } from './tables/application.table';
import { JobTable } from './tables/job.table';
import { PortfolioItemTable } from './tables/portfolio-item.table';
import { UploadTable } from './tables/upload.table';
import { UserTable } from './tables/user.table';

export const db = orchidORM(dbConfig.database, {
  users: UserTable,
  portfolioItems: PortfolioItemTable,
  jobs: JobTable,
  applications: ApplicationTable,
  uploads: UploadTable,
});
