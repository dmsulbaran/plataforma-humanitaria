import React, { useState } from 'react';
import { FamilyRegistrationForm } from './components/FamilyRegistrationForm';
import { FamilyDashboard } from './components/FamilyDashboard';
import { LayoutDashboard, FileText, Heart, Activity, Settings, User } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('register');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Barra de Navegación Premium */}
      <header className="sticky top-0 z-50 glassmorphism border-b border-slate-900 px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-accent-500 to-accent-600 rounded-xl text-white shadow-md shadow-accent-500/20">
              <Heart size={20} className="fill-current" />
            </div>
            <div>
              <h1 className="text-md sm:text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5 leading-none">
                Logística Humanitaria <span className="text-xs px-2 py-0.5 bg-accent-500/20 text-accent-400 rounded-full font-semibold border border-accent-500/10">Venezuela</span>
              </h1>
              <span className="text-[10px] text-slate-400">Plataforma de Priorización en Campo</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-900 transition">
              <Settings size={18} />
            </button>
            <div className="h-6 w-[1px] bg-slate-900"></div>
            <div className="flex items-center gap-2 pl-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-200 text-xs font-bold">
                V
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-200">Voluntario Campo</p>
                <p className="text-[9px] text-slate-400">Caracas, Venezuela</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Cuerpo Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Banner de Bienvenida y Métricas rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 p-6 rounded-2xl bg-gradient-to-r from-primary-900 to-slate-950 border border-slate-900 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-xl font-bold text-slate-100 sm:text-2xl">Misión Activa: Terremoto 24 de junio 2026</h2>
              <p className="text-sm text-slate-400 mt-1 max-w-xl">
                Registra a las familias damnificadas. La plataforma utiliza algoritmos de priorización para ordenar la entrega de suministros médicos, agua y alimentos de forma óptima.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setActiveTab('register')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 btn-transition ${activeTab === 'register'
                  ? 'bg-accent-500 hover:bg-accent-600 text-white shadow-lg shadow-accent-500/20'
                  : 'bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800'
                  }`}
              >
                <FileText size={14} /> Registrar Familia
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 btn-transition ${activeTab === 'dashboard'
                  ? 'bg-accent-500 hover:bg-accent-600 text-white shadow-lg shadow-accent-500/20'
                  : 'bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800'
                  }`}
              >
                <LayoutDashboard size={14} /> Dashboard Prioritario
              </button>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/30 border border-slate-900 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Actividad de Campo</span>
              <Activity className="text-accent-500 animate-pulse" size={16} />
            </div>
            <div className="my-4">
              <h3 className="text-3xl font-extrabold text-white">100%</h3>
              <p className="text-xs text-slate-400 mt-1">Disponibilidad del Sistema (PWA Offline listo)</p>
            </div>
            <div className="w-full bg-slate-900 rounded-full h-1.5">
              <div className="bg-accent-500 h-1.5 rounded-full" style={{ width: '100%' }}></div>
            </div>
          </div>
        </div>

        {/* Renderizado Dinámico de Vistas */}
        <section className="mt-6">
          {activeTab === 'register' ? (
            <FamilyRegistrationForm />
          ) : (
            <FamilyDashboard />
          )}
        </section>
      </main>

      {/* Pie de Página */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 mt-12 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p>© 2026 Plataforma de Logística Humanitaria. Open Source (MIT).</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-400">Guía de Campo</a>
            <a href="#" className="hover:text-slate-400">Seguridad de Datos</a>
            <a href="#" className="hover:text-slate-400">Soporte Técnico</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
