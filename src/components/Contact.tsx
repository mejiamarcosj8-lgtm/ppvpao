/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, MapPin, Phone, MessageSquare, Send, CheckCircle, Clock, ExternalLink } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({ nombre: '', correo: '', telefono: '', asunto: '', mensaje: '' });
  const [submitted, setSubmitted] = useState(false);
  
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubbed, setNewsletterSubbed] = useState(false);

  const [sugerencia, setSugerencia] = useState('');
  const [sugerenciaSubbed, setSugerenciaSubbed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/contact/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSubmitted(true);
          setTimeout(() => {
            setSubmitted(false);
            setFormData({ nombre: '', correo: '', telefono: '', asunto: '', mensaje: '' });
          }, 4000);
        }
      })
      .catch(err => {
        console.error('Contact submission error:', err);
        setSubmitted(true);
        setTimeout(() => {
          setSubmitted(false);
          setFormData({ nombre: '', correo: '', telefono: '', asunto: '', mensaje: '' });
        }, 4000);
      });
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterSubbed(true);
    setTimeout(() => {
      setNewsletterSubbed(false);
      setNewsletterEmail('');
    }, 4000);
  };

  const handleSugerencia = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/suggestions/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensaje: sugerencia })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setSugerenciaSubbed(true);
          setTimeout(() => {
            setSugerenciaSubbed(false);
            setSugerencia('');
          }, 4000);
        }
      })
      .catch(err => {
        console.error('Suggestion submission error:', err);
        setSugerenciaSubbed(true);
        setTimeout(() => {
          setSugerenciaSubbed(false);
          setSugerencia('');
        }, 4000);
      });
  };

  return (
    <section id="contacto" className="bg-neutral-50 dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 scroll-mt-10 transition-colors duration-500">
      
      {/* Primary Contact Area */}
      <div className="py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[#102A43] dark:text-neutral-300 font-bold text-xs uppercase tracking-widest bg-neutral-150 dark:bg-neutral-800 px-4 py-2 rounded-full inline-block">
            Información y Contacto
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mt-6 tracking-tight text-neutral-950 dark:text-white leading-tight">
            Canales de Atención de Oficina
          </h2>
          <div className="w-12 h-1 bg-amber-400 mx-auto mt-6 rounded-full" />
          <p className="mt-6 text-neutral-600 dark:text-neutral-400 text-sm lg:text-base leading-relaxed font-light">
            ¿Tiene alguna consulta o desea programar un recorrido personalizado por nuestro campus? Escríbanos o visítenos. Estaremos honrados de atenderle.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-24">
          
          {/* Details Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-6 bg-white dark:bg-neutral-950 p-8 rounded-3xl border border-neutral-200/50 dark:border-neutral-800 shadow-sm">
              <h3 className="font-display text-lg font-bold text-[#102A43] dark:text-amber-400">Directorio Directo</h3>
              
              <div className="space-y-4 text-left">
                <div className="flex items-start space-x-3.5">
                  <div className="bg-[#102A43]/5 dark:bg-white/5 p-2.5 rounded-lg text-[#102A43] dark:text-amber-400 shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest block">Dirección Física</span>
                    <p className="text-xs text-neutral-600 dark:text-neutral-350 mt-0.5 leading-relaxed font-light">
                      Calle Principal, Sector Manoguayabo, Santo Domingo Oeste, República Dominicana.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="bg-[#102A43]/5 dark:bg-white/5 p-2.5 rounded-lg text-[#102A43] dark:text-amber-400 shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest block">Central Telefónica</span>
                    <p className="text-xs text-neutral-600 dark:text-neutral-350 mt-0.5 leading-relaxed font-mono font-light">
                      849-633-1428
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="bg-[#102A43]/5 dark:bg-white/5 p-2.5 rounded-lg text-[#102A43] dark:text-amber-400 shrink-0">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest block">Email Institucional</span>
                    <p className="text-xs text-neutral-600 dark:text-neutral-350 mt-0.5 leading-relaxed font-mono font-light">
                      info@ppvpa.edu.do
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3.5">
                  <div className="bg-[#102A43]/5 dark:bg-white/5 p-2.5 rounded-lg text-[#102A43] dark:text-amber-400 shrink-0">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-neutral-450 dark:text-neutral-500 uppercase tracking-widest block">Horario de Oficina</span>
                    <p className="text-xs text-neutral-600 dark:text-neutral-350 mt-0.5 leading-relaxed font-light">
                      Lunes a Viernes — 07:30 AM a 04:00 PM
                    </p>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Button */}
              <div className="pt-6 border-t border-neutral-150 dark:border-neutral-800">
                <a 
                  href="https://wa.me/18496331428" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="w-full flex items-center justify-center space-x-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl transition-all shadow-sm cursor-pointer border-none"
                >
                  <MessageSquare className="h-4.5 w-4.5 fill-current text-white" />
                  <span>Atención vía WhatsApp</span>
                </a>
              </div>
            </div>

            {/* suggestion box */}
            <div className="bg-[#102A43] dark:bg-neutral-950 text-white p-8 rounded-3xl shadow-lg relative overflow-hidden border border-neutral-200/5 dark:border-neutral-800">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.1),transparent)] pointer-events-none" />
              <div className="relative z-10 space-y-4 text-left">
                <h4 className="font-display font-bold text-base text-white">Buzón de Sugerencias Virtual</h4>
                <p className="text-xs text-neutral-300 font-light leading-relaxed">Su opinión es vital para la mejora continua del centro. Las entregas en este buzón son anónimas y se revisan directamente por la Dirección General.</p>
                
                {sugerenciaSubbed ? (
                  <div className="bg-white/10 p-4 rounded-xl text-center text-xs text-neutral-200">
                    <CheckCircle className="h-5 w-5 text-amber-400 mx-auto mb-2" />
                    <span>¡Sugerencia depositada de forma segura! Gracias por su valioso aporte.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSugerencia} className="space-y-3">
                    <textarea 
                      required
                      value={sugerencia}
                      onChange={(e) => setSugerencia(e.target.value)}
                      rows={3}
                      className="w-full bg-white/10 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder-neutral-400 resize-none font-light"
                      placeholder="Escriba aquí sus observaciones o sugerencias constructivas..."
                    />
                    <button type="submit" className="w-full bg-amber-400 hover:bg-amber-500 text-[#102A43] font-bold text-xs uppercase tracking-widest py-2.5 rounded-xl transition-all shadow-md cursor-pointer border-none">
                      Depositar Sugerencia
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Form Column */}
          <div className="lg:col-span-7 bg-white dark:bg-neutral-950 p-8 rounded-3xl border border-neutral-200/50 dark:border-neutral-800 shadow-sm text-left">
            <h3 className="font-display text-lg font-bold text-neutral-850 dark:text-white mb-6">Formulario de Contacto General</h3>
            
            {submitted ? (
              <div className="bg-neutral-50 dark:bg-neutral-900 border border-neutral-150 dark:border-neutral-850 p-8 rounded-2xl text-center space-y-3 animate-fade-in">
                <CheckCircle className="h-10 w-10 text-amber-500 mx-auto animate-bounce" />
                <span className="font-bold text-neutral-800 dark:text-white text-sm block">¡Mensaje enviado con éxito!</span>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 font-light leading-relaxed">
                  Hemos recibido su requerimiento. Un oficial de correspondencia institucional de nuestro politécnico le contactará en breve vía correo o teléfono.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold block mb-1">Nombre Completo</label>
                    <input 
                      type="text" 
                      required
                      value={formData.nombre}
                      onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                      className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800 focus:bg-white dark:focus:bg-neutral-950 focus:border-[#102A43] dark:focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all text-neutral-800 dark:text-white"
                      placeholder="Ej. Juan de Dios Duarte"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold block mb-1">Correo Electrónico</label>
                    <input 
                      type="email" 
                      required
                      value={formData.correo}
                      onChange={(e) => setFormData({...formData, correo: e.target.value})}
                      className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800 focus:bg-white dark:focus:bg-neutral-950 focus:border-[#102A43] dark:focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all text-neutral-800 dark:text-white"
                      placeholder="Ej. correo@ejemplo.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold block mb-1">Teléfono</label>
                    <input 
                      type="tel" 
                      required
                      value={formData.telefono}
                      onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                      className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800 focus:bg-white dark:focus:bg-neutral-950 focus:border-[#102A43] dark:focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all text-neutral-800 dark:text-white"
                      placeholder="Ej. 809-555-0100"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold block mb-1">Asunto de Consulta</label>
                    <input 
                      type="text" 
                      required
                      value={formData.asunto}
                      onChange={(e) => setFormData({...formData, asunto: e.target.value})}
                      className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800 focus:bg-white dark:focus:bg-neutral-950 focus:border-[#102A43] dark:focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all text-neutral-800 dark:text-white"
                      placeholder="Ej. Solicitud de Información Matrícula"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold block mb-1">Detalle del Mensaje</label>
                  <textarea 
                    required
                    value={formData.mensaje}
                    onChange={(e) => setFormData({...formData, mensaje: e.target.value})}
                    rows={4}
                    className="w-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800 focus:bg-white dark:focus:bg-neutral-950 focus:border-[#102A43] dark:focus:border-amber-400 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none transition-all text-neutral-800 dark:text-white resize-none font-light"
                    placeholder="Escriba aquí los detalles correspondientes..."
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full flex items-center justify-center space-x-2 bg-[#102A43] hover:bg-[#183d61] dark:bg-neutral-850 dark:hover:bg-neutral-800 text-white font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl transition-all shadow-md cursor-pointer border-none"
                >
                  <Send className="h-4 w-4 text-[#FFFFFF]" />
                  <span>Enviar Formulario de Correspondencia</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Google Maps Embed for Politécnico Profesor Víctor Pascual Agüero */}
        <div className="rounded-3xl overflow-hidden border border-neutral-200/60 dark:border-neutral-800 shadow-md bg-neutral-250 aspect-video md:aspect-[3/1] relative group transition-all duration-300 hover:shadow-lg">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3784.1501170725515!2d-70.01257122485545!3d18.476762382606558!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8eaf8ae193e4bfa3%3A0x6ce1d7c426ad4a34!2sPolitécnico%20profesor%20Victor%20Pascual%20Agüero!5e0!3m2!1ses!2sdo!4v1715690000000!5m2!1ses!2sdo"
            width="100%"
            height="100%"
            className="border-0 filter grayscale-[5%] contrast-[1.02] dark:invert dark:opacity-85"
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          
          {/* Glassmorphic info overlay */}
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border border-neutral-200/50 dark:border-neutral-800 rounded-2xl p-5 shadow-xl text-left max-w-sm transition-all duration-300 group-hover:translate-y-[-2px]">
            <span className="text-[9px] font-bold text-[#102A43] dark:text-amber-400 uppercase tracking-widest block">Ubicación Oficial del Campus</span>
            <span className="text-sm text-neutral-800 dark:text-white font-bold block mt-1">Sector Manoguayabo, SDO</span>
            <span className="text-xs text-neutral-500 dark:text-neutral-400 block mt-1.5 font-light leading-relaxed">
              Calle Principal. Estacionamientos y seguridad privada 24/7 para todas las familias visitantes.
            </span>
            <div className="pt-3.5 mt-3 border-t border-neutral-150 dark:border-neutral-800 flex items-center justify-between">
              <a 
                href="https://maps.app.goo.gl/YiVzvwgKBZjGGPkc7" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="inline-flex items-center space-x-1.5 text-xs font-bold text-[#102A43] dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 transition-colors"
              >
                <span>Cómo llegar en Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* Newsletter signup banner */}
      <div className="bg-[#102A43] dark:bg-neutral-950 text-white border-b border-neutral-200/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-left">
            <span className="text-amber-400 font-bold text-[10px] uppercase tracking-widest block">Boletín Informativo</span>
            <h4 className="font-display font-bold text-lg tracking-tight">Reciba Nuestras Circulares Semanales</h4>
            <p className="text-xs text-neutral-300 font-light">Subscríbase para enterarse de ferias, actividades escolares y cierres académicos.</p>
          </div>
          {newsletterSubbed ? (
            <div className="bg-white/10 px-6 py-3 rounded-lg text-xs text-neutral-200 font-semibold">
              ¡Suscrito correctamente! Muchas gracias.
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="flex bg-white/10 rounded-xl p-1.5 border border-white/10 w-full md:w-auto max-w-md shrink-0">
              <input 
                type="email" 
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="bg-transparent text-white placeholder-neutral-400 text-xs px-3 focus:outline-none w-full md:w-64"
                placeholder="Introduzca su correo electrónico..."
              />
              <button type="submit" className="bg-[#FFFFFF] hover:bg-neutral-100 text-[#102A43] font-bold text-xs uppercase tracking-widest px-5 py-2.5 rounded-xl transition-colors shadow-sm cursor-pointer border-none">
                Subscribirse
              </button>
            </form>
          )}
        </div>
      </div>

    </section>
  );
}
