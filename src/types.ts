/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'director' | 'docente' | 'estudiante' | 'padre' | 'registro' | 'orientacion';

export interface User {
  id: string;
  username: string;
  nombreCompleto: string;
  role: UserRole;
  correo: string;
  telefono: string;
  fotografia: string;
  activo: boolean;
  biografia?: string;
  especialidad?: string; // For teachers
  familiaTecnica?: 'Informatica' | 'Comercio' | 'Comercio y Mercadeo' | 'General' | 'Ninguna'; // Teacher technical family compatibility
  password?: string; // Optional custom credentials
  qrValue?: string; // Permanent QR code value
  // Relations
  cursoId?: string; // For students
  seccion?: string; // For students (e.g. 'A', 'B')
  matricula?: string; // For students
  sexo?: 'Masculino' | 'Femenino' | 'Otro';
  fechaNacimiento?: string;
  edad?: number;
  tutor?: string;
  padreId?: string; // Linked parent ID for students
  estudiantesVinculadosIds?: string[]; // For parents, list of student IDs
  esMeritorio?: boolean; // Manual designation by Admin
  motivoMerito?: string; // Optional custom note for the merit badge
  isCompanySupervisor?: boolean; // For company supervisors
  companyId?: string; // Associated company ID
}

export type SalidaOptativa = 'sin_tecnica' | 'Informatica' | 'Comercio' | 'Comercio y Mercadeo';

export interface Course {
  id: string;
  nombre: string; // e.g. '4.º A'
  activo?: boolean;
  nivel?: 'Inicial' | 'Primaria' | 'Secundaria';
  secciones?: string[]; // e.g. ['A', 'B']
  salidaOptativa?: SalidaOptativa; // 'sin_tecnica' | 'Informatica' | 'Comercio'
  familiaTecnica?: string;
  codigoUnico?: string; // e.g. '4A-INFORMATICA', '4A-COMERCIO'
}

export interface ResultadoAprendizaje {
  id: string; // e.g. "ra-1", "ra-2"
  codigo: string; // "RA1", "RA2", ...
  descripcion: string; // e.g. "Diseñar modelos entidad-relación"
  calificacion?: number; // 0-100
  periodo?: string;
  docenteResponsable?: string;
}

export interface Subject {
  id: string;
  nombre: string; // e.g. 'Matemática', 'Ofimática', 'Biología'
  cursoId: string;
  docenteId: string; // Assigned teacher
  tipo?: 'academica' | 'tecnica';
  familiaTecnica?: 'Informatica' | 'Comercio';
  grado?: '4to' | '5to' | '6to' | string;
  areaNaturaleza?: 'Ciencias Físicas' | 'Biología' | 'Física' | 'Química' | string;
  resultadosAprendizaje?: ResultadoAprendizaje[];
}

export interface Grade {
  id: string;
  estudianteId: string;
  materiaId: string;
  materiaNombre: string;
  
  // Competency 1: Comunicativa
  comp1_p1: number;
  comp1_p2: number;
  comp1_p3: number;
  comp1_p4: number;
  
  // Competency 2: Pensamiento Lógico, Creativo y Crítico / Resolución de Problemas
  comp2_p1: number;
  comp2_p2: number;
  comp2_p3: number;
  comp2_p4: number;
  
  // Competency 3: Científica y Tecnológica / Ambiental y de la Salud
  comp3_p1: number;
  comp3_p2: number;
  comp3_p3: number;
  comp3_p4: number;
  
  // Competency 4: Ética y Ciudadana / Desarrollo Personal y Espiritual
  comp4_p1: number;
  comp4_p2: number;
  comp4_p3: number;
  comp4_p4: number;

  // Competency group averages (Promedio de cada competencia)
  pc1: number;
  pc2: number;
  pc3: number;
  pc4: number;

  // Legacy/Academic fields
  p1: number; // 0-100
  p2: number;
  p3: number;
  p4: number;

  // Technical Subject Outcomes (RA)
  ras?: ResultadoAprendizaje[];
  resultadosAprendizaje?: ResultadoAprendizaje[];
  ra1?: number;
  ra2?: number;
  ra3?: number;
  ra4?: number;
  ra5?: number;
  ra6?: number;
  ra7?: number;
  ra8?: number;
  notaFinalTecnica?: number;
  
