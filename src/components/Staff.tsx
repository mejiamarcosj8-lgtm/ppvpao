/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Mail, Shield, User, Globe, Sparkles, Award, GraduationCap } from 'lucide-react';
import { User as UserType } from '../types';
import { motion } from 'motion/react';

export default function Staff() {
  const [management, setManagement] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [header, setHeader] = useState({
    title: "Equipo de Gestión y Docentes",
    subtitle: "Liderazgo Académico de Primer Orden",
    description: "Nuestros líderes pedagógicos y directivos cuentan con altos niveles de especialización y una vocación irrenunciable con el crecimiento intelectual, técnico y ético de la juventud de nuestro politécnico."
  });

  useEffect(() => {
    fetch('/api/landing')
      .then(res => res.json())
      .then(data => {
        if (data.staff) {
          setHeader({
            title: data.staff.title || "Equipo de Gestión y Docentes",
            subtitle: data.staff.subtitle || "Liderazgo Académico de Primer Orden",
            description: data.staff.description || "Nuestros líderes pedagógicos y directivos cuentan con altos niveles de especialización y una vocación irrenunciable con el crecimiento intelectual, técnico y ético de la juventud de nuestro politécnico."
          });
          if (Array.isArray(data.staff.members)) {
            // Filter only active members for public web
            const activeOnes = data.staff.members.filter((m: any) => m.activo !== false);
            setManagement(activeOnes);
            setLoading(false);
            return;
          }
        }
        
        // Fallback to fetching system users of specific roles
        fetch('/api/users?staff=true')
          .then(res => {
            if (!res.ok) {
              throw new Error(`HTTP error! status: ${res.ok}`);
            }
            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
              throw new TypeError("Did not receive JSON from users endpoint!");
            }
            return res.json();
          })
          .then(usersData => {
            const staffList = usersData.filter((u: UserType) => u.role === 'admin' || u.role === 'director' || u.role === 'docente');
            setManagement(staffList);
            setLoading(false);
          })
          .catch(() => setLoading(false));
      })
      .catch(err => {
        console.error("Error loading staff:", err);
        setLoading(false);
      });
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      },
    },
  };

  return (
    <section id="gestion" className="py-28 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 scroll-mt-10 overflow-hidden relative transition-colors duration-500">
      {/* Abstract high-end branding vectors behind staff */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-[#102A43]/5 dark:bg-white/5 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 dark:bg-amber-500/5 rounded-full blur-3xl pointer-events-none -z-0" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center space-x-2 bg-neutral-100 dark:bg-neutral-800 px-4 py-2 rounded-full mb-4"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-[#102A43] dark:text-neutral-300 font-bold text-xs uppercase tracking-widest font-sans">
              {header.title}
            </span>
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold mt-6 tracking-tight text-neutral-950 dark:text-white leading-tight"
          >
            {header.subtitle}
          </motion.h2>
          <div className="w-12 h-1 bg-amber-400 mx-auto mt-6 rounded-full" />
          
          <motion.p 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-6 text-neutral-600 dark:text-neutral-400 text-sm lg:text-base leading-relaxed font-light"
          >
            {header.description}
          </motion.p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-3">
            <div className="animate-spin h-8 w-8 border-3 border-amber-500 border-t-transparent rounded-full" />
            <span className="text-xs text-neutral-400 font-mono">Cargando personal académico...</span>
          </div>
        ) : (
          /* Staff cards grid */
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {management.map((staff) => (
              <motion.div 
                key={staff.id} 
                variants={cardVariants}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="bg-white dark:bg-neutral-900 border border-neutral-200/50 dark:border-neutral-800/80 hover:border-amber-400/40 dark:hover:border-amber-400/40 rounded-3xl p-8 shadow-sm hover:shadow-lg transition-all duration-500 flex flex-col justify-between relative overflow-hidden group"
              >
                {/* Visual subtle card glow */}
                <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-br from-[#102A43]/5 to-transparent rounded-bl-full pointer-events-none group-hover:from-[#102A43]/10 transition-colors duration-500" />
                
                <div className="relative z-10">
                  <div className="flex items-center space-x-5 mb-6 pb-6 border-b border-neutral-100 dark:border-neutral-800">
                    
                    {/* Exquisite image border with hover glow */}
                    <div className="relative shrink-0">
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#102A43] to-amber-400 rounded-full blur-xs opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="relative p-0.5 bg-gradient-to-tr from-neutral-200 to-neutral-300 group-hover:from-amber-400 group-hover:to-[#102A43] rounded-full transition-all duration-500">
                        <img 
                          src={staff.fotografia || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"} 
                          alt={staff.nombreCompleto} 
                          className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-neutral-900 bg-white dark:bg-neutral-900 shadow-inner"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 rounded-full p-1.5 shadow-sm">
                        {staff.role === 'admin' ? (
                          <Award className="h-3 w-3 text-amber-500" />
                        ) : staff.role === 'director' ? (
                          <Shield className="h-3 w-3 text-[#102A43]" />
                        ) : (
                          <GraduationCap className="h-3 w-3 text-blue-600" />
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-lg text-neutral-850 dark:text-white leading-tight group-hover:text-amber-500 dark:group-hover:text-amber-400 transition-colors duration-300">
                        {staff.nombreCompleto}
                      </h3>
                      
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className={`text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full inline-block ${
                          staff.role === 'director' 
                            ? 'bg-[#102A43] text-white' 
                            : staff.role === 'admin' 
                            ? 'bg-amber-100 dark:bg-amber-500/10 text-amber-900 dark:text-amber-400 border border-amber-200/40' 
                            : 'bg-blue-50 dark:bg-blue-500/10 text-blue-900 dark:text-blue-400 border border-blue-100/40'
                        }`}>
                          {staff.role === 'admin' ? 'Administrador' : staff.role === 'director' ? 'Director' : (staff.role === 'docente' ? 'Docente' : staff.role)}
                        </span>
                        
                        {staff.especialidad && (
                          <span className="text-[10px] text-neutral-500 dark:text-neutral-400 bg-neutral-100/80 dark:bg-neutral-800 px-2 py-0.5 rounded-md font-medium border border-neutral-200/40 dark:border-neutral-700">
                            {staff.especialidad}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-light mb-6 line-clamp-4 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors">
                    {staff.biografia || "Miembro de la gestión institucional enfocado en la excelencia formativa, el desarrollo de proyectos y el cumplimiento de las normativas cívicas."}
                  </p>
                </div>

                {/* Card footer details */}
                <div className="border-t border-neutral-100 dark:border-neutral-800/80 pt-5 flex items-center justify-between text-xs text-neutral-400 relative z-10">
                  <div className="flex items-center space-x-2 group/email">
                    <div className="p-1.5 bg-neutral-50 dark:bg-neutral-800 rounded-lg group-hover:bg-[#102A43]/5 dark:group-hover:bg-white/5 transition-colors">
                      <Mail className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-500 group-hover:text-[#102A43] dark:group-hover:text-amber-400 transition-colors" />
                    </div>
                    <span className="font-mono text-[10px] tracking-tight text-neutral-500 dark:text-neutral-400 group-hover/email:text-neutral-800 dark:group-hover/email:text-white transition-colors break-all">
                      {staff.correo}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-1 shrink-0">
                    <Shield className="h-3.5 w-3.5 text-[#102A43]/40 dark:text-amber-400/40" />
                    <span className="text-[10px] font-bold text-neutral-450 dark:text-neutral-500">Oficial</span>
                  </div>
                </div>

              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
