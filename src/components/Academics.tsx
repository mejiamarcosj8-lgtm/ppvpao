/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Compass, Shield, Clock, Calendar, CheckSquare, 
  GraduationCap, Laptop, BarChart3, Download, X, ArrowRight, Info 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TechnicalFamily {
  id: string;
  name: string;
  shortDesc: string;
  longDesc: string;
  pdfUrl: string;
  focus: string[];
  modalSublabel?: string;
  modalLearnTitle?: string;
  modalModulesTitle?: string;
  modalFooterTitle?: string;
  modalFooterSubtitle?: string;
  modalDownloadLabel?: string;
}

export default function Academics() {
  const [activeTab, setActiveTab] = useState<'academica' | 'tecnica'>('academica');
  const [selectedFamily, setSelectedFamily] = useState<TechnicalFamily | null>(null);
  const [dynamicFamilies, setDynamicFamilies] = useState<TechnicalFamily[]>([]);
  const [calendarUrl, setCalendarUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Fallback defaults in case backend is offline or loading
  const fallbackFamilies: TechnicalFamily[] = [
    {
      id: "informatica",
      name: "Informática",
      shortDesc: "Desarrollo de Software, Sistemas Operativos y Redes.",
      longDesc: "La familia técnica de Informática prepara a los estudiantes en el desarrollo, implantación y mantenimiento de sistemas de información. Se aprende sobre programación (desarrollo de aplicaciones web y móviles), gestión de bases de datos relacionales y no relacionales, diseño, configuración y soporte de redes locales, ciberseguridad avanzada y mantenimiento preventivo y correctivo de hardware.",
      pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      focus: [
        "Desarrollo de Aplicaciones Web y Móviles (React, Node.js, SQL)",
        "Administración de Sistemas Operativos e Infraestructura de Servidores",
        "Diseño, Cableado Estructurado y Configuración de Redes CCNA",
        "Seguridad de la Información y Análisis Forense Digital",
        "Ofimática Avanzada y Emprendimiento Tecnológico",
        "Prácticas Profesionales en Empresas Tecnológicas del País (FCT)"
      ]
    },
    {
      id: "comercio",
      name: "Comercio y Mercadeo",
      shortDesc: "Estrategias Comerciales, Marketing Digital y Logística.",
      longDesc: "La familia de Comercio y Mercadeo se enfoca en dotar al estudiante de herramientas esenciales para el mundo corporativo moderno. Se aprende sobre investigación de mercados, diseño de campañas de marketing digital (redes sociales, SEO, branding), técnicas avanzadas de negociación y ventas, logística de distribución, contabilidad comercial y fiscal, y la elaboración de planes de negocio viables.",
      pdfUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      focus: [
        "Marketing Digital, Estrategia de Redes Sociales y Publicidad",
        "Investigación y Análisis de Tendencias de Mercado",
        "Gestión Logística, Cadena de Suministro y Canales de Distribución",
        "Contabilidad Comercial, Facturación y Gestión de Impuestos",
        "Atención al Cliente, Ventas Consultivas y Oratoria Comercial",
        "Emprendimiento, Gestión de Pymes y Planes de Negocio Reales"
      ]
    }
  ];

  useEffect(() => {
    fetch('/api/landing')
      .then((res) => res.json())
      .then((data) => {
        if (data?.technicalFamilies?.families) {
          setDynamicFamilies(data.technicalFamilies.families);
        } else {
          setDynamicFamilies(fallbackFamilies);
        }
        if (data?.calendarUrl) {
          setCalendarUrl(data.calendarUrl);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching dynamic academic families:", err);
        setDynamicFamilies(fallbackFamilies);
        setLoading(false);
      });
  }, []);

  const familiesList = dynamicFamilies.length > 0 ? dynamicFamilies : fallbackFamilies;

  const content = {
    academica: {
      title: 'Secundaria Académica (1ro a 3ro de Secundaria)',
      subtitle: 'Formación de competencias fundamentales y pensamiento crítico',
      desc: 'Corresponde al ciclo básico formativo obligatorio, donde nos enfocamos en consolidar el razonamiento lógico-matemático, la comprensión lectora avanzada, el método científico experimental y la formación cívica ciudadana. Sentamos las bases académicas idóneas para que el estudiante elija con madurez su posterior especialización técnico-profesional.',
      schedule: 'Lunes a Viernes — 07:00 AM a 03:30 PM',
      focus: [
        'Matemáticas Avanzadas e Introducción al Álgebra',
        'Lengua Española, Redacción y Literatura',
        'Ciencias de la Naturaleza (Física, Química, Biología)',
        'Ciencias Sociales, Ética y Valores Patrios',
        'Introducción a la Informática y Ofimática',
        'Inglés Intermedio por Competencias'
      ]
    },
    tecnica: {
      title: 'Secundaria Técnica y Profesional (4to a 6to de Secundaria)',
      subtitle: 'Inserción laboral competitiva y excelencia de nivel superior',
      desc: 'Ofrecemos títulos técnico-profesionales acreditados por el Ministerio de Educación. El estudiante adquiere competencias tecnológicas y comerciales de vanguardia indispensables en el mercado laboral productivo, facilitando su inserción laboral inmediata o el paso exitoso a carreras universitarias de alta demanda.',
      schedule: 'Lunes a Viernes — 07:00 AM a 03:30 PM',
      focus: [
        'Título de Técnico Bachiller en Informática',
        'Título de Técnico Bachiller en Comercio y Mercadeo',
        'Prácticas Profesionales en Empresas Reales (FCT)',
        'Módulo de Emprendimiento y Proyectos de Negocios',
        'Inglés Técnico Avanzado para Profesionales',
        'Formación en Centros de Trabajo de Alta Tecnología'
      ]
    }
  };

  const current = content[activeTab];

  return (
    <section id="oferta-academica" className="py-28 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 scroll-mt-10 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#102A43] dark:text-neutral-300 font-bold text-xs uppercase tracking-widest bg-neutral-100 dark:bg-neutral-800 px-4 py-2 rounded-full inline-block">
            Oferta Académica
          </span>
          <h2 id="oferta-academica-titulo" className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mt-6 tracking-tight text-[#102A43] dark:text-white leading-tight">
            Niveles Educativos de Alto Estándar
          </h2>
          <div className="w-12 h-1 bg-amber-400 mx-auto mt-6 rounded-full" />
          <p className="mt-6 text-neutral-600 dark:text-neutral-400 text-sm lg:text-base leading-relaxed font-light">
            Nuestros planes de estudio cumplen rigurosamente con el Currículo del Ministerio de Educación de la República Dominicana, robustecidos con cátedras adicionales de tecnología avanzada y especialización comercial de vanguardia.
          </p>
        </div>

        {/* Tab Selection (Capsule Design) */}
        <div className="flex justify-center mb-16">
          <div className="bg-neutral-100 dark:bg-neutral-800 p-1.5 rounded-2xl flex space-x-1 max-w-md w-full shadow-inner border border-neutral-200/30 dark:border-neutral-700/30">
            {(['academica', 'tecnica'] as const).map((tab) => (
              <button
                id={`tab-academic-${tab}`}
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-center font-display text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-300 cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white dark:bg-neutral-900 text-[#102A43] dark:text-amber-400 shadow-md'
                    : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-white'
                }`}
              >
                Secundaria {tab === 'academica' ? 'Académica' : 'Técnica'}
              </button>
            ))}
          </div>
        </div>

        {/* Active Tab Showcase */}
        <motion.div 
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start bg-neutral-50 dark:bg-neutral-950 p-8 md:p-16 rounded-3xl border border-neutral-200/50 dark:border-neutral-800/60 shadow-xl"
        >
          
          {/* Details Column */}
          <div className="lg:col-span-6 space-y-8">
            <div className="space-y-3">
              <span className="text-xs uppercase tracking-widest text-neutral-400 font-bold block">{current.subtitle}</span>
              <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#102A43] dark:text-white tracking-tight leading-tight">{current.title}</h3>
            </div>
            
            <p className="text-sm lg:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed font-light">{current.desc}</p>
            
            <div className="flex items-center space-x-4 text-[#102A43] dark:text-amber-400 bg-white dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800 px-5 py-4 rounded-2xl w-fit shadow-xs">
              <Clock className="h-5 w-5 text-amber-500 shrink-0" />
              <span className="text-xs font-bold tracking-wide">{current.schedule}</span>
            </div>

            <div className="space-y-4 pt-6 border-t border-neutral-200/50 dark:border-neutral-800">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-semibold block">Especialidades del Plan de Estudios</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {current.focus.map((f, idx) => (
                  <div key={idx} className="flex items-center space-x-3 text-xs text-neutral-700 dark:text-neutral-300">
                    <CheckSquare className="h-4.5 w-4.5 text-[#102A43] dark:text-amber-400 shrink-0" />
                    <span className="font-light">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Illustrative Column or Technical Specialty Grid */}
          <div className="lg:col-span-6 w-full">
            {activeTab === 'academica' ? (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-neutral-200 border border-neutral-150 dark:border-neutral-800 shadow-md group"
              >
                <img
                  src="https://images.unsplash.com/photo-1524486361537-8ad15938e1a3?w=600&auto=format&fit=crop&q=80"
                  alt={current.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-[#102A43]/10" />
              </motion.div>
            ) : (
              /* Technical Courses Special Information Grid */
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                  <h4 className="text-xs uppercase tracking-wider text-[#102A43] dark:text-amber-400 font-bold">
                    Familias Técnicas Profesionales
                  </h4>
                  <span className="text-[10px] text-neutral-400 font-medium font-sans">Seleccione para ver detalles</span>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  {familiesList.map((family, idx) => {
                    const isInfo = family.id === 'informatica';
                    return (
                      <motion.div 
                        id={`family-card-${family.id}`}
                        key={family.id}
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                        whileHover={{ y: -4, transition: { duration: 0.2 } }}
                        onClick={() => setSelectedFamily(family)}
                        className="group bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-neutral-150 dark:border-neutral-850 hover:border-[#102A43] dark:hover:border-amber-400 shadow-xs hover:shadow-lg transition-all cursor-pointer text-left relative overflow-hidden"
                      >
                        <div className="absolute top-0 right-0 w-24 h-24 bg-neutral-50 dark:bg-neutral-800 rounded-bl-full -z-0 group-hover:bg-[#102A43]/5 dark:group-hover:bg-amber-400/5 transition-colors" />
                        <div className="relative z-10 flex items-start space-x-4">
                          <div className="bg-[#102A43]/10 text-[#102A43] dark:bg-white/5 dark:text-amber-400 group-hover:bg-[#102A43] group-hover:text-white dark:group-hover:bg-amber-400 dark:group-hover:text-neutral-950 p-3.5 rounded-xl transition-all shrink-0">
                            {isInfo ? <Laptop className="h-6 w-6" /> : <BarChart3 className="h-6 w-6" />}
                          </div>
                          <div className="space-y-1.5 pr-4">
                            <h5 className="font-display font-bold text-sm text-[#102A43] dark:text-white transition-colors">
                              Técnico en {family.name}
                            </h5>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light">
                              {family.shortDesc}
                            </p>
                            <span className="inline-flex items-center text-[10px] font-bold text-[#102A43] dark:text-amber-400 group-hover:translate-x-1 transition-transform pt-2">
                              Ver plan y descargar oferta <ArrowRight className="h-3 w-3 ml-1" />
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Academic Calendar Callout */}
        <div className="mt-16 bg-gradient-to-r from-neutral-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900 rounded-3xl p-8 border border-neutral-200/50 dark:border-neutral-800/80 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center space-x-5">
            <div className="bg-[#102A43]/10 dark:bg-white/5 p-4 rounded-2xl text-[#102A43] dark:text-amber-400">
              <Calendar className="h-6 w-6" />
            </div>
            <div className="text-left">
              <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold block font-sans">Calendario Escolar Oficial</span>
              <span className="text-sm font-bold text-neutral-800 dark:text-neutral-200 block mt-1">Consulte fechas de evaluaciones, feriados y ceremonias.</span>
            </div>
          </div>
          <button 
            id="download-calendar-btn"
            onClick={() => window.open(calendarUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", "_blank")}
            className="bg-[#102A43] hover:bg-[#183d61] dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white px-6 py-3.5 rounded-xl text-xs font-bold tracking-widest uppercase transition-colors shadow-md shrink-0 flex items-center space-x-2 cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#FFFFFF]" />
            <span>Descargar Calendario (PDF)</span>
          </button>
        </div>

      </div>

      {/* Dynamic Detail Modal for Technical Families */}
      <AnimatePresence>
        {selectedFamily && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedFamily(null)}
              className="absolute inset-0 bg-neutral-950/75 backdrop-blur-sm"
            />
            
            {/* Modal Body */}
            <motion.div 
              id="technical-family-modal"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-3xl border border-neutral-200 shadow-2xl max-w-2xl w-full overflow-hidden relative z-10 flex flex-col max-h-[90vh]"
            >
              {/* Close Button */}
              <button 
                id="close-family-modal"
                onClick={() => setSelectedFamily(null)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-700 bg-neutral-50 hover:bg-neutral-100 p-2 rounded-full transition-all"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Modal Header */}
              <div className="p-6 md:p-8 bg-[#102A43] text-white flex items-center space-x-4">
                <div className="bg-white/10 p-3.5 rounded-2xl text-white">
                  {selectedFamily.id === 'informatica' ? <Laptop className="h-8 w-8" /> : <BarChart3 className="h-8 w-8" />}
                </div>
                <div className="text-left">
                  <span className="text-[10px] font-bold text-white/60 uppercase tracking-widest block font-sans">{selectedFamily.modalSublabel || 'Salida Optativa Profesional'}</span>
                  <h4 className="font-display text-xl md:text-2xl font-bold text-white tracking-tight">Técnico en {selectedFamily.name}</h4>
                </div>
              </div>

              {/* Modal Content - Scrollable */}
              <div className="p-6 md:p-8 space-y-6 overflow-y-auto text-left">
                <div className="space-y-2">
                  <h5 className="text-xs uppercase tracking-wider text-neutral-400 font-bold flex items-center space-x-1.5">
                    <Info className="h-4 w-4 text-[#102A43]" />
                    <span>{selectedFamily.modalLearnTitle || '¿Qué se aprende en esta especialidad?'}</span>
                  </h5>
                  <p className="text-sm text-neutral-600 leading-relaxed font-light">
                    {selectedFamily.longDesc}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-neutral-150">
                  <h5 className="text-xs uppercase tracking-wider text-neutral-400 font-bold">{selectedFamily.modalModulesTitle || 'Módulos y Enfoques Clave'}</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedFamily.focus && selectedFamily.focus.map((item, idx) => (
                      <div key={idx} className="flex items-start space-x-2 text-xs text-neutral-700">
                        <CheckSquare className="h-4 w-4 text-[#102A43] shrink-0 mt-0.5" />
                        <span className="font-light">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 md:p-8 bg-neutral-50 border-t border-neutral-150 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-center sm:text-left">
                  <span className="text-[10px] text-neutral-400 font-bold block font-sans uppercase">{selectedFamily.modalFooterTitle || 'Oferta Técnica Completa'}</span>
                  <span className="text-xs text-neutral-600 font-light">{selectedFamily.modalFooterSubtitle || 'Contiene pensum, requisitos específicos e inserción laboral.'}</span>
                </div>
                <a 
                  id="download-oferta-btn"
                  href={selectedFamily.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto bg-[#102A43] hover:bg-[#243B53] text-white font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 shrink-0"
                >
                  <Download className="h-4.5 w-4.5 text-[#FFFFFF]" />
                  <span>{selectedFamily.modalDownloadLabel || 'Descargar Oferta Técnica'}</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
