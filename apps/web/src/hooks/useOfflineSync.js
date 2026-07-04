import { useState, useEffect, useCallback } from 'react';
import { db } from '../db';
import { hashDocumentId, encryptText } from '../utils/crypto';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  // Monitorear estado de red
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Calcular cantidad de registros pendientes
  const updatePendingCount = useCallback(async () => {
    const count = await db.families.where('sync_status').equals('pending').count();
    setPendingCount(count);
  }, []);

  useEffect(() => {
    updatePendingCount();
  }, [updatePendingCount]);

  // Guardar datos localmente en IndexedDB
  const saveFamilyOffline = async (family, members, needs) => {
    const familyId = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    // 1. Guardar Familia
    await db.families.add({
      id: familyId,
      representation_name: family.representationName,
      latitude: family.latitude,
      longitude: family.longitude,
      community_sector: family.communitySector,
      contact_phone_encrypted: encryptText(family.contactPhone),
      priority_score: 0, // Se calculará en servidor o trigger, iniciamos en 0
      sync_status: 'pending',
      created_at: timestamp,
      updated_at: timestamp
    });

    // 2. Guardar Miembros
    for (const member of members) {
      const docHash = await hashDocumentId(member.documentId);
      await db.members.add({
        id: crypto.randomUUID(),
        family_id: familyId,
        first_name: member.firstName,
        last_name: member.lastName,
        document_id_hash: docHash,
        document_id_encrypted: encryptText(member.documentId),
        birth_date: member.birthDate,
        gender: member.gender,
        is_pregnant: member.isPregnant || false,
        has_disability: member.hasDisability || false,
        has_chronic_disease: member.hasChronicDisease || false,
        created_at: timestamp,
        updated_at: timestamp
      });
    }

    // 3. Guardar Necesidades
    for (const need of needs) {
      await db.family_needs.add({
        family_id: familyId,
        need_id: need.needId,
        urgency_level: need.urgencyLevel,
        quantity_required: need.quantityRequired || 1,
        status: 'pendiente',
        updated_at: timestamp
      });
    }

    await updatePendingCount();
    return familyId;
  };

  // Enviar datos al backend (Sincronizar)
  const syncData = useCallback(async (apiUrl = 'http://localhost:3000/api/v1/sync') => {
    if (!isOnline || syncing) return;

    // Obtener todo lo pendiente
    const pendingFamilies = await db.families.where('sync_status').equals('pending').toArray();
    if (pendingFamilies.length === 0) return;

    setSyncing(true);

    try {
      const payload = {
        client_sync_time: new Date().toISOString(),
        device_id: navigator.userAgent,
        payload: {
          upsert_families: pendingFamilies,
          upsert_members: [],
          upsert_needs: []
        }
      };

      // Recopilar miembros y necesidades asociados
      for (const fam of pendingFamilies) {
        const familyMembers = await db.members.where('family_id').equals(fam.id).toArray();
        const familyNeeds = await db.family_needs.where('family_id').equals(fam.id).toArray();
        payload.payload.upsert_members.push(...familyMembers);
        payload.payload.upsert_needs.push(...familyNeeds);
      }

      // Simular POST de sincronización
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Agregar cabecera JWT en producción
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error('Error al sincronizar con el servidor.');

      const result = await response.json();
      
      if (result.status === 'success') {
        // Actualizar el estado de sincronizado en base de datos local
        await db.transaction('rw', db.families, async () => {
          for (const fam of pendingFamilies) {
            await db.families.update(fam.id, { sync_status: 'synced' });
          }
        });
      }

      await updatePendingCount();
    } catch (err) {
      console.error('Error de sincronización:', err);
    } finally {
      setSyncing(false);
    }
  }, [isOnline, syncing, updatePendingCount]);

  // Sincronizar automáticamente al recuperar conexión
  useEffect(() => {
    if (isOnline && pendingCount > 0) {
      syncData();
    }
  }, [isOnline, pendingCount, syncData]);

  return {
    isOnline,
    syncing,
    pendingCount,
    saveFamilyOffline,
    syncData
  };
}
