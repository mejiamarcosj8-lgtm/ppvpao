import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, ShieldCheck, BookOpen, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { getUserPhoto } from '../lib/avatars';

interface PublicCredentialViewProps {
  userId: string;
  onBackToHome: () => void;
}

export default function PublicCredentialView({ userId, onBackToHome }: PublicCredentialViewProps) {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public-user-credential?id=${userId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('No se pudo encontrar el registro solicitado o la credencial no existe.');
        }
        return res.json();
      })
      .then((data) => {
        if (data.success && data.user) {
          setUser(data.user);
        } else {
          setError('El estudiante o maestro no existe en los registros activos.');
        }
      })
      .catch((err) => {
        console.error('Error fetching public credential:', err);
        setError(err.message || 'Error al conectar con la base de datos central.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [userId]);

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-between p-4 sm:p-6 text-neutral-100 font-sans">
      {/* Top Banner */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between py-4 border-b border-neutral-800">
        <button
          onClick={onBackToHome}
          className="flex items-center gap-1.5 text-xs text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Inicio</span>
        </button>
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">Credencial Verificada</span>
        </div>
      </header>

      {/* Main Card Area */}
      <main className="flex-1 flex items-center justify-center py-8">
        <div className="max-w-md w-full bg-neutral-900/85 border border-neutral-800/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col items-center">
          
          {/* Accent decoration */}
          <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#5A2D1A] via-[#D4AF37] to-[#5A2D1A]" />
          
          {loading ? (
            <div className="py-16 flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 text-[#D4AF37] animate-spin" />
              <p className="text-xs text-neutral-400 font-mono">Consultando base de datos central...</p>
            </div>
          ) : error ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-2">
                <ShieldCheck className="w-8 h-8 opacity-40" />
              </div>
              <h2 className="text-lg font-bold text-white">Error de Verificación</h2>
              <p className="text-xs text-neutral-400 leading-relaxed font-light">{error}</p>
              <button
                onClick={onBackToHome}
                className="mt-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs text-white rounded-xl transition-colors"
              >
                Volver a la Página Principal
              </button>
            </div>
          ) : (
            <div className="w-full text-center space-y-6">
              
              {/* Institution Identity */}
              <div className="space-y-1">
                <div className="flex justify-center mb-1">
                  <div className="p-1.5 bg-white rounded-xl shadow-inner">
                    <BookOpen className="w-5 h-5 text-[#5A2D1A]" />
                  </div>
                </div>
                <h3 className="text-xs font-bold tracking-tight text-[#D4AF37] uppercase font-mono">
                  Politécnico Víctor Pascual Agüero
                </h3>
                <p className="text-[10px] text-neutral-500 tracking-wider uppercase font-light">
                  República Dominicana
                </p>
              </div>

              {/* Photo Frame */}
              <div className="relative inline-block mt-2">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#D4AF37] shadow-xl mx-auto">
                  <img
                    src={getUserPhoto(user.fotografia, user.role)}
                    alt={user.nombreCompleto}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <span className={`absolute bottom-0 right-1/2 translate-x-1/2 px-3 py-0.5 rounded-full text-[9px] font-bold text-white font-mono uppercase tracking-widest shadow-md ${
                  user.role === 'estudiante' ? 'bg-[#5A2D1A]' : 'bg-[#D4AF37] text-neutral-950'
                }`}>
                  {user.role === 'estudiante' ? 'Estudiante' : user.role === 'docente' ? 'Maestro' : 'Personal'}
                </span>
              </div>

              {/* User Details */}
              <div className="space-y-1.5 pt-2 border-t border-neutral-800/60">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  {user.nombreCompleto}
                </h1>
                <p className="text-xs text-neutral-400 font-light">
                  Usuario del portal: <span className="font-mono font-semibold text-[#D4AF37]">{user.username}</span>
                </p>
              </div>

              {/* Password Portal Access Section */}
              <div className="bg-neutral-950/60 border border-neutral-800/80 p-5 rounded-2xl text-left space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-white border-b border-neutral-800 pb-2">
                  <KeyRound className="w-4 h-4 text-[#D4AF37]" />
                  <span>Credenciales del Portal Académico</span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-400 font-light">Contraseña:</span>
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-lg text-[10px] text-neutral-300 font-mono transition-colors"
                    >
                      {showPassword ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Ocultar</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Revelar</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-3 bg-neutral-900 border border-neutral-800/50 rounded-xl flex items-center justify-center min-h-[44px]">
                    {showPassword ? (
                      <span className="text-sm font-mono font-bold text-white tracking-wider select-all">
                        {user.password}
                      </span>
                    ) : (
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                          <div key={i} className="w-1.5 h-1.5 rounded-full bg-neutral-600 animate-pulse" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <p className="text-[10px] text-neutral-500 font-light leading-relaxed">
                  * Utilice estas credenciales para acceder al portal y consultar calificaciones, inasistencias y tareas diarias.
                </p>
              </div>

              {/* Verify Badge */}
              <div className="flex items-center justify-center gap-2 text-[10px] font-medium text-emerald-400 font-mono bg-emerald-500/5 border border-emerald-500/10 py-2 px-3 rounded-xl">
                <ShieldCheck className="w-4 h-4" />
                <span>CENTRO DE CREDENCIALES SEGURO PPVPA</span>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-[10px] text-neutral-600 font-light max-w-md w-full mx-auto border-t border-neutral-900">
        &copy; {new Date().getFullYear()} Politécnico Prof. Víctor Pascual Agüero (PPVPA).
        <br />
        Sistema de Verificación Digital e Identificación Homologada.
      </footer>
    </div>
  );
}
