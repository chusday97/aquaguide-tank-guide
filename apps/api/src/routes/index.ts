import { Router } from 'express';
import { isBusinessDatabaseConfigured } from '../config';
import { sendData } from '../http';
import { contentRouter } from './content';
import { aquariumsRouter } from './aquariums';
import { userRecordsRouter } from './user-records';
import { adminRouter } from './admin';
import { profileRouter } from './profile';
import { speciesAiRouter } from './species-ai';
import { feedbackRouter } from './feedback';
import { shareReportsRouter } from './share-reports';
import { catalogRouter } from './catalog';
import { aquariumQaRouter } from './aquarium-qa';
import { aquaPrivateReadRouter } from './aquarium-qa-private-read';

export const v1Router = Router();

v1Router.get('/business-health', (request, response) => sendData(request, response, {
  ok: true,
  databaseConfigured: isBusinessDatabaseConfigured(),
  architecture: 'web-api-supabase',
}));

v1Router.use(contentRouter);
v1Router.use(catalogRouter);
// Unaccepted Q&A is an independent local quality task, not a hosted release feature.
if (!process.env.VERCEL && (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test')) {
  v1Router.use(aquariumQaRouter);
  v1Router.use(aquaPrivateReadRouter);
}
v1Router.use(profileRouter);
v1Router.use(aquariumsRouter);
v1Router.use(userRecordsRouter);
v1Router.use(speciesAiRouter);
v1Router.use(feedbackRouter);
v1Router.use(shareReportsRouter);
v1Router.use('/admin', adminRouter);
