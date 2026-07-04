import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { router as apiRouter } from './routes/v1.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Configuración de Seguridad Middleware
app.use(helmet());
app.use(cors({
  origin: '*', // En producción limitar al dominio del frontend
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' })); // Permitir payloads de lote grandes

// Enrutador de la API v1
app.use('/api/v1', apiRouter);

// Endpoint de prueba de salud
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Middleware Global de Manejo de Errores
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    status: 'error',
    message: 'Ocurrió un error interno en el servidor.'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor de Logística Humanitaria corriendo en http://localhost:${PORT}`);
});

export default app;
