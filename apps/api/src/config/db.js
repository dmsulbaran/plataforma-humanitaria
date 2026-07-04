import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

let pool = null;
let useMock = false;

// Mock DB in-memory para posibilitar ejecuciones rápidas de prueba sin credenciales
const mockDb = {
  families: [],
  members: [],
  family_needs: []
};

if (process.env.DATABASE_URL) {
  console.log('🔌 Conectando a la base de datos PostgreSQL/Supabase...');
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false // Requerido para conexiones seguras con Supabase en la nube
    }
  });
} else {
  console.warn('⚠️ DATABASE_URL no provista en .env. Se usará una base de datos simulada en memoria.');
  useMock = true;
}

export const db = {
  query: async (text, params) => {
    if (useMock) {
      return executeMockQuery(text, params);
    }
    return pool.query(text, params);
  },
  isMock: () => useMock,
  getMockDb: () => mockDb
};

// Intérprete básico de consultas SQL comunes del MVP para la base de datos simulada
async function executeMockQuery(text, params) {
  const queryType = text.trim().split(' ')[0].toUpperCase();

  if (queryType === 'INSERT' || text.toLowerCase().includes('insert into')) {
    // Manejo básico de inserciones para sincronización
    if (text.includes('families')) {
      const [id, representation_name, latitude, longitude, community_sector, contact_phone_encrypted] = params;
      const newFamily = {
        id,
        representation_name,
        latitude,
        longitude,
        community_sector,
        contact_phone_encrypted,
        priority_score: Math.floor(Math.random() * 15), // Prioridad aleatoria simulando el trigger
        sync_status: 'synced',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      // Evitar duplicados
      const index = mockDb.families.findIndex(f => f.id === id);
      if (index !== -1) {
        mockDb.families[index] = { ...mockDb.families[index], ...newFamily };
      } else {
        mockDb.families.push(newFamily);
      }
      return { rows: [newFamily] };
    }
  }

  if (queryType === 'SELECT') {
    if (text.includes('families')) {
      // Ordenar por priority_score descendente
      const sorted = [...mockDb.families].sort((a, b) => b.priority_score - a.priority_score);
      return { rows: sorted };
    }
  }

  return { rows: [] };
}
