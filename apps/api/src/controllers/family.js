import { db } from '../config/db.js';

export async function getFamilies(req, res) {
  try {
    const queryText = `
      SELECT id, representation_name, latitude, longitude, community_sector, contact_phone_encrypted, priority_score, sync_status, created_at, updated_at
      FROM families
      ORDER BY priority_score DESC;
    `;
    const { rows } = await db.query(queryText);
    res.status(200).json({ status: 'success', data: rows });
  } catch (error) {
    console.error('Error al obtener el listado de familias:', error);
    res.status(500).json({ status: 'error', message: 'Error interno al obtener datos de las familias.' });
  }
}
