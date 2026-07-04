import React, { useEffect, useState } from 'react';
import { db } from '../db';
import { useLiveQuery } from 'dexie-react-hooks';
import { Shield, MapPin, Phone, RefreshCw, AlertCircle } from 'lucide-react';
import { decryptText } from '../utils/crypto';

export function FamilyDashboard() {
  const [filterNeed, setFilterNeed] = useState('all');

  // Consulta en vivo reactiva a IndexedDB
  const families = useLiveQuery(
    () => db.families.orderBy('priority_score').reverse().toArray()
  );

  const [membersCount, setMembersCount] = useState({});

  useEffect(() => {
    async function loadMembersCount() {
      const counts = {};
      const allMembers = await db.members.toArray();
      allMembers.forEach(m => {
        counts[m.family_id] = (counts[m.family_id] || 0) + 1;
      });
      setMembersCount(counts);
    }
    if (families) {
      loadMembersCount();
    }
  }, [families]);

  if (!families) return <div className="text-slate-400 text-center py-8">Cargando base de datos local...</div>;

  return (
    <div className="space-y-6 text-left">
      {/* Cabecera del Dashboard */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Panel Logístico de Priorización</h2>
          <p className="text-sm text-slate-400">Familias registradas ordenadas dinámicamente según prioridad de atención.</p>
        </div>
      </div>

      {families.length === 0 ? (
        <div className="p-8 rounded-2xl border border-slate-800 bg-slate-900/30 text-center space-y-3">
          <AlertCircle className="mx-auto text-slate-500" size={48} />
          <h4 className="text-lg font-semibold text-slate-300">No hay familias registradas todavía</h4>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Utiliza la pestaña "Registrar Familia" para capturar la primera ficha de ayuda en el campo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {families.map((f) => {
            const count = membersCount[f.id] || 0;
            const priorityClass = 
              f.priority_score >= 10 ? 'bg-danger-500/10 text-danger-500 border-danger-500/20' :
              f.priority_score >= 5 ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
              'bg-blue-500/10 text-blue-500 border-blue-500/20';

            return (
              <div key={f.id} className="p-5 rounded-2xl glassmorphism border border-slate-800/80 hover:border-slate-700 transition flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-100">{f.representation_name}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${priorityClass}`}>
                      Prioridad: {f.priority_score}
                    </span>
                    {f.sync_status === 'pending' ? (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                        <RefreshCw size={12} className="animate-spin" /> Unsynced
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Sincronizado
                      </span>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm text-slate-300">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <MapPin size={16} className="text-accent-500" /> {f.community_sector}
                    </span>
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <Phone size={16} className="text-accent-500" /> {decryptText(f.contact_phone_encrypted)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500">
                    Integrantes: {count} {count === 1 ? 'persona' : 'personas'} | Coord: {f.latitude?.toFixed(5)}, {f.longitude?.toFixed(5)}
                  </div>
                </div>

                <div className="flex items-center gap-3 self-stretch md:self-auto justify-end border-t border-slate-800/40 md:border-0 pt-3 md:pt-0">
                  <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-semibold btn-transition">
                    Ver Detalles
                  </button>
                  <button className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white rounded-xl text-xs font-semibold btn-transition shadow-lg shadow-accent-500/10">
                    Asignar Ayuda
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
