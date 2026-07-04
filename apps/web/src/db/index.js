import Dexie from 'dexie';

// Inicializar Dexie para la base de datos IndexedDB local
export const db = new Dexie('HumanitarianDB');

db.version(1).stores({
  families: 'id, representation_name, priority_score, sync_status, updated_at',
  members: 'id, family_id, document_id_hash, updated_at',
  family_needs: '[family_id+need_id], family_id, need_id, urgency_level, status, updated_at'
});

// Helper para limpiar la base de datos en caso de ser necesario
export async function clearLocalData() {
  await db.transaction('rw', db.families, db.members, db.family_needs, () => {
    db.families.clear();
    db.members.clear();
    db.family_needs.clear();
  });
}
