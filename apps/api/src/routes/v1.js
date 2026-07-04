import { Router } from 'express';
import { syncBatch } from '../controllers/sync.js';
import { getFamilies } from '../controllers/family.js';

export const router = Router();

// Ruta de sincronización masiva para PWA offline
router.post('/sync', syncBatch);

// Ruta de listado prioritario de familias
router.get('/families', getFamilies);
