import { db } from '../config/db.js';

export async function syncBatch(req, res) {
  const { payload, client_sync_time, device_id } = req.body;

  if (!payload) {
    return res.status(400).json({ status: 'error', message: 'Payload de sincronización faltante.' });
  }

  const { upsert_families, upsert_members, upsert_needs } = payload;
  const processed = { families: 0, members: 0, needs: 0 };
  const conflicts = [];

  try {
    // 1. Sincronizar Familias
    if (upsert_families && upsert_families.length > 0) {
      for (const f of upsert_families) {
        if (db.isMock()) {
          await db.query('INSERT INTO families', [
            f.id,
            f.representation_name,
            f.latitude,
            f.longitude,
            f.community_sector,
            f.contact_phone_encrypted
          ]);
        } else {
          // SQL real con UPSERT en PostgreSQL
          const queryText = `
            INSERT INTO families (id, representation_name, latitude, longitude, community_sector, contact_phone_encrypted, sync_status, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, 'synced', $7)
            ON CONFLICT (id) DO UPDATE 
            SET representation_name = EXCLUDED.representation_name,
                latitude = EXCLUDED.latitude,
                longitude = EXCLUDED.longitude,
                community_sector = EXCLUDED.community_sector,
                contact_phone_encrypted = EXCLUDED.contact_phone_encrypted,
                sync_status = 'synced',
                updated_at = EXCLUDED.updated_at
            WHERE families.updated_at < EXCLUDED.updated_at;
          `;
          await db.query(queryText, [
            f.id,
            f.representation_name,
            f.latitude,
            f.longitude,
            f.community_sector,
            f.contact_phone_encrypted,
            f.updated_at
          ]);
        }
        processed.families++;
      }
    }

    // 2. Sincronizar Miembros
    if (upsert_members && upsert_members.length > 0) {
      for (const m of upsert_members) {
        if (!db.isMock()) {
          const queryText = `
            INSERT INTO members (id, family_id, first_name, last_name, document_id_hash, document_id_encrypted, birth_date, gender, is_pregnant, has_disability, has_chronic_disease, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
            ON CONFLICT (id) DO UPDATE
            SET first_name = EXCLUDED.first_name,
                last_name = EXCLUDED.last_name,
                document_id_hash = EXCLUDED.document_id_hash,
                document_id_encrypted = EXCLUDED.document_id_encrypted,
                birth_date = EXCLUDED.birth_date,
                gender = EXCLUDED.gender,
                is_pregnant = EXCLUDED.is_pregnant,
                has_disability = EXCLUDED.has_disability,
                has_chronic_disease = EXCLUDED.has_chronic_disease,
                updated_at = EXCLUDED.updated_at
            WHERE members.updated_at < EXCLUDED.updated_at;
          `;
          await db.query(queryText, [
            m.id,
            m.family_id,
            m.first_name,
            m.last_name,
            m.document_id_hash,
            m.document_id_encrypted,
            m.birth_date,
            m.gender,
            m.is_pregnant,
            m.has_disability,
            m.has_chronic_disease,
            m.updated_at
          ]);
        }
        processed.members++;
      }
    }

    // 3. Sincronizar Necesidades
    if (upsert_needs && upsert_needs.length > 0) {
      for (const n of upsert_needs) {
        if (!db.isMock()) {
          const queryText = `
            INSERT INTO family_needs (family_id, need_id, urgency_level, quantity_required, status, updated_at)
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (family_id, need_id) DO UPDATE
            SET urgency_level = EXCLUDED.urgency_level,
                quantity_required = EXCLUDED.quantity_required,
                status = EXCLUDED.status,
                updated_at = EXCLUDED.updated_at
            WHERE family_needs.updated_at < EXCLUDED.updated_at;
          `;
          await db.query(queryText, [
            n.family_id,
            n.need_id,
            n.urgency_level,
            n.quantity_required,
            n.status,
            n.updated_at
          ]);
        }
        processed.needs++;
      }
    }

    res.status(200).json({
      status: 'success',
      synced_at: new Date().toISOString(),
      processed_counts: processed,
      conflicts
    });
  } catch (error) {
    console.error('Error procesando sincronización en lote:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error al sincronizar datos con la base de datos.'
    });
  }
}
