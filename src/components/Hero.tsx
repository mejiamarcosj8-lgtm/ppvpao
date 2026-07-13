/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Trophy, Users, BookOpen, GraduationCap } from 'lucide-react';
import { motion } from 'motion/react';

interface HeroProps {
  onLearnMore: () => void;
  onAdmissions: () => void;
}

interface SlideItem {
  image: string;
  title: string;
  subtitle: string;
}

export default function Hero({ onLearnMore, onAdmissions }: HeroProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/landing')
      .then((res) => res.json())
      .then((landing) => {
        if (landing && landing.hero && landing.hero.slides && landing.hero.slides.length > 0) {
          setSlides(landing.hero.slides);
        } else {
          // fallback
          setSlides([
            {
              image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&auto=format&fit=crop&q=80",
              title: "Politécnico de Prestigio y Excelencia Técnico-Profesional",
              subtitle: "Educamos para el futuro con raíces firmes en la ciencia, la tecnología y el desarrollo.",
            },
            {
              image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1600&auto=format&fit=crop&q=80",
              title: "Innovación Tecnológica y Competencias STEAM",
              subtitle: "Nuevas aulas de robótica y laboratorios equipados para forjar los líderes científicos de mañana.",
            },
            {
              image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1600&auto=format&fit=crop&q=80",
              title: "Formación de Líderes Integrales",
              subtitle: "Fomentamos el deporte, el arte y la cultura cívica en un entorno de primer nivel.",
            }
          ]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching hero slides:", err);
        setSlides([
          {
            image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&auto=format&fit=crop&q=80",
            title: "Politécnico de Prestigio y Excelencia Técnico-Profesional",
            subtitle: "Educamos para el futuro con raíces firmes en la ciencia, la tecnología y el desarrollo.",
          }
        ]);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  if (loading || slides.length === 0) {
    return (
      <div className="bg-neutral-900 min-h-screen flex items-center justify-center text-white">
        <span className="font-mono text-xs text-neutral-400">Preparando presentación principal...</span>
      </div>
    );
  }

  return (
    <section id="inicio" className="relative bg-[#020712] min-h-screen flex items-center overflow-hidden pt-20">
      {/* Background Slideshow */}
      {slides.map((slide, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1500 ease-in-out ${
            idx === activeSlide ? 'opacity-80 scale-100' : 'opacity-0 scale-105'
          }`}
          style={{ transition: 'opacity 1.5s ease-in-out, transform 10s ease' }}
        >
          <img
            src={slide.image}
            alt={slide.title}
            className="w-full h-full object-cover filter brightness-[0.9] contrast-[1.05]"
            referrerPolicy="no-referrer"
          />
          {/* Multi-layered custom premium dark blue gradients */}
          {/* Horizontal gradient: deep dark blue behind text on the left, fading to highly transparent on the right to show the image */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#020712]/95 via-[#020712]/75 to-transparent" />
          {/* Vertical gradient: blends nicely with header and bottom bento statistics panel */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#020712] via-transparent to-[#020712]/60" />
        </div>
      ))}

      {/* Floating high-tech tech glow points */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <motion.div 
          animate={{ 
            y: [0, -30, 0], 
            opacity: [0.2, 0.4, 0.2],
            scale: [1, 1.15, 1] 
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/3 w-96 h-96 bg-blue-500/20 rounded-full blur-[130px]"
        />
        <motion.div 
          animate={{ 
            y: [0, 40, 0], 
            opacity: [0.15, 0.3, 0.15],
            scale: [1, 1.08, 1] 
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-amber-400/10 rounded-full blur-[160px]"
        />
      </div>

      {/* Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full z-20 py-16 lg:py-24">
        <div className="max-w-4xl text-left">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-950/90 to-amber-950/90 text-white px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider mb-8 border border-white/10 shadow-lg shadow-black/40 backdrop-blur-md"
          >
            <Sparkles className="h-4 w-4 text-amber-400 animate-pulse" />
            <span className="text-neutral-100 font-medium">Inscripciones Abiertas — Año Escolar 2026-2027</span>
          </motion.div>

          <motion.h1
            key={`title-${activeSlide}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-100 to-amber-300">
              {slides[activeSlide].title}
            </span>
          </motion.h1>

          <motion.p
            key={`sub-${activeSlide}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            className="mt-6 text-lg sm:text-2xl text-neutral-200 leading-relaxed font-light max-w-3xl drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
          >
            {slides[activeSlide].subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <button
              onClick={onLearnMore}
              className="group flex items-center space-x-2 bg-gradient-to-r from-[#102A43] to-[#1d446b] hover:from-[#183d61] hover:to-[#24527d] text-white px-8 py-4 rounded-xl text-sm font-bold tracking-wide uppercase transition-all duration-300 shadow-xl shadow-blue-950/40 border border-blue-800/30 hover:-translate-y-0.5"
            >
              <span>Conoce nuestro politécnico</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={onAdmissions}
              className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 text-white border border-white/20 hover:border-white/40 px-8 py-4 rounded-xl text-sm font-bold tracking-wide uppercase transition-all duration-300 backdrop-blur-sm hover:-translate-y-0.5"
            >
              <span>Proceso de Admisión</span>
            </button>
          </motion.div>
        </div>

        {/* School Statistics Board - Stunning bento design */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 bg-gradient-to-br from-neutral-900/90 to-[#020712]/95 border border-white/10 rounded-3xl p-6 md:p-8 backdrop-blur-xl max-w-5xl shadow-2xl shadow-black/80 relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-transparent to-amber-500/5 opacity-50 pointer-events-none" />
          
          <div className="flex flex-col items-center text-center p-3 relative z-10 transition-transform duration-300 hover:scale-105">
            <div className="bg-gradient-to-br from-blue-950 to-blue-900 border border-blue-800/40 p-3.5 rounded-2xl mb-3 shadow-md shadow-black/20">
              <Users className="h-6 w-6 text-amber-400" />
            </div>
            <span className="text-3xl sm:text-4xl font-display font-black text-white block tracking-tight">+800</span>
            <span className="text-[10px] uppercase tracking-widest text-neutral-400 mt-2 font-bold">Estudiantes</span>
          </div>

          <div className="flex flex-col items-center text-center p-3 relative z-10 transition-transform duration-300 hover:scale-105">
            <div className="bg-gradient-to-br from-blue-950 to-blue-900 border border-blue-800/40 p-3.5 rounded-2xl mb-3 shadow-md shadow-black/20">
              <GraduationCap className="h-6 w-6 text-amber-400" />
            </div>
            <span className="text-3xl sm:text-4xl font-display font-black text-white block tracking-tight">+50</span>
            <span className="text-[10px] uppercase tracking-widest text-neutral-400 mt-2 font-bold">Docentes</span>
          </div>

          <div className="flex flex-col items-center text-center p-3 relative z-10 transition-transform duration-300 hover:scale-105">
            <div className="bg-gradient-to-br from-blue-950 to-blue-900 border border-blue-800/40 p-3.5 rounded-2xl mb-3 shadow-md shadow-black/20">
              <BookOpen className="h-6 w-6 text-amber-400" />
            </div>
            <span className="text-3xl sm:text-4xl font-display font-black text-white block tracking-tight">20</span>
            <span className="text-[10px] uppercase tracking-widest text-neutral-400 mt-2 font-bold">Aulas Modernas</span>
          </div>

          <div className="flex flex-col items-center text-center p-3 relative z-10 transition-transform duration-300 hover:scale-105">
            <div className="bg-gradient-to-br from-blue-950 to-blue-900 border border-blue-800/40 p-3.5 rounded-2xl mb-3 shadow-md shadow-black/20">
              <Trophy className="h-6 w-6 text-amber-400" />
            </div>
            <span className="text-3xl sm:text-4xl font-display font-black text-white block tracking-tight">15+</span>
            <span className="text-[10px] uppercase tracking-widest text-neutral-400 mt-2 font-bold">Años de Excelencia</span>
          </div>
        </motion.div>
      </div>

      {/* Slide Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-30 bg-black/30 px-4 py-2 rounded-full backdrop-blur-md border border-white/5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setActiveSlide(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeSlide ? 'w-8 bg-amber-400 shadow-md shadow-amber-400/55' : 'w-2 bg-white/40'
              }`}
              aria-label={`Slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
