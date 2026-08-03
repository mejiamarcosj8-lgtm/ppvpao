export interface OfficialTechSubject {
  nombre: string;
  familia: 'Informatica' | 'Comercio' | 'Comercio y Mercadeo';
  grado: '4to' | '5to' | '6to';
}

export const OFFICIAL_ACADEMIC_SUBJECT_NAMES = [
  'Lengua Española',
  'Matemáticas',
  'Inglés',
  'Francés',
  'Ciencias Sociales',
  'Ciencias de la Naturaleza',
  'Formación Integral Humana y Religiosa',
  'Educación Física',
  'Educación Artística'
] as const;

export const NATURAL_SCIENCE_AREAS = [
  'Ciencias Físicas',
  'Biología',
  'Física',
  'Química'
] as const;

export const OFFICIAL_TECHNICAL_SUBJECTS: {
  [familia: string]: {
    [grado: string]: string[];
  };
} = {
  Informatica: {
    '4to': [
      'Ofimática',
      'Análisis y diseño de sistemas informáticos',
      'Diseño y desarrollo de base de datos',
      'Diseño de portales web y recursos multimedia'
    ],
    '5to': [
      'Desarrollo de aplicaciones y sistemas de información',
      'Formación y Orientación Laboral',
      'Administración de base de datos',
      'Análisis y diseño de reporte'
    ],
    '6to': [
      'Emprendimiento',
      'Implementación y mantenimiento de aplicaciones y sistemas informáticos',
      'Desarrollo e implementación de soluciones web y multimedia'
    ]
  },
  Comercio: {
    '4to': [
      'Ofimática',
      'Información y atención al cliente',
      'Gestión de Compras en un establecimiento comercial',
      'Escaparatismo y promociones comerciales',
      'Publicidad y comunicación comercial'
    ],
    '5to': [
      'Formación y Orientación Laboral',
      'Técnicas de ventas',
      'Marketing',
      'Contabilidad'
    ],
    '6to': [
      'Emprendimiento',
      'Organización de un sistema de información de consumo',
      'Técnicas de entrevista y encuestas',
      'Impuesto de Consumo'
    ]
  },
  'Comercio y Mercadeo': {
    '4to': [
      'Ofimática',
      'Información y atención al cliente',
      'Gestión de Compras en un establecimiento comercial',
      'Escaparatismo y promociones comerciales',
      'Publicidad y comunicación comercial'
    ],
    '5to': [
      'Formación y Orientación Laboral',
      'Técnicas de ventas',
      'Marketing',
      'Contabilidad'
    ],
    '6to': [
      'Emprendimiento',
      'Organización de un sistema de información de consumo',
      'Técnicas de entrevista y encuestas',
      'Impuesto de Consumo'
    ]
  }
};

/**
 * Extracts grade level string '4to', '5to', or '6to' from course name (e.g. '4.º A', '5.º B', '6to A', '4-A')
 */
export function getGradeLevelFromCourseName(courseName: string): '4to' | '5to' | '6to' | string {
  if (!courseName) return '4to';
  const c = courseName.toLowerCase();
  if (c.includes('4') || c.includes('cuarto')) return '4to';
  if (c.includes('5') || c.includes('quinto')) return '5to';
  if (c.includes('6') || c.includes('sexto')) return '6to';
  if (c.includes('3') || c.includes('tercero')) return '3ro';
  return '4to';
}

/**
 * Returns default list of subject names for a given course based on grade and technical family option
 */
