/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Calendar, User, ArrowRight, X, Clock, Newspaper } from 'lucide-react';
import { NewsItem } from '../types';

export default function NewsSection() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetch('/api/news')
      .then(res => res.json())
      .then(data => {
        setNews(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching news:", err);
        setLoading(false);
      });
  }, []);

  const displayedNews = showAll ? news : news.slice(0, 4);

  return (
    <section id="noticias" className="py-28 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 scroll-mt-10 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="text-[#102A43] dark:text-neutral-300 font-bold text-xs uppercase tracking-widest bg-neutral-100 dark:bg-neutral-800 px-4 py-2 rounded-full inline-block">
            Noticias y Boletines
          </span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mt-6 tracking-tight text-neutral-950 dark:text-white leading-tight">
            Actualidad y Comunicados
          </h2>
          <div className="w-12 h-1 bg-amber-400 mx-auto mt-6 rounded-full" />
          <p className="mt-6 text-neutral-600 dark:text-neutral-400 text-sm lg:text-base leading-relaxed font-light">
            Manténgase al día con las informaciones, logros estudiantiles, circulares y reportajes especiales redactados por nuestra facultad escolar.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500" />
            <span className="block mt-4 text-xs text-neutral-500 font-medium">Cargando comunicados...</span>
          </div>
        ) : (
          <div className="space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedNews.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200/50 dark:border-neutral-800 hover:border-amber-400/40 dark:hover:border-amber-400/40 rounded-3xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-500 flex flex-col justify-between group"
                >
                  <div>
                    <div className="aspect-video relative overflow-hidden bg-neutral-250 dark:bg-neutral-950">
                      <img
                        src={item.imagen}
                        alt={item.titulo}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 bg-[#102A43] text-white text-[9px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full shadow-md border border-white/10">
                        Comunicado
                      </div>
                    </div>

                    <div className="p-6 space-y-4">
                      {/* Meta */}
                      <div className="flex items-center space-x-4 text-[10px] text-neutral-400 font-bold tracking-wider uppercase font-sans">
                        <div className="flex items-center space-x-1.5">
                          <Calendar className="h-3.5 w-3.5 text-amber-500" />
                          <span>{item.fecha}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <User className="h-3.5 w-3.5 text-amber-500" />
                          <span>{item.autor}</span>
                        </div>
                      </div>

                      <h3 className="font-display font-bold text-base text-neutral-850 dark:text-white leading-snug line-clamp-2 group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors">
                        {item.titulo}
                      </h3>

                      <p className="text-xs text-neutral-500 dark:text-neutral-400 font-light leading-relaxed line-clamp-3">
                        {item.resumen}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-2">
                    <button
                      onClick={() => setSelectedNews(item)}
                      className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#102A43] dark:text-amber-400 hover:text-amber-500 dark:hover:text-amber-300 transition-colors cursor-pointer bg-transparent border-none p-0"
                    >
                      <span>Leer comunicado completo</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {news.length > 4 && (
              <div className="text-center pt-4">
                <button
                  onClick={() => setShowAll(!showAll)}
                  className="inline-flex items-center space-x-3 bg-[#102A43] hover:bg-[#183d61] dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white px-7 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors shadow-lg cursor-pointer"
                >
                  <Newspaper className="h-4 w-4 text-white" />
                  <span>{showAll ? 'Ver menos noticias' : 'Ver más noticias'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Modal for detailed view */}
        {selectedNews && (
          <div className="fixed inset-0 bg-neutral-950/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-neutral-900 rounded-3xl max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative border border-neutral-200 dark:border-neutral-800">
              
              <button
                onClick={() => setSelectedNews(null)}
                className="absolute top-6 right-6 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400 p-2.5 rounded-full transition-colors z-10 cursor-pointer"
                aria-label="Cerrar modal"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="aspect-video relative bg-neutral-100 dark:bg-neutral-950">
                <img
                  src={selectedNews.imagen}
                  alt={selectedNews.titulo}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-neutral-950/90 via-neutral-950/25 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <span className="text-amber-400 font-bold text-xs uppercase tracking-widest block mb-2">Sección de Noticias</span>
                  <h3 className="text-white font-display font-bold text-xl sm:text-2xl lg:text-3xl tracking-tight leading-tight">{selectedNews.titulo}</h3>
                </div>
              </div>

              <div className="p-8 space-y-6">
                {/* Meta details */}
                <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 font-bold pb-4 border-b border-neutral-150 dark:border-neutral-800 uppercase tracking-wider">
                  <div className="flex items-center space-x-1.5">
                    <Calendar className="h-4 w-4 text-amber-500" />
                    <span>Fecha de Publicación: {selectedNews.fecha}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <User className="h-4 w-4 text-amber-500" />
                    <span>Redactor: {selectedNews.autor}</span>
                  </div>
                </div>

                <div className="text-sm lg:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed font-light whitespace-pre-line space-y-4">
                  {selectedNews.contenido}
                </div>

                <div className="pt-6 border-t border-neutral-150 dark:border-neutral-800 flex justify-end">
                  <button
                    onClick={() => setSelectedNews(null)}
                    className="bg-[#102A43] hover:bg-[#183d61] dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-colors shadow-md cursor-pointer"
                  >
                    Entendido, Cerrar
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </section>
  );
}
