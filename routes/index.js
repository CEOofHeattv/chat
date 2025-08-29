import { Router } from 'express';
import { uploadRoutes } from './upload.js';
import { messageRoutes } from './messages.js';
import { userRoutes } from './users.js';

export function setupRoutes(app) {
  const router = Router();
  
  // API routes
  router.use('/upload', uploadRoutes);
  router.use('/messages', messageRoutes);
  router.use('/users', userRoutes);
  
  // Mount all routes under /api
  app.use('/api', router);
}