export function getDefaultSubjectsForCourse(courseName: string, salidaOptativa?: string, familiaTecnica?: string): { nombre: string; tipo: 'academica' | 'tecnica'; familiaTecnica?: string; areaNaturaleza?: string }[] {
  const result: { nombre: string; tipo: 'academica' | 'tecnica'; familiaTecnica?: string; areaNaturaleza?: string }[] = [];

  // Academic subjects
  OFFICIAL_ACADEMIC_SUBJECT_NAMES.forEach(subName => {
    result.push({
      nombre: subName,
      tipo: 'academica'
    });
  });

  // Technical subjects if applicable
  let familia = familiaTecnica || salidaOptativa;
  if (courseName && (courseName.toLowerCase().includes('comercio') || courseName.toLowerCase().includes('mercadeo'))) {
    familia = 'Comercio y Mercadeo';
  } else if (familia === 'Comercio y Mercadeo' || familia === 'Comercio') {
    familia = 'Comercio y Mercadeo';
  }

  if (familia && (familia === 'Informatica' || familia === 'Comercio y Mercadeo' || familia === 'Comercio')) {
    const grado = getGradeLevelFromCourseName(courseName);
    const techList = OFFICIAL_TECHNICAL_SUBJECTS[familia]?.[grado] || OFFICIAL_TECHNICAL_SUBJECTS['Informatica']?.[grado] || [];
    techList.forEach(techSubName => {
      result.push({
        nombre: techSubName,
        tipo: 'tecnica',
        familiaTecnica: familia
      });
    });
  }

  return result;
}

export function isTechnicalSubject(materiaNombre: string): boolean {
  if (!materiaNombre) return false;
  const nameLower = materiaNombre.toLowerCase();
  
  // Check against technical catalog
  for (const fam of ['Informatica', 'Comercio', 'Comercio y Mercadeo'] as const) {
    for (const gr of ['4to', '5to', '6to'] as const) {
      const list = OFFICIAL_TECHNICAL_SUBJECTS[fam]?.[gr] || [];
      if (list.some(s => s.toLowerCase() === nameLower || nameLower.includes(s.toLowerCase()))) {
        return true;
      }
    }
  }
  
  // Additional keywords
  const techKeywords = [
    'ofimática', 'base de datos', 'portales web', 'aplicaciones', 'multimedia',
    'atención al cliente', 'gestión de compras', 'escaparatismo', 'publicidad',
    'técnicas de ventas', 'marketing', 'contabilidad', 'emprendimiento',
    'mantenimiento', 'módulo técnico', 'resultado de aprendizaje', 'ra1'
  ];
  return techKeywords.some(kw => nameLower.includes(kw));
}

export const isSubjectNameMatch = (name1: string, name2: string): boolean => {
  if (!name1 || !name2) return false;
  const n1 = name1.toLowerCase().trim();
  const n2 = name2.toLowerCase().trim();
  if (n1 === n2) return true;
  
  const normalize = (s: string) => {
    return s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // remove accents
      .replace(/\bde la\b/g, "")
      .replace(/\bdel\b/g, "")
      .replace(/\blas\b/g, "")
      .replace(/\blos\b/g, "")
      .replace(/\by\b/g, "")
      .replace(/[\(\)\.\,\-\_]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };
  
  const norm1 = normalize(n1);
  const norm2 = normalize(n2);
  
  if (norm1 === norm2) return true;

  const getCanonicalGroup = (normStr: string) => {
    if (normStr.includes("espanola") || normStr.includes("espanol") || normStr.includes("lengua espanola")) return "lengua_espanola";
    if (normStr.includes("ingles") || normStr.includes("lenguas extranjeras ingles") || normStr.includes("extranjera ingles")) return "ingles";
    if (normStr.includes("frances") || normStr.includes("lenguas extranjeras frances") || normStr.includes("extranjera frances")) return "frances";
    if (normStr.includes("matematica") || normStr.includes("matematicas")) return "matematica";
    if (normStr.includes("sociales") || normStr.includes("ciencias sociales") || normStr.includes("historia") || normStr.includes("geografia")) return "ciencias_sociales";
    if (normStr.includes("naturaleza") || normStr.includes("naturales") || normStr.includes("ciencias naturales") || normStr.includes("biologia") || normStr.includes("quimica") || normStr.includes("fisica") || normStr.includes("ciencias fisica")) return "ciencias_naturaleza";
    if (normStr.includes("artistica") || normStr.includes("educacion artistica")) return "educacion_artistica";
    if (normStr.includes("fisica") && normStr.includes("educacion")) return "educacion_fisica";
    if (normStr.includes("formacion") || normStr.includes("humana") || normStr.includes("religiosa") || normStr.includes("fihr") || normStr.includes("religion")) return "formacion_humana";
    return normStr;
  };

  const g1 = getCanonicalGroup(norm1);
  const g2 = getCanonicalGroup(norm2);

  return g1 === g2;
};


