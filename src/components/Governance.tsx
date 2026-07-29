/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';

interface OrganItem {
  id: string;
  title: string;
  desc: string;
  funcs: string[];
  integrantes: string;
}

interface GovernanceData {
  title: string;
  subtitle: string;
  organs: OrganItem[];
}

export default function Governance() {
  const [activeTab, setActiveTab] = useState<number>(0);
  const [data, setData] = useState<GovernanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/landing')
      .then((res) => res.json())
      .then((landing) => {
        if (landing && landing.governance) {
          setData(landing.governance);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading governance data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center text-neutral-500 text-xs font-mono">
        Cargando órganos institucionales...
      </div>
    );
  }

  const info = data || {
    title: "Órganos Institucionales",
    subtitle: "Democracia, Participación y Co-Gestión",
    organs: [
      {
        id: "org-1",
        title: 'Consejo Estudiantil',
        desc: 'Máximo órgano de representación de los estudiantes. Vela por la sana convivencia, la defensa de los derechos estudiantiles y la organización de actividades culturales y cívicas.',
        funcs: ['Canalizar inquietudes estudiantiles ante la dirección.', 'Organizar torneos deportivos e iniciativas solidarias.', 'Colaborar en las comisiones de disciplina y mediación de conflictos.'],
        integrantes: 'Presidente: Juan Pablo Duarte Hijo; Vicepresidenta: Camila Almonte; Secretaria: Sofía Bello.'
      },
      {
        id: "org-2",
        title: 'Consejo de Padres, Madres y Tutores (APMAE)',
        desc: 'Asociación que promueve la integración activa y coordinada de los representantes legales en las directrices de mejora pedagógica y comunitaria del liceo.',
        funcs: ['Apoyar planes de desarrollo y mantenimiento de infraestructura.', 'Garantizar canales de comunicación fluidos entre el hogar y el centro.', 'Organizar charlas formativas para padres (Escuela para Padres).'],
        integrantes: 'Presidente: Sr. Marcos Duarte; Tesorera: Sra. Sofía Almonte; Vocal: Sra. Clara Martínez.'
      },
      {
        id: "org-3",
        title: 'Gobierno Escolar',
        desc: 'Instancia representativa democrática que fomenta los liderazgos, simulando los procesos cívicos de la República Dominicana para inculcar civismo y respeto al orden constitucional.',
        funcs: ['Celebrar elecciones escolares anuales con supervisión de la Junta Central Electoral.', 'Presentar planes anuales de mejora de convivencia.', 'Gestionar el presupuesto de proyectos estudiantiles.'],
        integrantes: 'Gobernador Escolar: Estudiante Juan Pablo Duarte Hijo; Vicegobernadora: Camila Almonte.'
      }
    ]
  };

  // Safe fallback if activeTab is out of bounds
  const currentTab = activeTab >= info.organs.length ? 0 : activeTab;
  const currentOrgan = info.organs[currentTab] || info.organs[0];

  return (
    <section id="organos" className="py-28 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 scroll-mt-10 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[#102A43] dark:text-neutral-300 font-bold text-xs uppercase tracking-widest bg-neutral-100 dark:bg-neutral-800 px-4 py-2 rounded-full inline-block">
            {info.title}
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mt-6 tracking-tight text-neutral-950 dark:text-white leading-tight">
            {info.subtitle}
          </h2>
          <div className="w-12 h-1 bg-amber-400 mx-auto mt-6 rounded-full" />
        </div>

        {/* Tab Selection */}
        {info.organs.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4 space-y-3">
              {info.organs.map((org, idx) => (
                <button
                  key={org.id}
                  onClick={() => setActiveTab(idx)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all duration-300 flex items-center space-x-4 cursor-pointer ${
                    currentTab === idx
                      ? 'bg-[#102A43] text-white border-[#102A43] shadow-lg dark:bg-neutral-800 dark:border-neutral-700'
                      : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-250 dark:border-neutral-850 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  <Users className={`h-5 w-5 shrink-0 ${currentTab === idx ? 'text-amber-400' : 'text-neutral-400 dark:text-neutral-500'}`} />
                  <span className="font-display font-bold text-xs uppercase tracking-wider">{org.title}</span>
                </button>
              ))}
            </div>

            {/* Details Card */}
            {currentOrgan && (
              <div className="lg:col-span-8 bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800/80 p-8 rounded-3xl shadow-lg space-y-6 animate-fade-in text-left">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">Estructura de Co-Gestión</span>
                  <h3 className="font-display text-2xl lg:text-3xl font-extrabold text-[#102A43] dark:text-white leading-tight">{currentOrgan.title}</h3>
                </div>
                
                <p className="text-sm lg:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed font-light">
                  {currentOrgan.desc}
                </p>

                {currentOrgan.funcs && currentOrgan.funcs.length > 0 && (
                  <div className="space-y-4 pt-4 border-t border-neutral-200/30 dark:border-neutral-800">
                    <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block">Funciones y Competencias</span>
                    <div className="grid grid-cols-1 gap-3">
                      {currentOrgan.funcs.map((func, idx) => (
                        <div key={idx} className="flex items-start space-x-3 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 font-light">
                          <span className="text-amber-400 font-bold shrink-0">•</span>
                          <span>{func}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-neutral-250 dark:border-neutral-800">
                  <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block mb-3">Composición Actual</span>
                  <div className="bg-white dark:bg-neutral-900 border border-neutral-200/55 dark:border-neutral-800 p-5 rounded-2xl text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 font-light italic leading-relaxed">
                    {currentOrgan.integrantes}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </section>
  );
}
