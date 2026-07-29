/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ClipboardList, FileText, Download, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { ScrollReveal, ScrollRevealGroup } from './ScrollReveal';

interface FaqItem {
  q: string;
  a: string;
}

interface StepItem {
  num: string;
  title: string;
  desc: string;
}

interface AttachmentItem {
  id: string;
  title: string;
  url: string;
  date: string;
  type: string;
}

interface AdmissionsData {
  title: string;
  subtitle: string;
  steps?: StepItem[];
  requirements: string[];
  faqs: FaqItem[];
  attachments?: AttachmentItem[];
}

export default function Admissions() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [data, setData] = useState<AdmissionsData | null>(null);
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/landing')
      .then((res) => res.json())
      .then((landing) => {
        if (landing) {
          setData(landing.admissions);
          if (landing.attachments) {
            setAttachments(landing.attachments);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading admissions dynamic data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-center text-neutral-500 text-xs font-mono">
        Cargando sección de admisiones...
      </div>
    );
  }

  const info = data || {
    isOpen: true,
    schoolYear: "2026-2027",
    title: "Únete a Nuestra Familia Educativa",
    subtitle: "Descubra las pautas necesarias para iniciar el proceso de inscripción y asegurar el porvenir académico de su hijo.",
    requirements: [
      'Acta de Nacimiento original y certificada.',
      'Récord de calificaciones del último año escolar (firmado y sellado).',
      'Carta de conducta del centro educativo de procedencia.',
      'Certificado médico oficial actualizado (con firma y exequátur).',
      'Dos (2) fotos tamaño 2x2 del estudiante.',
      'Copia de la cédula de identidad de ambos padres o tutores legales.'
    ],
    faqs: [
      { q: '¿Cuándo inicia el proceso de admisiones para el nuevo ciclo?', a: 'El proceso inicia formalmente en marzo de cada año y cierra al agotarse el cupo disponible de las respectivas aulas para garantizar un límite óptimo por salón.' },
      { q: '¿Tienen facilidades de pago para familias con múltiples hijos?', a: 'Sí, contamos con un plan especial de descuentos corporativos y familiares: 10% de descuento en la matrícula del segundo hijo y un 15% a partir del tercer hijo inscrito.' },
      { q: '¿Cuál es el costo de la evaluación de admisión?', a: 'La prueba diagnóstica y psicopedagógica tiene un costo único no reembolsable de RD$1,500, el cual se liquida el día de la cita evaluativa.' },
      { q: '¿Ofrecen becas por excelencia académica o deportiva?', a: 'Sí, anualmente el Consejo de Directores otorga becas parciales y completas a estudiantes sobresalientes que califiquen en nuestras convocatorias de honores.' }
    ]
  };

  const isAdmissionsOpen = info.isOpen !== false;
  const schoolYearLabel = info.schoolYear || "2026-2027";

  const steps = info.steps || [
    { num: '01', title: 'Solicitud en Línea', desc: 'Consulte las pautas, descargue la ficha de requisitos y prepare la documentación.' },
    { num: '02', title: 'Evaluación Diagnóstica', desc: 'El estudiante tomará un examen de aptitud académica en áreas de matemáticas, lengua española e inglés.' },
    { num: '03', title: 'Entrevista de Orientación', desc: 'Se coordinará una reunión con el departamento de orientación psicopedagógica junto a los tutores.' },
    { num: '04', title: 'Inscripción Formal', desc: 'Entrega de documentación física requerida, firma de convenios y pago de matrícula correspondiente.' }
  ];

  return (
    <section id="admisiones" className="py-28 bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 scroll-mt-10 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {isAdmissionsOpen ? (
          <>
            {/* Header */}
            <div className="text-center max-w-3xl mx-auto mb-20">
              <span className="text-[#102A43] dark:text-neutral-300 font-bold text-xs uppercase tracking-widest bg-neutral-150 dark:bg-neutral-800 px-4 py-2 rounded-full inline-block">
                Admisiones {schoolYearLabel} (Abiertas)
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mt-6 tracking-tight text-neutral-950 dark:text-white leading-tight">
                {info.title}
              </h2>
              <div className="w-12 h-1 bg-amber-400 mx-auto mt-6 rounded-full" />
              <p className="mt-6 text-neutral-600 dark:text-neutral-400 text-sm lg:text-base leading-relaxed font-light">
                {info.subtitle}
              </p>
            </div>

            {/* 4-Step Process */}
            <ScrollRevealGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24">
              {steps.map((st, idx) => (
                <ScrollReveal key={idx} variant="blur-reveal" className="h-full">
                  <div className="bg-white dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 p-8 rounded-3xl relative shadow-sm hover:shadow-md transition-all text-left h-full">
                    <span className="font-display text-4xl font-extrabold text-amber-500/15 absolute top-4 right-4">{st.num}</span>
                    <h4 className="font-display font-bold text-lg text-neutral-900 dark:text-amber-400 mt-4">{st.title}</h4>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-3 leading-relaxed font-light">{st.desc}</p>
                  </div>
                </ScrollReveal>
              ))}
            </ScrollRevealGroup>

            {/* Requisites & Download documents */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-24 items-start text-left">
              
              {/* Requisites */}
              <ScrollReveal variant="fade-in-left" duration={800} className="lg:col-span-6">
                <div className="bg-white dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 p-8 rounded-3xl shadow-sm space-y-6">
                  <div className="flex items-center space-x-3 text-[#102A43] dark:text-amber-400">
                    <FileText className="h-6 w-6 text-amber-500" />
                    <h3 className="font-display text-xl font-bold text-neutral-900 dark:text-white">Documentos y Requisitos</h3>
                  </div>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light">
                    Para formalizar el expediente de admisión, es requisito indispensable consignar la siguiente lista de documentos en nuestras oficinas administrativas:
                  </p>
                  
                  <div className="space-y-3">
                    {info.requirements.map((req, idx) => (
                      <div key={idx} className="flex items-start space-x-3 text-xs text-neutral-700 dark:text-neutral-300">
                        <CheckCircle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                        <span className="font-medium">{req}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>

              {/* Dynamic Attached Documents block */}
              <ScrollReveal variant="fade-in-right" duration={800} className="lg:col-span-6">
                <div className="bg-[#102A43] dark:bg-neutral-950 text-white dark:text-neutral-100 p-8 rounded-3xl shadow-xl relative overflow-hidden border border-neutral-200/5 dark:border-neutral-800">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.1),transparent)] pointer-events-none" />
                  
                  <div className="relative z-10 space-y-6">
                    <div>
                      <span className="text-amber-400 font-bold text-xs uppercase tracking-widest block">Expediente Escolar</span>
                      <h3 className="font-display text-2xl font-bold tracking-tight mt-1 text-white">Archivos y Documentos Adjuntos</h3>
                      <p className="text-xs text-neutral-300 dark:text-neutral-400 mt-2 font-light">
                        Descargue los archivos oficiales adjuntados por el equipo administrativo y de gestión del centro.
                      </p>
                    </div>

                    {attachments.length > 0 ? (
                      <div className="space-y-3">
                        {attachments.map((file) => (
                          <div 
                            key={file.id} 
                            className="flex items-center justify-between p-4 rounded-xl bg-white/10 dark:bg-neutral-900/60 border border-white/5 dark:border-neutral-850 hover:bg-white/15 transition-all"
                          >
                            <div className="flex items-center space-x-3 min-w-0">
                              <div className="p-2 bg-white/10 rounded-lg text-amber-400">
                                <FileText className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <span className="text-xs font-bold block text-white truncate">{file.title}</span>
                                <span className="text-[10px] text-neutral-300 dark:text-neutral-400 block mt-0.5">{file.type} • {file.date}</span>
                              </div>
                            </div>
                            
                            <a 
                              href={file.url} 
                              target="_blank" 
                              rel="noreferrer"
                              className="flex items-center space-x-1.5 bg-amber-400 hover:bg-amber-500 text-[#102A43] px-3.5 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors shrink-0"
                            >
                              <Download className="h-3 w-3 text-[#102A43]" />
                              <span>PDF</span>
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-6 text-center border border-dashed border-white/20 dark:border-neutral-800 rounded-xl">
                        <span className="text-xs text-neutral-300 dark:text-neutral-400 font-light">No hay documentos adicionales adjuntos en este momento.</span>
                      </div>
                    )}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </>
        ) : (
          <div className="text-center max-w-3xl mx-auto mb-16 animate-fade-in">
            {/* Admissions are closed message view */}
            <span className="text-red-600 dark:text-red-400 font-bold text-xs uppercase tracking-widest bg-red-100 dark:bg-red-950/40 px-4 py-2 rounded-full inline-block mb-6">
              Admisiones Cerradas / Admissions Closed
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-950 dark:text-white leading-tight">
              Proceso de Admisiones No Disponible
            </h2>
            <div className="w-12 h-1 bg-red-500 mx-auto mt-6 rounded-full" />
            <p className="mt-8 text-neutral-600 dark:text-neutral-400 text-sm lg:text-base leading-relaxed font-light">
              Las admisiones están actualmente cerradas para el período escolar. No se muestran convocatorias ni requisitos activos en este momento.
            </p>

            <div className="mt-12 bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-8 max-w-xl mx-auto text-center space-y-4 shadow-sm">
              <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-full inline-block">
                <ClipboardList className="h-8 w-8" />
              </div>
              <h4 className="font-display font-bold text-neutral-850 dark:text-neutral-200 text-base">Inscripciones No Disponibles</h4>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light">
                Agradecemos su interés en formar parte del Politécnico Prof. Víctor Pascual Agüero. El proceso de admisión para este ciclo escolar se encuentra cerrado debido a que se han completado los cupos límite por aula. Puede contactar directamente a la Secretaría Académica para mayor información o futuras listas de espera.
              </p>
            </div>
          </div>
        )}

        {/* Accordion FAQ */}
        <div className="max-w-4xl mx-auto mt-12">
          <div className="text-center mb-10">
            <h3 className="font-display text-2xl font-bold text-[#102A43] dark:text-amber-400">Preguntas Frecuentes</h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1 font-light">Respuestas rápidas a las consultas recurrentes de nuestra comunidad.</p>
          </div>

          <div className="space-y-4">
            {info.faqs.map((f, idx) => (
              <div key={idx} className="bg-white dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs text-left">
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left focus:outline-none hover:bg-neutral-50 dark:hover:bg-neutral-900/40 transition-colors"
                >
                  <span className="font-display font-semibold text-neutral-800 dark:text-neutral-200 text-sm">{f.q}</span>
                  {activeFaq === idx ? <ChevronUp className="h-4 w-4 text-[#102A43] dark:text-amber-400" /> : <ChevronDown className="h-4 w-4 text-neutral-450" />}
                </button>
                {activeFaq === idx && (
                  <div className="px-6 pb-5 pt-1 text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light border-t border-neutral-150 dark:border-neutral-800 animate-fade-in">
                    {f.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}
