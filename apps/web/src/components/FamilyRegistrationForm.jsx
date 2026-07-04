import React, { useState } from 'react';
import { useGeolocation } from '../hooks/useGeolocation';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { MapPin, Plus, Trash2, CheckCircle2, Wifi, WifiOff, AlertTriangle } from 'lucide-react';

const STATIC_NEEDS = [
  { id: 'need-1', name: 'Agua Potable', category: 'Agua/Saneamiento' },
  { id: 'need-2', name: 'Alimentos No Perecederos', category: 'Alimentos' },
  { id: 'need-3', name: 'Atención Médica Urgente', category: 'Salud' },
  { id: 'need-4', name: 'Medicamentos Crónicos', category: 'Salud' },
  { id: 'need-5', name: 'Fórmula Infantil y Pañales', category: 'Alimentos' },
  { id: 'need-6', name: 'Colchonetas y Mantas', category: 'Refugio' },
  { id: 'need-7', name: 'Kits de Higiene Femenina', category: 'Agua/Saneamiento' },
];

export function FamilyRegistrationForm() {
  const { coordinates, error: geoError, loading: geoLoading, getLocation } = useGeolocation();
  const { isOnline, pendingCount, saveFamilyOffline } = useOfflineSync();

  // Estados del Formulario
  const [representationName, setRepresentationName] = useState('');
  const [communitySector, setCommunitySector] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [members, setMembers] = useState([]);
  const [selectedNeeds, setSelectedNeeds] = useState([]);
  const [success, setSuccess] = useState(false);

  // Miembro nuevo temporal
  const [newMember, setNewMember] = useState({
    firstName: '',
    lastName: '',
    documentId: '',
    birthDate: '',
    gender: 'Femenino',
    isPregnant: false,
    hasDisability: false,
    hasChronicDisease: false,
  });

  // Agregar miembro
  const handleAddMember = () => {
    if (!newMember.firstName || !newMember.lastName || !newMember.documentId || !newMember.birthDate) {
      alert('Por favor completa todos los campos del miembro familiar.');
      return;
    }
    setMembers([...members, { ...newMember, id: crypto.randomUUID() }]);
    setNewMember({
      firstName: '',
      lastName: '',
      documentId: '',
      birthDate: '',
      gender: 'Femenino',
      isPregnant: false,
      hasDisability: false,
      hasChronicDisease: false,
    });
  };

  // Eliminar miembro
  const handleRemoveMember = (id) => {
    setMembers(members.filter(m => m.id !== id));
  };

  // Alternar necesidades
  const handleToggleNeed = (needId) => {
    const exists = selectedNeeds.find(n => n.needId === needId);
    if (exists) {
      setSelectedNeeds(selectedNeeds.filter(n => n.needId !== needId));
    } else {
      setSelectedNeeds([...selectedNeeds, { needId, urgencyLevel: 'medio', quantityRequired: 1 }]);
    }
  };

  // Cambiar urgencia de necesidad seleccionada
  const handleNeedUrgency = (needId, urgencyLevel) => {
    setSelectedNeeds(
      selectedNeeds.map(n => n.needId === needId ? { ...n, urgencyLevel } : n)
    );
  };

  // Enviar Formulario
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!representationName || !communitySector || !contactPhone) {
      alert('Por favor completa los datos generales de la familia.');
      return;
    }

    if (members.length === 0) {
      alert('Debes agregar al menos un miembro a la familia.');
      return;
    }

    const familyData = {
      representationName,
      communitySector,
      contactPhone,
      latitude: coordinates?.latitude || 10.4806, // Fallback Caracas lat
      longitude: coordinates?.longitude || -66.9036, // Fallback Caracas lng
    };

    try {
      await saveFamilyOffline(familyData, members, selectedNeeds);
      setSuccess(true);
      // Limpiar Formulario
      setRepresentationName('');
      setCommunitySector('');
      setContactPhone('');
      setMembers([]);
      setSelectedNeeds([]);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error(err);
      alert('Ocurrió un error al guardar el registro.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 glassmorphism rounded-2xl shadow-xl border border-slate-800 text-left">
      {/* Cabecera del Formulario */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Ficha de Registro Familiar</h2>
          <p className="text-sm text-slate-400">Captura de información y necesidades en zona de desastre.</p>
        </div>
        <div className="mt-3 sm:mt-0 flex items-center gap-2">
          {isOnline ? (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <Wifi size={14} /> Conectado (Online)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
              <WifiOff size={14} /> Offline-First Activo
            </span>
          )}
          {pendingCount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500 text-white animate-pulse">
              {pendingCount} Pendiente(s)
            </span>
          )}
        </div>
      </div>

      {success && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-3">
          <CheckCircle2 size={24} />
          <div>
            <h4 className="font-bold">¡Registro Guardado Exitosamente!</h4>
            <p className="text-xs">Los datos han sido guardados localmente y se sincronizarán al detectar internet estable.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Sección 1: Datos de Identificación Geográfica y Familiar */}
        <div>
          <h3 className="text-md font-semibold text-accent-500 mb-3 border-l-2 border-accent-500 pl-2">1. Información de la Familia</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Nombre Representativo</label>
              <input
                type="text"
                placeholder="Ej. Familia Rodríguez Gil"
                value={representationName}
                onChange={e => setRepresentationName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-accent-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Teléfono de Contacto</label>
              <input
                type="tel"
                placeholder="Ej. +58 412 1234567"
                value={contactPhone}
                onChange={e => setContactPhone(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-accent-500"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Sector o Comunidad</label>
              <input
                type="text"
                placeholder="Ej. Sector El Béisbol, Calle principal, Las Tejerías, Edo. Aragua"
                value={communitySector}
                onChange={e => setCommunitySector(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-slate-100 focus:outline-none focus:border-accent-500"
                required
              />
            </div>
          </div>

          {/* Geolocalización */}
          <div className="mt-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                <MapPin size={16} className="text-accent-500" /> Coordenadas de Ubicación
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                {coordinates 
                  ? `Lat: ${coordinates.latitude.toFixed(6)} | Lng: ${coordinates.longitude.toFixed(6)} (Precisión: ±${coordinates.accuracy.toFixed(1)}m)`
                  : 'Sin geolocalización. Presiona obtener para registrar la coordenada GPS exacta.'
                }
              </p>
            </div>
            <button
              type="button"
              onClick={getLocation}
              disabled={geoLoading}
              className="px-4 py-2 bg-accent-500 hover:bg-accent-600 text-white font-semibold text-xs rounded-lg btn-transition shadow-lg shadow-accent-500/20 disabled:opacity-50 flex items-center gap-2 self-stretch sm:self-auto justify-center"
            >
              {geoLoading ? 'Obteniendo GPS...' : 'Obtener Ubicación'}
            </button>
          </div>
          {geoError && (
            <p className="mt-2 text-xs text-danger-500 flex items-center gap-1">
              <AlertTriangle size={14} /> {geoError}
            </p>
          )}
        </div>

        {/* Sección 2: Miembros de la Familia */}
        <div>
          <h3 className="text-md font-semibold text-accent-500 mb-3 border-l-2 border-accent-500 pl-2">2. Miembros de la Familia ({members.length})</h3>
          
          {/* Lista de Miembros Agregados */}
          {members.length > 0 && (
            <div className="overflow-x-auto border border-slate-800 rounded-xl mb-4 bg-slate-900/40">
              <table className="w-full text-sm text-left">
                <thead className="text-xs font-semibold text-slate-400 uppercase bg-slate-900 border-b border-slate-800">
                  <tr>
                    <th className="px-4 py-3">Nombre</th>
                    <th className="px-4 py-3">Cédula</th>
                    <th className="px-4 py-3">Nacimiento</th>
                    <th className="px-4 py-3">Género</th>
                    <th className="px-4 py-3">Vulnerabilidades</th>
                    <th className="px-4 py-3 text-center">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {members.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-900/20">
                      <td className="px-4 py-3 font-medium text-slate-200">{m.firstName} {m.lastName}</td>
                      <td className="px-4 py-3 text-slate-300">{m.documentId}</td>
                      <td className="px-4 py-3 text-slate-300">{m.birthDate}</td>
                      <td className="px-4 py-3 text-slate-300">{m.gender}</td>
                      <td className="px-4 py-3 text-xs">
                        <div className="flex flex-wrap gap-1">
                          {m.isPregnant && <span className="px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20">Embarazada</span>}
                          {m.hasDisability && <span className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20">Discapacidad</span>}
                          {m.hasChronicDisease && <span className="px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">Enf. Crónica</span>}
                          {!m.isPregnant && !m.hasDisability && !m.hasChronicDisease && <span className="text-slate-500">-</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button type="button" onClick={() => handleRemoveMember(m.id)} className="text-danger-500 hover:text-danger-600">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Formulario Interno para Agregar Miembro */}
          <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/50 space-y-4">
            <h4 className="text-sm font-semibold text-slate-300">Añadir Miembro Familiar</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <input
                type="text"
                placeholder="Nombre"
                value={newMember.firstName}
                onChange={e => setNewMember({ ...newMember, firstName: e.target.value })}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none"
              />
              <input
                type="text"
                placeholder="Apellido"
                value={newMember.lastName}
                onChange={e => setNewMember({ ...newMember, lastName: e.target.value })}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none"
              />
              <input
                type="text"
                placeholder="Cédula / ID"
                value={newMember.documentId}
                onChange={e => setNewMember({ ...newMember, documentId: e.target.value })}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none"
              />
              <input
                type="date"
                value={newMember.birthDate}
                onChange={e => setNewMember({ ...newMember, birthDate: e.target.value })}
                className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-sm focus:outline-none text-slate-300"
              />
            </div>

            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400 mr-2">Género:</span>
                <label className="text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="gender"
                    checked={newMember.gender === 'Femenino'}
                    onChange={() => setNewMember({ ...newMember, gender: 'Femenino' })}
                  /> Femenino
                </label>
                <label className="text-xs text-slate-300 flex items-center gap-1 cursor-pointer ml-3">
                  <input
                    type="radio"
                    name="gender"
                    checked={newMember.gender === 'Masculino'}
                    onChange={() => setNewMember({ ...newMember, gender: 'Masculino' })}
                  /> Masculino
                </label>
              </div>

              <div className="flex flex-wrap gap-3">
                <label className="text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMember.isPregnant}
                    onChange={e => setNewMember({ ...newMember, isPregnant: e.target.checked })}
                  /> Embarazo
                </label>
                <label className="text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMember.hasDisability}
                    onChange={e => setNewMember({ ...newMember, hasDisability: e.target.checked })}
                  /> Discapacidad
                </label>
                <label className="text-xs text-slate-300 flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newMember.hasChronicDisease}
                    onChange={e => setNewMember({ ...newMember, hasChronicDisease: e.target.checked })}
                  /> Enfermedad Crónica
                </label>
              </div>

              <button
                type="button"
                onClick={handleAddMember}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-1 ml-auto btn-transition"
              >
                <Plus size={14} /> Añadir Miembro
              </button>
            </div>
          </div>
        </div>

        {/* Sección 3: Necesidades de Ayuda */}
        <div>
          <h3 className="text-md font-semibold text-accent-500 mb-3 border-l-2 border-accent-500 pl-2">3. Requerimientos de Ayuda</h3>
          <p className="text-xs text-slate-400 mb-3">Selecciona las necesidades inmediatas detectadas en la familia.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {STATIC_NEEDS.map((n) => {
              const selected = selectedNeeds.find(sn => sn.needId === n.id);
              return (
                <div
                  key={n.id}
                  onClick={() => handleToggleNeed(n.id)}
                  className={`p-3 rounded-xl border cursor-pointer btn-transition flex flex-col justify-between ${
                    selected 
                      ? 'border-accent-500/50 bg-accent-500/5 shadow-lg shadow-accent-500/5' 
                      : 'border-slate-800 bg-slate-900/20 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <h5 className="text-sm font-semibold text-slate-200">{n.name}</h5>
                    <span className="text-[10px] text-slate-400 font-medium px-1.5 py-0.5 rounded bg-slate-800 mt-1 inline-block">{n.category}</span>
                  </div>

                  {selected && (
                    <div className="mt-3 pt-3 border-t border-slate-800 flex items-center justify-between" onClick={e => e.stopPropagation()}>
                      <span className="text-xs text-slate-400">Urgencia:</span>
                      <select
                        value={selected.urgencyLevel}
                        onChange={e => handleNeedUrgency(n.id, e.target.value)}
                        className="bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded px-1.5 py-0.5"
                      >
                        <option value="bajo">Bajo</option>
                        <option value="medio">Medio</option>
                        <option value="alto">Alto</option>
                        <option value="critico">Crítico</option>
                      </select>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Botón de Envío */}
        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-600 hover:to-accent-700 text-white font-bold text-sm rounded-xl btn-transition shadow-lg shadow-accent-500/20 text-center flex items-center justify-center gap-2 mt-4"
        >
          {isOnline ? 'Enviar y Registrar Familia' : 'Guardar en Base Local (Offline)'}
        </button>
      </form>
    </div>
  );
}