  examenFinal?: number;
  promedio: number; // Calificación Final del Área
  observaciones?: string;
  conducta?: string;
  estado: 'Aprobado' | 'Reprobado' | 'Pendiente';
  updatedAt: string;
}

export interface Attendance {
  id: string;
  estudianteId: string;
  materiaId: string;
  materiaNombre: string;
  fecha: string; // YYYY-MM-DD
  estado: 'Presente' | 'Ausente' | 'Excusa' | 'Tardanza';
  observaciones?: string;
  hora?: string; // e.g. "08:15"
  docente?: string; // name of teacher
}

export interface Task {
  id: string;
  titulo: string;
  descripcion: string;
  materiaId: string;
  materiaNombre: string;
  cursoId: string;
  seccion: string;
  fechaEntrega: string;
  archivoAdjunto?: string; // Mock or real filename
  entregas: TaskSubmission[];
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  estudianteId: string;
  estudianteNombre: string;
  fechaEntrega: string;
  archivo: string;
  contenido?: string; // Real content of the file uploaded by the student
  calificacion?: number;
  comentario?: string;
  estado: 'Entregado' | 'Calificado' | 'Pendiente';
}

export interface NewsItem {
  id: string;
  titulo: string;
  resumen: string;
  contenido: string;
  imagen: string;
  fecha: string;
  autor: string;
}

export interface SchoolEvent {
  id: string;
  titulo: string;
  descripcion: string;
  fecha: string; // YYYY-MM-DD
  hora?: string;
  tipo: 'Academico' | 'Deportivo' | 'Cultural' | 'Patriotico' | 'Feriado';
}

export interface AuditLog {
  id: string;
  usuario: string;
  accion: string;
  detalles: string;
  fecha: string;
}

export interface SystemConfig {
  nombreCentro: string;
  eslogan: string;
  logo: string;
  colorPrimario: string; // #5A2D1A
  colorSecundario: string; // #D4AF37
  telefono: string;
  correo: string;
  direccion: string;
  redesSociales: {
    facebook: string;
    instagram: string;
    twitter: string;
    youtube: string;
  };
  bannerPrincipal: string;
  calendarioEscolarUrl: string;
  anoEscolar: string; // e.g. "2026-2027"
  periodoActivo: string; // e.g. "P1"
  formatoBoletinPredeterminado?: 'vertical' | 'horizontal';
}

export type ObservationImportance = 'Regular' | 'Importante' | 'Muy importante';

export interface Observation {
  id: string;
  estudianteId: string;
  estudianteNombre: string;
  cursoId: string;
  cursoNombre: string;
  docenteId: string;
  docenteNombre: string;
  materiaNombre?: string;
  tipo: string; // e.g. 'conducta', 'excusa', 'rendimiento', 'otra'
  detalle: string;
  importancia: ObservationImportance;
  fecha: string; // YYYY-MM-DD HH:mm
}

export interface Citation {
  id: string;
  observacionId?: string;
  estudianteId: string;
  estudianteNombre: string;
  fechaCitacion: string; // YYYY-MM-DD
  horaCitacion?: string;
  motivoCitacion?: string;
  motivo?: string; // Support both for flexibility
  consecuencias?: string;
  orientadorId?: string;
  orientadorNombre?: string;
  tutorNombre?: string;
  fechaCreacion: string;
  realizada?: boolean;
  opinionOrientador?: string; // AI generated professional opinion of the counselor
}

export interface Company {
  id: string;
  nombre: string;
  direccion: string;
  contactoNombre: string;
  contactoTelefono: string;
  contactoCorreo: string;
  minHorasRequeridas: number;
  accessCode: string;
  qrValue: string;
  createdAt: string;
}

export interface Pasantia {
  id: string;
  empresaId: string;
  empresaNombre: string;
  estudianteId: string;
  estudianteNombre: string;
  matricula: string;
  cursoNombre: string;
  fechaInicio: string;
  minHorasRequeridas: number;
  horasAcumuladas: number;
  estado: 'Inactivo' | 'Activo' | 'Pausado' | 'Completado';
  checkInTime?: string | null;
  sessionState: 'checked_out' | 'checked_in' | 'paused';
  horasDiarias: { [date: string]: number };
  horasSemanales: { [week: string]: number };
}


