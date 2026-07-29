import { Course } from '../types';

export function getCourseTechnicalFamily(course?: Partial<Course> | null | { nombre?: string; salidaOptativa?: string; familiaTecnica?: string }): 'Informatica' | 'Comercio y Mercadeo' | 'sin_tecnica' {
  if (!course) return 'sin_tecnica';
  const name = (course.nombre || '').toLowerCase();

  // 1. Highest priority: if course name explicitly contains Comercio or Mercadeo
  if (name.includes('comercio') || name.includes('mercadeo')) {
    return 'Comercio y Mercadeo';
  }
  // 2. If course name explicitly contains Informática
  if (name.includes('informát') || name.includes('informati')) {
    return 'Informatica';
  }

  // 3. Fallback to course fields
  const fam = course.familiaTecnica || course.salidaOptativa;
  if (fam === 'Comercio' || fam === 'Comercio y Mercadeo') {
    return 'Comercio y Mercadeo';
  }
  if (fam === 'Informatica') {
    return 'Informatica';
  }

  return 'sin_tecnica';
}

export function getCourseFullName(course?: Partial<Course> | null | { nombre?: string; salidaOptativa?: string; familiaTecnica?: string }): string {
  if (!course || !course.nombre) return '';
  const name = course.nombre.trim();
  const techFam = getCourseTechnicalFamily(course);

  if (techFam === 'Informatica') {
    if (!name.toLowerCase().includes('informát') && !name.toLowerCase().includes('informati')) {
      return `${name} - Informática`;
    }
  } else if (techFam === 'Comercio y Mercadeo') {
    if (!name.toLowerCase().includes('comercio')) {
      return `${name} - Comercio y Mercadeo`;
    }
  }
  return name;
}

export function getCourseSectionCode(course?: Partial<Course> | null | { nombre?: string; salidaOptativa?: string; familiaTecnica?: string; codigoUnico?: string }): string {
  if (!course) return 'A';
  const techFam = getCourseTechnicalFamily(course);
  let code = course.codigoUnico || 'A';

  if (techFam === 'Comercio y Mercadeo') {
    code = code.replace(/INFORMATICA/gi, 'COMERCIO Y MERCADEO').replace(/INF/gi, 'COMERCIO');
  } else if (techFam === 'Informatica') {
    code = code.replace(/COMERCIO.*MERCADEO/gi, 'INFORMATICA').replace(/COMERCIO/gi, 'INFORMATICA');
  }

  return code;
}

export function autoFormatCourseName(currentName: string, salidaOptativa: string): string {
  if (!currentName) return currentName;
  let cleanName = currentName
    .replace(/\s*-\s*Informática/gi, '')
    .replace(/\s*-\s*Informatica/gi, '')
    .replace(/\s*-\s*Comercio y Mercadeo/gi, '')
    .replace(/\s*-\s*Comercio/gi, '')
    .trim();

  if (salidaOptativa === 'Informatica') {
    return `${cleanName} - Informática`;
  } else if (salidaOptativa === 'Comercio' || salidaOptativa === 'Comercio y Mercadeo') {
    return `${cleanName} - Comercio y Mercadeo`;
  }
  return cleanName;
}

