/**
 * Beautiful role-specific SVG icons and helpers for Politécnico Víctor Pascual Agüero.
 */

const studentSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="studGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#5A2D1A" />
      <stop offset="100%" stop-color="#3A1C10" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="60" fill="url(#studGrad)" />
  <circle cx="60" cy="52" r="18" fill="#FFF3E0" />
  <path d="M42 50 C42 35, 78 35, 78 50 C78 42, 42 42, 42 50" fill="#2D150B" />
  <path d="M60 22 L90 32 L60 42 L30 32 Z" fill="#D4AF37" />
  <path d="M82 34 L82 52" fill="none" stroke="#D4AF37" stroke-width="2" stroke-linecap="round" />
  <circle cx="82" cy="54" r="2.5" fill="#D4AF37" />
  <path d="M30 95 C30 78, 42 74, 60 74 C78 74, 90 78, 90 95 Z" fill="#FFFFFF" />
  <path d="M52 74 L60 88 L68 74 Z" fill="#D4AF37" />
  <path d="M57 88 L60 105 L63 88 Z" fill="#5A2D1A" />
</svg>`;

const teacherSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="teachGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1A2E40" />
      <stop offset="100%" stop-color="#0D1720" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="60" fill="url(#teachGrad)" />
  <circle cx="60" cy="48" r="18" fill="#FFE0B2" />
  <path d="M42 44 C42 32, 78 32, 78 44" fill="#4A3728" />
  <rect x="46" y="44" width="10" height="6" rx="2" fill="none" stroke="#D4AF37" stroke-width="2" />
  <rect x="64" y="44" width="10" height="6" rx="2" fill="none" stroke="#D4AF37" stroke-width="2" />
  <line x1="56" y1="47" x2="64" y2="47" stroke="#D4AF37" stroke-width="2" />
  <path d="M28 95 C28 78, 40 72, 60 72 C80 72, 92 78, 92 95 Z" fill="#ECEFF1" />
  <path d="M28 95 C32 80, 44 76, 52 76 L60 92 L68 76 C76 76, 88 80, 92 95 Z" fill="#5A2D1A" />
  <circle cx="42" cy="84" r="3" fill="#D4AF37" />
  <path d="M52 76 L60 92 L68 76 Z" fill="#FFFFFF" />
  <path d="M58 84 L60 102 L62 84 Z" fill="#D4AF37" />
</svg>`;

const parentSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="parentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2D5A27" />
      <stop offset="100%" stop-color="#1B3A17" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="60" fill="url(#parentGrad)" />
  <circle cx="48" cy="45" r="14" fill="#FFF3E0" />
  <path d="M24 95 C24 75, 34 68, 48 68 C62 68, 68 75, 68 95 Z" fill="#FFFFFF" />
  <path d="M42 68 L48 80 L54 68 Z" fill="#D4AF37" />
  <circle cx="76" cy="58" r="10" fill="#FFE0B2" />
  <path d="M58 95 C58 82, 66 78, 76 78 C86 78, 94 82, 94 95 Z" fill="#FFE082" />
  <path d="M62 65 C60 62, 57 62, 55 64 C53 62, 50 62, 48 64 C47 66, 49 70, 55 74 C61 70, 63 66, 62 65 Z" fill="#FF5252" />
</svg>`;

const staffSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <defs>
    <linearGradient id="adminGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#4A148C" />
      <stop offset="100%" stop-color="#310A61" />
    </linearGradient>
  </defs>
  <circle cx="60" cy="60" r="60" fill="url(#adminGrad)" />
  <circle cx="60" cy="46" r="16" fill="#FFF3E0" />
  <path d="M44 44 C44 32, 76 32, 76 44" fill="#37474F" />
  <path d="M30 95 C30 76, 42 70, 60 70 C78 70, 90 76, 90 95 Z" fill="#ECEFF1" />
  <path d="M30 95 L44 75 L60 88 L76 75 L90 95 Z" fill="#D4AF37" />
  <path d="M42 95 L42 75 L50 70 L58 75 L58 95 Z" fill="#5A2D1A" stroke="#5A2D1A" stroke-width="1" />
  <path d="M52 70 L60 85 L68 70" fill="none" stroke="#FF5252" stroke-width="2.5" />
  <rect x="54" y="85" width="12" height="15" rx="1" fill="#FFFFFF" stroke="#37474F" stroke-width="1" />
  <rect x="56" y="87" width="8" height="4" fill="#D4AF37" />
  <line x1="56" y1="94" x2="64" y2="94" stroke="#37474F" stroke-width="1" />
  <line x1="56" y1="96" x2="62" y2="96" stroke="#37474F" stroke-width="1" />
</svg>`;

export function getDefaultAvatarForRole(role: string): string {
  const cleanRole = (role || '').toLowerCase();
  
  if (cleanRole === 'estudiante') {
    return `data:image/svg+xml;utf8,${encodeURIComponent(studentSvg)}`;
  }
  if (cleanRole === 'docente') {
    return `data:image/svg+xml;utf8,${encodeURIComponent(teacherSvg)}`;
  }
  if (cleanRole === 'padre') {
    return `data:image/svg+xml;utf8,${encodeURIComponent(parentSvg)}`;
  }
  // Default staff/admin icon for director, admin, orientacion, registro, etc.
  return `data:image/svg+xml;utf8,${encodeURIComponent(staffSvg)}`;
}

export function getUserPhoto(photoUrl: string | undefined, role: string): string {
  if (!photoUrl) {
    return getDefaultAvatarForRole(role);
  }
  
  const cleanUrl = photoUrl.trim();
  if (
    cleanUrl === '' ||
    cleanUrl.includes('unsplash.com/photo-1535713875002-d1d0cf377fde') ||
    cleanUrl.includes('unsplash.com/photo-1534528741775-53994a69daeb') ||
    cleanUrl.includes('unsplash.com/photo-1472099645785-5658abf4ff4e')
  ) {
    return getDefaultAvatarForRole(role);
  }
  
  return cleanUrl;
}
