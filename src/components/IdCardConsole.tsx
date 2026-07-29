import React, { useState, useEffect, useRef } from 'react';
import { 
  IdCard, Printer, Download, Upload, Plus, Trash2, Save, Undo, 
  Search, Check, Sparkles, Sliders, Palette, Eye, Layout, FileText, 
  BookOpen, CheckSquare, Square, RefreshCcw, Image as ImageIcon, FileCode
} from 'lucide-react';
import { getUserPhoto } from '../lib/avatars';

// @ts-ignore
import logoPpvpa from '../assets/images/logo_ppvpa_1783806650263.jpg';

interface User {
  id: string;
  username: string;
  nombreCompleto: string;
  role: string;
  correo: string;
  telefono: string;
  fotografia: string;
  cursoId?: string;
  password?: string;
  especialidad?: string;
  qrValue?: string;
}

interface Course {
  id: string;
  nombre: string;
}

interface CarnetTemplate {
  id: string;
  nombre: string;
  tipo: 'estudiante' | 'docente' | 'todos';
  imagenFondo: string; // Base64
  textColor: string;
  accentColor: string;
  esDefault: boolean;
  coords: {
    photoX: number; photoY: number; photoW: number; photoH: number;
    nameX: number; nameY: number;
    courseX: number; courseY: number;
    usernameX: number; usernameY: number;
    qrX: number; qrY: number; qrSize: number;
  };
}

interface IdCardConsoleProps {
  currentUser: any;
  users: any[];
  courses: Course[];
  showNotification: (message: string, type: 'success' | 'error') => void;
}

const roleMap: Record<string, string> = {
  admin: 'Administrador',
  director: 'Director',
  docente: 'Docente',
  estudiante: 'Estudiante',
  padre: 'Padre/Tutor',
  registro: 'Registro',
  orientacion: 'Orientación'
};

function getAutomaticUsername(nombreCompleto: string): string {
  if (!nombreCompleto) return 'usuario';
  const cleanName = nombreCompleto.trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'usuario';
  if (parts.length === 1) return parts[0].toLowerCase();
  
  const firstInitial = parts[0].charAt(0).toUpperCase();
  const lastPart = parts[parts.length - 1];
  const capitalizedLast = lastPart.charAt(0).toUpperCase() + lastPart.slice(1).toLowerCase();
  
  return `${firstInitial}. ${capitalizedLast}`;
}

export default function IdCardConsole({ currentUser, users, courses, showNotification }: IdCardConsoleProps) {
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [previewUser, setPreviewUser] = useState<User | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'single' | 'sheet' | 'templates'>('single');
  
  // Search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('todos');
  
  // Templates state
  const [templates, setTemplates] = useState<CarnetTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('default');
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  
  // New template editor state
  const [newTplName, setNewTplName] = useState('');
  const [newTplType, setNewTplType] = useState<'estudiante' | 'docente' | 'todos'>('todos');
  const [newTplBg, setNewTplBg] = useState('');
  const [newTplTextColor, setNewTplTextColor] = useState('#5a2d1a');
  const [newTplAccentColor, setNewTplAccentColor] = useState('#d4af37');
  const [newTplIsDefault, setNewTplIsDefault] = useState(false);
  
  // Custom offsets
  const [coords, setCoords] = useState({
    photoX: 10, photoY: 30, photoW: 30, photoH: 35,
    nameX: 50, nameY: 42,
    courseX: 50, courseY: 52,
    usernameX: 50, usernameY: 62,
    qrX: 74, qrY: 30, qrSize: 20
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const printSheetRef = useRef<HTMLDivElement>(null);

  const [logoBase64, setLogoBase64] = useState<string>('');

  useEffect(() => {
    // Convert the static logo image to base64 so it can be fully embedded inside downloaded HTML/Word files
    fetch(logoPpvpa)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        return res.blob();
      })
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setLogoBase64(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch(err => {
        console.error('Error converting logo to base64:', err);
      });
  }, []);

  // Load templates on mount
  const fetchTemplates = () => {
    setLoadingTemplates(true);
    fetch('/api/carnet-templates')
      .then(res => res.json())
      .then(data => {
        setTemplates(data || []);
      })
      .catch(err => {
        console.error('Error fetching carnet templates:', err);
      })
      .finally(() => {
        setLoadingTemplates(false);
      });
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  // Filter all users based on search and selected role filter
  const eligibleUsers = users.filter(u => {
    const matchesSearch = u.nombreCompleto.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.username.toLowerCase().includes(searchQuery.toLowerCase());
    let matchesRole = false;
    if (roleFilter === 'todos') {
      matchesRole = true;
    } else if (roleFilter === 'personal') {
      matchesRole = u.role !== 'estudiante' && u.role !== 'docente';
    } else {
      matchesRole = u.role === roleFilter;
    }
    return matchesSearch && matchesRole;
  });

  const isManagement = ['admin', 'director', 'registro', 'orientacion', 'docente'].includes(currentUser.role);
  
  // Set first user as preview if none selected
  useEffect(() => {
    if (!previewUser) {
      if (isManagement) {
        if (eligibleUsers.length > 0) {
          setPreviewUser(eligibleUsers[0]);
        }
      } else {
        // If student, select self
        if (currentUser.role === 'estudiante') {
          const selfUser = users.find(u => u.id === currentUser.id);
          setPreviewUser(selfUser || currentUser);
        } else if (currentUser.role === 'padre') {
          // If parent, select first linked child
          if (currentUser.estudiantesVinculadosIds && currentUser.estudiantesVinculadosIds.length > 0) {
            const firstChild = users.find(u => u.id === currentUser.estudiantesVinculadosIds[0]);
            setPreviewUser(firstChild || null);
          } else {
            setPreviewUser(currentUser);
          }
        } else {
          setPreviewUser(currentUser);
        }
      }
    }
  }, [eligibleUsers, previewUser, isManagement, currentUser, users]);

  // Handle user select for bulk sheet
  const toggleSelectUser = (user: User) => {
    const isSelected = selectedUsers.some(u => u.id === user.id);
    if (isSelected) {
      setSelectedUsers(selectedUsers.filter(u => u.id !== user.id));
    } else {
      if (selectedUsers.length >= 6) {
        showNotification('El acta de carnets admite un máximo de 6 carnets por hoja de impresión.', 'error');
        return;
      }
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  // Select all or first 6 visible
  const selectFirst6 = () => {
    const first6 = eligibleUsers.slice(0, 6);
    setSelectedUsers(first6);
    showNotification(`Se han seleccionado los primeros ${first6.length} usuarios para el acta.`, 'success');
  };

  const clearSelection = () => {
    setSelectedUsers([]);
  };

  // File Upload to Base64
  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setNewTplBg(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Save Template
  const handleSaveTemplate = async () => {
    if (!newTplName) {
      showNotification('Por favor ingrese un nombre para el diseño/modelo.', 'error');
      return;
    }

    const payload = {
      template: {
        nombre: newTplName,
        tipo: newTplType,
        imagenFondo: newTplBg,
        textColor: newTplTextColor,
        accentColor: newTplAccentColor,
        esDefault: newTplIsDefault,
        coords: coords
      },
      creator: currentUser.username
    };

    try {
      const res = await fetch('/api/carnet-templates/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        showNotification('Diseño de carnet guardado correctamente.', 'success');
        fetchTemplates();
        // Reset form
        setNewTplName('');
        setNewTplBg('');
        setNewTplIsDefault(false);
      } else {
        showNotification(data.message || 'Error al guardar el diseño.', 'error');
      }
    } catch (e) {
      showNotification('Error de conexión con el servidor.', 'error');
    }
  };

  // Delete Template
  const handleDeleteTemplate = async (id: string) => {
    if (!window.confirm('¿Está seguro de que desea eliminar este modelo de carnet?')) return;
    
    try {
      const res = await fetch('/api/carnet-templates/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, modifier: currentUser.username })
      });
      const data = await res.json();
      if (data.success) {
        showNotification('Modelo eliminado con éxito.', 'success');
        if (selectedTemplateId === id) {
          setSelectedTemplateId('default');
        }
        fetchTemplates();
      } else {
        showNotification(data.message || 'Error al eliminar.', 'error');
      }
    } catch (e) {
      showNotification('Error al eliminar el modelo.', 'error');
    }
  };

  const getAbsolutePhotoUrl = (photo?: string, role?: string) => {
    const url = getUserPhoto(photo || '', role || 'estudiante');
    if (url.startsWith('http') || url.startsWith('data:')) {
      return url;
    }
    return window.location.origin + url;
  };

  const getAbsoluteLogoUrl = () => {
    if (logoBase64) {
      return logoBase64;
    }
    return logoPpvpa.startsWith('http') || logoPpvpa.startsWith('data:')
      ? logoPpvpa
      : window.location.origin + logoPpvpa;
  };

  const renderCardHtml = (user: User, isWord: boolean = false) => {
    const photoUrl = getAbsolutePhotoUrl(user.fotografia, user.role);
    const logoUrl = getAbsoluteLogoUrl();
    const verificationUrl = `${window.location.origin}/?id=${user.qrValue || user.id}`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(verificationUrl)}`;
    const courseName = getCourseName(user);
    const username = getAutomaticUsername(user.nombreCompleto);
    const tel = user.telefono || '809-555-0199';
    const roleText = roleMap[user.role] || user.role;

    if (activeTemplate && activeTemplate.imagenFondo) {
      const bgUrl = activeTemplate.imagenFondo.startsWith('http') || activeTemplate.imagenFondo.startsWith('data:')
        ? activeTemplate.imagenFondo
        : window.location.origin + activeTemplate.imagenFondo;

      const photoX = activeTemplate.coords?.photoX ?? 8;
      const photoY = activeTemplate.coords?.photoY ?? 30;
      const photoW = activeTemplate.coords?.photoW ?? 26;
      const photoH = activeTemplate.coords?.photoH ?? 38;

      const nameX = activeTemplate.coords?.nameX ?? 38;
      const nameY = activeTemplate.coords?.nameY ?? 40;

      const courseX = activeTemplate.coords?.courseX ?? 38;
      const courseY = activeTemplate.coords?.courseY ?? 54;

      const usernameX = activeTemplate.coords?.usernameX ?? 38;
      const usernameY = activeTemplate.coords?.usernameY ?? 68;

      const qrX = activeTemplate.coords?.qrX ?? 75;
      const qrY = activeTemplate.coords?.qrY ?? 30;
      const qrW = activeTemplate.coords?.qrSize ?? 18;
      const qrH = qrW * 1.5;

      const customTextColor = activeTemplate.textColor ?? '#5A2D1A';
      const customAccentColor = activeTemplate.accentColor ?? '#D4AF37';

      if (isWord) {
        return `
          <div style="width:320px;height:200px;position:relative;background-color:#FFFFFF;border:1px solid #CCCCCC;border-radius:12px;font-family:Arial,sans-serif;overflow:hidden;">
            <div style="position:absolute;left:${photoX}%;top:${photoY}%;width:${photoW}%;height:${photoH}%;border:2px solid ${customAccentColor};border-radius:6px;overflow:hidden;background-color:#FFFFFF;">
              <img src="${photoUrl}" style="width:100%;height:100%;object-fit:cover;" />
            </div>
            <div style="position:absolute;left:${nameX}%;top:${nameY}%;color:${customTextColor};font-size:11px;font-weight:bold;">
              <span style="font-size:8px;display:block;opacity:0.6;text-transform:uppercase;">Nombre:</span>
              <span>${user.nombreCompleto}</span>
            </div>
            <div style="position:absolute;left:${courseX}%;top:${courseY}%;color:${customTextColor};font-size:10px;font-weight:bold;">
              <span style="font-size:8px;display:block;opacity:0.6;text-transform:uppercase;">Curso/Especialidad:</span>
              <span>${courseName}</span>
            </div>
            <div style="position:absolute;left:${usernameX}%;top:${usernameY}%;color:${customTextColor};font-size:9px;font-family:monospace;">
              <span style="font-size:7.5px;display:block;opacity:0.6;text-transform:uppercase;font-family:Arial,sans-serif;">Usuario:</span>
              <span>${username}</span>
            </div>
            <div style="position:absolute;left:${qrX}%;top:${qrY}%;width:${qrW}%;height:${qrH}%;background-color:#FFFFFF;padding:2px;border:1px solid #CCCCCC;border-radius:4px;">
              <img src="${qrCodeUrl}" style="width:100%;height:100%;" />
            </div>
          </div>
        `;
      }

      return `
        <div style="width:320px;height:200px;position:relative;background-image:url('${bgUrl}');background-size:cover;background-position:center;background-color:#FFFFFF;border:1.5px solid #E5E7EB;border-radius:16px;box-shadow:0 10px 15px -3px rgba(0,0,0,0.1);font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
          <div style="position:absolute;left:${photoX}%;top:${photoY}%;width:${photoW}%;height:${photoH}%;border:2px solid ${customAccentColor};border-radius:10px;overflow:hidden;background-color:#FFFFFF;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);">
            <img src="${photoUrl}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <div style="position:absolute;left:${nameX}%;top:${nameY}%;color:${customTextColor};font-size:11px;font-weight:bold;text-align:left;line-height:1.2;">
            <span style="font-size:8px;font-weight:600;display:block;opacity:0.6;text-transform:uppercase;margin-bottom:1px;">Nombre:</span>
            <span>${user.nombreCompleto}</span>
          </div>
          <div style="position:absolute;left:${courseX}%;top:${courseY}%;color:${customTextColor};font-size:10px;font-weight:bold;text-align:left;line-height:1.2;">
            <span style="font-size:8px;font-weight:600;display:block;opacity:0.6;text-transform:uppercase;margin-bottom:1px;">Curso/Especialidad:</span>
            <span>${courseName}</span>
          </div>
          <div style="position:absolute;left:${usernameX}%;top:${usernameY}%;color:${customTextColor};font-size:9px;font-family:monospace;text-align:left;line-height:1.2;">
            <span style="font-size:7.5px;font-weight:600;display:block;opacity:0.6;text-transform:uppercase;margin-bottom:1px;font-family:sans-serif;">Usuario:</span>
            <span>${username}</span>
          </div>
          <div style="position:absolute;left:${qrX}%;top:${qrY}%;width:${qrW}%;height:${qrH}%;background-color:#FFFFFF;padding:4px;border:1px solid #E5E7EB;border-radius:8px;box-shadow:0 1px 2px rgba(0,0,0,0.05);display:flex;align-items:center;justify-content:center;max-width:65px;max-height:65px;">
            <img src="${qrCodeUrl}" style="width:100%;height:100%;object-fit:contain;" />
          </div>
        </div>
      `;
    }

    if (isWord) {
      return `
        <table border="0" cellpadding="0" cellspacing="0" style="width:320px;height:200px;background-color:#FFFFFF;border:1px solid #CCCCCC;border-radius:12px;font-family:Arial,sans-serif;overflow:hidden;">
          <tr>
            <td colspan="2" style="height:100px;background-color:#0D9488;padding:10px;vertical-align:top;">
              <table border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td style="color:#FFFFFF;font-weight:bold;font-size:12px;line-height:1.2;">
                    CARNET DE<br/><span style="font-size:15px;font-weight:900;">IDENTIFICACIÓN</span>
                  </td>
                  <td align="right" style="vertical-align:top;">
                    <img src="${logoUrl}" style="width:24px;height:24px;" /><br/>
                    <span style="font-size:5px;font-weight:bold;color:#FFFFFF;">PPVPA</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="width:100px;padding:10px;vertical-align:top;">
              <img src="${photoUrl}" style="width:80px;height:80px;border:3px solid #FFFFFF;border-radius:50%;margin-top:-40px;" />
              <div style="margin-top:10px;text-align:center;">
                <img src="${qrCodeUrl}" style="width:50px;height:50px;" />
              </div>
            </td>
            <td style="padding:10px;vertical-align:top;font-size:9px;color:#333333;line-height:1.4;">
              <span style="font-weight:bold;color:#666666;">Nombre:</span><br/>
              <span style="font-size:10px;font-weight:bold;color:#111111;">${user.nombreCompleto}</span><br/>
              <span style="font-weight:bold;color:#666666;">Rol:</span><br/>
              <span style="font-weight:bold;color:#0D9488;text-transform:capitalize;">${roleText}</span><br/>
              <span style="font-weight:bold;color:#666666;">Usuario:</span><br/>
              <span style="font-family:monospace;font-weight:bold;">${username}</span><br/>
              <span style="font-weight:bold;color:#666666;">Teléfono:</span><br/>
              <span>${tel}</span>
            </td>
          </tr>
        </table>
      `;
    }

    return `
      <div style="width:320px;height:200px;position:relative;background-color:#FFFFFF;border:1.5px solid #E5E7EB;border-radius:16px;box-shadow:0 10px 15px -3px rgba(0,0,0,0.1);font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;-webkit-print-color-adjust:exact;print-color-adjust:exact;">
        <div style="position:absolute;top:0;left:0;right:0;height:100px;background:linear-gradient(to right, #0D9488, #1E3A8A);overflow:hidden;">
          <svg style="position:absolute;inset:0;width:100%;height:100%;" viewBox="0 0 320 100" preserveAspectRatio="none">
            <polygon points="0,0 64,0 32,32" fill="#0D9488" opacity="0.85" />
            <polygon points="64,0 128,0 96,32" fill="#0F766E" opacity="0.9" />
            <polygon points="128,0 192,0 160,32" fill="#115E59" opacity="0.95" />
            <polygon points="192,0 256,0 224,32" fill="#1E3A8A" opacity="0.9" />
            <polygon points="256,0 320,0 288,32" fill="#172554" opacity="0.95" />
            <polygon points="0,0 0,48 32,32" fill="#00B48F" opacity="0.8" />
            <polygon points="0,48 64,48 32,32" fill="#0D9488" opacity="0.9" />
            <polygon points="64,48 128,48 96,32" fill="#115E59" opacity="0.85" />
            <polygon points="128,48 192,48 160,32" fill="#1D4ED8" opacity="0.8" />
            <polygon points="192,48 256,48 224,32" fill="#1E40AF" opacity="0.95" />
            <polygon points="256,48 320,48 288,32" fill="#1E3A8A" opacity="0.9" />
          </svg>
        </div>
        <div style="position:absolute;top:0;right:0;width:136px;height:38px;background-color:#FFFFFF;border-bottom-left-radius:12px;display:flex;align-items:center;padding:2px 6px;border-left:1px solid #E5E7EB;border-bottom:1px solid #E5E7EB;box-shadow:0 1px 2px rgba(0,0,0,0.05);z-index:10;">
          <img src="${logoUrl}" style="width:24px;height:24px;margin-right:6px;" />
          <div style="text-align:left;display:flex;flex-direction:column;line-height:1;">
            <span style="font-size:5px;font-weight:800;color:#1F2937;">POLITÉCNICO PROF.</span>
            <span style="font-size:5.5px;font-weight:800;color:#0D9488;">VÍCTOR PASCUAL</span>
            <span style="font-size:5.5px;font-weight:800;color:#1F2937;">AGÜERO</span>
          </div>
        </div>
        <div style="position:absolute;left:114px;top:36px;text-align:left;z-index:10;line-height:1;">
          <span style="font-size:8px;font-weight:500;letter-spacing:1px;color:#CCFBF1;text-transform:uppercase;">CARNET DE</span>
          <span style="font-size:14px;font-weight:800;color:#FFFFFF;text-transform:uppercase;margin-top:2px;display:block;">IDENTIFICACIÓN</span>
        </div>
        <div style="position:absolute;left:20px;top:15px;width:80px;height:80px;border-radius:50%;border:3px solid #FFFFFF;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);overflow:hidden;background-color:#F3F4F6;z-index:20;">
          <img src="${photoUrl}" style="width:100%;height:100%;object-fit:cover;" />
        </div>
        <div style="flex:1;"></div>
        <div style="position:absolute;left:30px;top:110px;width:60px;height:60px;background-color:#FFFFFF;border-radius:8px;padding:4px;border:1px solid #F3F4F6;box-shadow:0 1px 2px rgba(0,0,0,0.05);z-index:20;display:flex;align-items:center;justify-content:center;">
          <img src="${qrCodeUrl}" style="width:100%;height:100%;object-fit:contain;" />
        </div>
        <div style="position:absolute;left:114px;top:106px;width:188px;text-align:left;z-index:10;">
          <table border="0" cellpadding="0" cellspacing="0" style="width:100%;font-size:9px;color:#374151;border-collapse:collapse;">
            <tr style="height:15px;">
              <td style="font-weight:bold;color:#9CA3AF;width:45px;">Nombre</td>
              <td style="color:#9CA3AF;width:8px;">:</td>
              <td style="font-weight:800;color:#111827;font-size:${user.nombreCompleto.length > 20 ? '8.5px' : '9.5px'};">${user.nombreCompleto}</td>
            </tr>
            <tr style="height:15px;">
              <td style="font-weight:bold;color:#9CA3AF;">Rol</td>
              <td style="color:#9CA3AF;">:</td>
              <td style="font-weight:bold;color:#0F766E;text-transform:capitalize;">${roleText}</td>
            </tr>
            <tr style="height:15px;">
              <td style="font-weight:bold;color:#9CA3AF;">Usuario</td>
              <td style="color:#9CA3AF;">:</td>
              <td style="font-family:monospace;font-weight:bold;color:#1F2937;">${username}</td>
            </tr>
            <tr style="height:15px;">
              <td style="font-weight:bold;color:#9CA3AF;">Teléfono</td>
              <td style="color:#9CA3AF;">:</td>
              <td style="font-weight:bold;color:#1F2937;">${tel}</td>
            </tr>
          </table>
        </div>
        <div style="position:absolute;bottom:0;left:0;right:0;height:6px;background:linear-gradient(to right, #10B981, #0D9488);z-index:20;"></div>
      </div>
    `;
  };

  const handleExportSingleHtml = (user: User) => {
    const cardHtml = renderCardHtml(user);
    const fullPageHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Carnet Escolar - ${user.nombreCompleto}</title>
  <style>
    body {
      background-color: #f3f4f6;
      margin: 0;
      padding: 40px 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    .container {
      background-color: white;
      padding: 30px;
      border-radius: 20px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }
    .btn-print {
      background-color: #5A2D1A;
      color: white;
      border: none;
      padding: 10px 20px;
      font-weight: bold;
      font-size: 13px;
      border-radius: 10px;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 1px;
      transition: background-color 0.2s;
    }
    .btn-print:hover {
      background-color: #723c25;
    }
    @media print {
      body {
        background-color: white !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .no-print {
        display: none !important;
      }
      .container {
        box-shadow: none !important;
        padding: 0 !important;
        border-radius: 0 !important;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="no-print" style="text-align: center; margin-bottom: 10px;">
      <h2 style="margin: 0 0 5px 0; color: #5A2D1A;">Carnet Oficial Generado</h2>
      <p style="margin: 0 0 15px 0; font-size: 12px; color: #666;">Abra este archivo y presione el botón para imprimir o guardar como PDF.</p>
      <button onclick="window.print()" class="btn-print">🖨️ Imprimir Carnet</button>
    </div>
    ${cardHtml}
  </div>
</body>
</html>
    `;

    const blob = new Blob([fullPageHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Carnet_${user.nombreCompleto.replace(/\s+/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('¡Carnet exportado en HTML con éxito! Abra el archivo para imprimirlo o guardarlo.', 'success');
  };

  const handleExportSingleWord = (user: User) => {
    const cardHtml = renderCardHtml(user, true);
    const documentContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8">
    <title>Carnet Escolar - ${user.nombreCompleto}</title>
    <!--[if gte mso 9]>
    <xml>
      <w:WordDocument>
        <w:View>Print</w:View>
        <w:Zoom>100</w:Zoom>
      </w:WordDocument>
    </xml>
    <![endif]-->
    <style>
      body {
        font-family: Arial, sans-serif;
        padding: 20px;
      }
      .word-container {
        width: 320px;
        margin: 0 auto;
      }
    </style>
  </head>
  <body>
    <div class="word-container">
      <h3 style="color: #5A2D1A; text-align: center; font-size: 14px;">POLITÉCNICO PROF. VÍCTOR PASCUAL AGÜERO</h3>
      <p style="text-align: center; font-size: 10px; color: #666666; margin-top: -5px;">Credencial de Identificación Oficial</p>
      <br/>
      ${cardHtml}
      <br/>
      <p style="font-size: 8px; color: #999999; text-align: center;">Este carnet es un documento institucional válido para el acceso y registro automático en el centro educativo.</p>
    </div>
  </body>
</html>
    `;

    const blob = new Blob(['\ufeff' + documentContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Carnet_${user.nombreCompleto.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('¡Carnet exportado en Word (.doc) con éxito! Ábralo en Microsoft Word o Google Docs.', 'success');
  };

  const handleExportBatchHtml = () => {
    if (selectedUsers.length === 0) return;
    const cardsHtml = selectedUsers.map(user => `
      <div style="border: 1px solid #CCCCCC; padding: 10px; background-color: #FFFFFF; border-radius: 16px;">
        ${renderCardHtml(user)}
      </div>
    `).join('\n');

    const fullPageHtml = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Plancha de Carnets Oficiales - PPVPA</title>
  <style>
    body {
      background-color: #f3f4f6;
      margin: 0;
      padding: 40px 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    .header-bar {
      max-width: 800px;
      margin: 0 auto 30px auto;
      background-color: white;
      padding: 20px 30px;
      border-radius: 16px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.05);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(2, 320px);
      gap: 30px 40px;
      justify-content: center;
      max-width: 800px;
      margin: 0 auto;
    }
    .btn-print {
      background-color: #5A2D1A;
      color: white;
      border: none;
      padding: 12px 24px;
      font-weight: bold;
      font-size: 13px;
      border-radius: 10px;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 1px;
      box-shadow: 0 4px 6px rgba(90, 45, 26, 0.2);
    }
    .btn-print:hover {
      background-color: #723c25;
    }
    @media print {
      body {
        background-color: white !important;
        padding: 0 !important;
        margin: 0 !important;
      }
      .no-print {
        display: none !important;
      }
      .grid {
        gap: 40px 50px !important;
        padding-top: 1.5cm !important;
      }
    }
  </style>
</head>
<body>
  <div class="header-bar no-print">
    <div style="text-align: left;">
      <h2 style="margin: 0 0 5px 0; color: #5A2D1A; font-size: 18px;">Plancha de Carnets para Plastificar</h2>
      <p style="margin: 0; font-size: 11px; color: #666;">Configure la orientación en <b>Vertical</b>, tamaño <b>A4</b> o <b>Carta</b>, y active <b>"Imprimir imágenes de fondo"</b>.</p>
    </div>
    <button onclick="window.print()" class="btn-print">🖨️ Imprimir Plancha</button>
  </div>
  
  <div class="grid">
    ${cardsHtml}
  </div>
</body>
</html>
    `;

    const blob = new Blob([fullPageHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Plancha_Carnets_PPVPA_${selectedUsers.length}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('¡Plancha de carnets exportada en HTML con éxito!', 'success');
  };

  const handleExportBatchWord = () => {
    if (selectedUsers.length === 0) return;
    
    let tableRowsHtml = '';
    for (let i = 0; i < selectedUsers.length; i += 2) {
      const user1 = selectedUsers[i];
      const user2 = selectedUsers[i + 1];
      
      tableRowsHtml += `
        <tr>
          <td style="padding: 15px; vertical-align: top;">
            ${renderCardHtml(user1, true)}
          </td>
          <td style="padding: 15px; vertical-align: top;">
            ${user2 ? renderCardHtml(user2, true) : ''}
          </td>
        </tr>
      `;
    }

    const documentContent = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8">
    <title>Acta de Carnets Oficiales - PPVPA</title>
    <!--[if gte mso 9]>
    <xml>
      <w:WordDocument>
        <w:View>Print</w:View>
        <w:Zoom>100</w:Zoom>
      </w:WordDocument>
    </xml>
    <![endif]-->
    <style>
      body {
        font-family: Arial, sans-serif;
        padding: 20px;
      }
    </style>
  </head>
  <body>
    <div style="max-width: 700px; margin: 0 auto; text-align: center;">
      <h2 style="color: #5A2D1A; font-size: 16px; margin-bottom: 5px;">POLITÉCNICO PROFESOR VÍCTOR PASCUAL AGÜERO</h2>
      <p style="font-size: 11px; color: #555555; margin-top: 0; margin-bottom: 20px;">Plancha de Credenciales Oficiales de Estudiantes y Personal</p>
      
      <table border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto; border-collapse: collapse;">
        ${tableRowsHtml}
      </table>
    </div>
  </body>
</html>
    `;

    const blob = new Blob(['\ufeff' + documentContent], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Plancha_Carnets_PPVPA_${selectedUsers.length}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showNotification('¡Plancha de carnets exportada en Word (.doc) con éxito!', 'success');
  };

  // Trigger Print Dialog
  const handlePrint = () => {
    window.print();
  };

  // Resolve Course name
  const getCourseName = (user: User) => {
    if (user.role === 'docente') {
      return user.especialidad || 'Cuerpo Docente';
    }
    if (user.role === 'admin') return 'Administración';
    if (user.role === 'director') return 'Dirección / Rectoría';
    if (user.role === 'registro') return 'Registro Académico';
    if (user.role === 'orientacion') return 'Orientación Educativa';
    if (user.role === 'padre') return 'Padre / Tutor';
    if (!user.cursoId) return 'Institución';
    const c = courses.find(course => course.id === user.cursoId);
    return c ? c.nombre : 'Curso N/A';
  };

  // Get active template
  const getActiveTemplate = () => {
    if (selectedTemplateId === 'default') return null;
    return templates.find(t => t.id === selectedTemplateId) || null;
  };

  const activeTemplate = getActiveTemplate();

  return (
    <div className="space-y-6 font-sans text-neutral-100">
      <div className="no-print space-y-6">
        {!isManagement ? (
          <div className="space-y-6 max-w-4xl mx-auto">
            {/* Banner */}
            <div className="bg-neutral-900 border border-neutral-800/80 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <IdCard className="w-40 h-40 text-[#D4AF37]" />
              </div>
              <div className="max-w-2xl space-y-2 relative animate-fade-in">
                <span className="px-3 py-1 bg-[#5A2D1A]/50 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest rounded-full">
                  Credencial Digital Escolar
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                  {currentUser.role === 'padre' ? 'Credencial de mis Hijos' : 'Mi Carnet Escolar Oficial'}
                </h2>
                <p className="text-xs text-neutral-400 font-light leading-relaxed">
                  Consulte su credencial oficial del Politécnico Profesor Víctor Pascual Agüero. Puede presentar el código QR en el lector del centro educativo o descargar/imprimir el carnet.
                </p>
              </div>
            </div>

            {/* Parent child switcher */}
            {currentUser.role === 'padre' && currentUser.estudiantesVinculadosIds && currentUser.estudiantesVinculadosIds.length > 1 && (
              <div className="bg-neutral-900/40 p-4 rounded-2xl border border-neutral-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <span className="text-xs font-semibold text-neutral-400">Seleccionar credencial del hijo(a):</span>
                <div className="flex gap-2 flex-wrap justify-center">
                  {currentUser.estudiantesVinculadosIds.map(childId => {
                    const child = users.find(u => u.id === childId);
                    if (!child) return null;
                    const active = previewUser?.id === childId;
                    return (
                      <button
                        key={childId}
                        onClick={() => setPreviewUser(child)}
                        className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all ${
                          active 
                            ? 'bg-[#5A2D1A] border-[#D4AF37]/40 text-white shadow-md' 
                            : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {child.nombreCompleto}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Single Card Workspace */}
            <div className="bg-neutral-900/60 border border-neutral-800/80 p-6 sm:p-10 rounded-2xl flex flex-col items-center justify-center space-y-8 animate-fade-in">
              {previewUser ? (
                <div className="flex flex-col md:flex-row gap-8 items-center justify-center w-full max-w-2xl">
                  {/* Responsive Container to prevent overflow on ultra small devices */}
                  <div className="relative overflow-visible p-2 shrink-0 w-full max-w-[340px] flex justify-center">
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 bg-[#5A2D1A] border border-[#D4AF37]/40 text-[#D4AF37] font-mono text-[9px] font-bold px-2.5 py-1 rounded-full z-10 shadow-md uppercase tracking-wider">
                      CREDENCIAL OFICIAL
                    </span>
                    <div className="transform scale-[0.85] xs:scale-[0.9] sm:scale-100 origin-center transition-transform">
                      <IdCardRenderer user={previewUser} template={activeTemplate} courseName={getCourseName(previewUser)} />
                    </div>
                  </div>

                  {/* Informational Guidelines & Action button */}
                  <div className="space-y-5 text-left flex-1 min-w-0 w-full">
                    <div className="space-y-2">
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Detalles de Credencial</h4>
                      <div className="space-y-2 text-xs text-neutral-400 font-light border-t border-neutral-800/60 pt-2">
                        <p><strong className="text-neutral-300">Identidad:</strong> {previewUser.nombreCompleto}</p>
                        <p><strong className="text-neutral-300">Rol:</strong> <span className="capitalize">{roleMap[previewUser.role] || previewUser.role}</span></p>
                        <p><strong className="text-neutral-300">Especialidad/Curso:</strong> {getCourseName(previewUser)}</p>
                        <p><strong className="text-neutral-300">Usuario Digital:</strong> <span className="font-mono bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-800 text-[#D4AF37] font-bold">{getAutomaticUsername(previewUser.nombreCompleto)}</span></p>
                      </div>
                    </div>

                    <div className="p-4 bg-neutral-950 rounded-xl border border-neutral-800/60 space-y-1">
                      <div className="text-[10px] font-bold text-[#D4AF37] uppercase font-mono tracking-wider">Código QR de Escaneo</div>
                      <p className="text-[10px] text-neutral-400 leading-normal font-light">
                        Presente este carnet digital en el lector de la entrada del centro educativo para registrar su asistencia automática, o escanéelo para verificar su estatus.
                      </p>
                    </div>

                    <button
                      onClick={handlePrint}
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-bold text-xs rounded-xl shadow-md transition-all duration-300 hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4.5 h-4.5" />
                      <span>Imprimir o Guardar PDF</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleExportSingleHtml(previewUser)}
                        className="py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 font-semibold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        <FileCode className="w-3.5 h-3.5 text-blue-400" />
                        <span>Exportar HTML</span>
                      </button>
                      <button
                        onClick={() => handleExportSingleWord(previewUser)}
                        className="py-2.5 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 font-semibold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Exportar Word</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-neutral-500 text-xs font-light">
                  No se pudo cargar la credencial. Por favor, contacte a administración.
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Tab Header Banner */}
            <div className="bg-neutral-900 border border-neutral-800/80 rounded-3xl p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                <IdCard className="w-40 h-40 text-[#D4AF37]" />
              </div>
        <div className="max-w-2xl space-y-2 relative">
          <span className="px-3 py-1 bg-[#5A2D1A]/50 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] font-bold uppercase tracking-widest rounded-full">
            Consola del Administrador
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Generador de Carnets Educativos & Credenciales
          </h2>
          <p className="text-xs text-neutral-400 font-light leading-relaxed">
            Gestione plantillas oficiales de identificación y genere carnets individuales o en actas de impresión de hasta 6 unidades. Cada carnet incluye un código QR que enlaza de manera segura a las credenciales del portal del estudiante o docente.
          </p>
        </div>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: User list, search, and selection */}
        <div className="lg:col-span-4 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl flex flex-col lg:h-[700px] h-[450px] overflow-hidden">
          
          {/* Header Search Box */}
          <div className="p-4 border-b border-neutral-800/80 space-y-3 shrink-0">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Miembros del Centro
              </h3>
              <button
                onClick={() => {
                  const selfUser = users.find(u => u.id === currentUser.id);
                  if (selfUser) setPreviewUser(selfUser);
                }}
                className="text-[9px] font-bold text-teal-400 hover:text-teal-300 uppercase tracking-wider flex items-center gap-1 transition-colors"
                title="Ver mi credencial personal"
              >
                <Sparkles className="w-3 h-3" />
                <span>Mi Carnet</span>
              </button>
            </div>

            {/* Role Filter tabs */}
            <div className="grid grid-cols-4 gap-1 bg-neutral-950 p-1 rounded-xl">
              <button
                onClick={() => setRoleFilter('todos')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-colors truncate ${
                  roleFilter === 'todos' ? 'bg-[#5A2D1A] text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Todos
              </button>
              <button
                onClick={() => setRoleFilter('estudiante')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-colors truncate ${
                  roleFilter === 'estudiante' ? 'bg-[#5A2D1A] text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Estudiantes
              </button>
              <button
                onClick={() => setRoleFilter('docente')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-colors truncate ${
                  roleFilter === 'docente' ? 'bg-[#5A2D1A] text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Maestros
              </button>
              <button
                onClick={() => setRoleFilter('personal')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-colors truncate ${
                  roleFilter === 'personal' ? 'bg-[#5A2D1A] text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                Personal
              </button>
            </div>

            {/* Input search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre o usuario..."
                className="w-full bg-neutral-950 text-xs border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]/40 font-light"
              />
            </div>

            {/* Quick Actions */}
            <div className="flex justify-between items-center text-[10px] text-neutral-400">
              <span>Seleccionados para Acta: <strong>{selectedUsers.length} / 6</strong></span>
              <div className="flex gap-2">
                <button 
                  onClick={selectFirst6} 
                  className="hover:text-[#D4AF37] font-semibold transition-colors"
                >
                  Elegir 6
                </button>
                <span>•</span>
                <button 
                  onClick={clearSelection} 
                  className="hover:text-red-400 font-semibold transition-colors"
                >
                  Limpiar
                </button>
              </div>
            </div>
          </div>

          {/* Users List Scrollable area */}
          <div className="flex-1 overflow-y-auto divide-y divide-neutral-800/40 p-2 space-y-1">
            {eligibleUsers.length === 0 ? (
              <div className="text-center py-16 text-neutral-500 text-xs font-light">
                No se encontraron usuarios elegibles.
              </div>
            ) : (
              eligibleUsers.map((user) => {
                const isSelected = selectedUsers.some(u => u.id === user.id);
                const isCurrentPreview = previewUser?.id === user.id;

                return (
                  <div
                    key={user.id}
                    className={`p-2.5 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      isCurrentPreview ? 'bg-[#5A2D1A]/10 border border-[#5A2D1A]/40' : 'hover:bg-neutral-800/20'
                    }`}
                    onClick={() => setPreviewUser(user)}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Checkbox for Bulk print */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectUser(user);
                        }}
                        className="p-1 hover:bg-neutral-800 rounded-lg text-neutral-500 hover:text-white transition-colors"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-[#D4AF37]" />
                        ) : (
                          <Square className="w-4 h-4 text-neutral-600" />
                        )}
                      </button>

                      {/* Photo */}
                      <img
                        src={getUserPhoto(user.fotografia, user.role)}
                        alt={user.nombreCompleto}
                        className="w-8 h-8 rounded-full object-cover border border-neutral-700/50"
                        referrerPolicy="no-referrer"
                      />

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{user.nombreCompleto}</p>
                        <p className="text-[10px] text-neutral-400 flex items-center gap-1">
                          <span className="font-mono text-[#D4AF37] font-semibold">{getAutomaticUsername(user.nombreCompleto)}</span>
                          <span>•</span>
                          <span className="truncate">{getCourseName(user)}</span>
                        </p>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase shrink-0 font-mono ${
                      user.role === 'estudiante' 
                        ? 'bg-[#5A2D1A]/30 text-[#D4AF37]' 
                        : user.role === 'docente'
                        ? 'bg-amber-400/10 text-amber-400'
                        : user.role === 'admin'
                        ? 'bg-red-400/10 text-red-400'
                        : user.role === 'director'
                        ? 'bg-purple-400/10 text-purple-400'
                        : 'bg-blue-400/10 text-blue-400'
                    }`}>
                      {user.role === 'estudiante' ? 'Est.' : user.role === 'docente' ? 'Maes.' : user.role === 'admin' ? 'Adm.' : user.role === 'director' ? 'Dir.' : 'Pers.'}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Workspaces */}
        <div className="lg:col-span-8 flex flex-col space-y-6">
          
          {/* Workspaces Sub-Tabs */}
          <div className="flex border-b border-neutral-800 gap-1 sm:gap-2">
            <button
              onClick={() => setActiveSubTab('single')}
              className={`pb-3 px-3 sm:px-4 text-xs font-bold tracking-wider uppercase border-b-2 transition-all flex items-center gap-1.5 ${
                activeSubTab === 'single'
                  ? 'border-[#D4AF37] text-white'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>Carnet Único</span>
            </button>
            <button
              onClick={() => setActiveSubTab('sheet')}
              className={`pb-3 px-3 sm:px-4 text-xs font-bold tracking-wider uppercase border-b-2 transition-all flex items-center gap-1.5 ${
                activeSubTab === 'sheet'
                  ? 'border-[#D4AF37] text-white'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Printer className="w-4 h-4" />
              <span>Acta de Impresión ({selectedUsers.length})</span>
            </button>
            <button
              onClick={() => setActiveSubTab('templates')}
              className={`pb-3 px-3 sm:px-4 text-xs font-bold tracking-wider uppercase border-b-2 transition-all flex items-center gap-1.5 ${
                activeSubTab === 'templates'
                  ? 'border-[#D4AF37] text-white'
                  : 'border-transparent text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <Palette className="w-4 h-4" />
              <span>Modelos y Diseños</span>
            </button>
          </div>

          {/* TAB CONTENT: Single Carnet Preview */}
          {activeSubTab === 'single' && (
            <div className="space-y-6 bg-neutral-900/60 border border-neutral-800/80 p-6 rounded-2xl">
              
              {/* Template selection row */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-800 pb-4">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-[#D4AF37]" />
                    Estilo de Impresión
                  </h4>
                  <p className="text-[11px] text-neutral-400 font-light">
                    Seleccione la plantilla de diseño para renderizar y posicionar los datos.
                  </p>
                </div>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="bg-neutral-950 text-xs border border-neutral-800 rounded-xl px-3 py-2 text-neutral-200 focus:outline-none focus:border-[#D4AF37]/40 font-semibold"
                >
                  <option value="default">Diseño Oficial Politécnico Víctor Pascual Agüero</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.nombre} ({t.tipo === 'todos' ? 'Est./Doc.' : t.tipo === 'estudiante' ? 'Solo Estudiantes' : 'Solo Docentes'})</option>
                  ))}
                </select>
              </div>

              {previewUser ? (
                <div className="flex flex-col md:flex-row gap-8 items-center justify-center py-6">
                  
                  {/* Dynamic Carnet Element */}
                  <div className="relative">
                    <span className="absolute -top-3 left-4 bg-[#5A2D1A] border border-[#D4AF37]/40 text-[#D4AF37] font-mono text-[9px] font-bold px-2 py-0.5 rounded-full z-10 shadow-md">
                      FRENTE DEL CARNET
                    </span>
                    <IdCardRenderer user={previewUser} template={activeTemplate} courseName={getCourseName(previewUser)} />
                  </div>

                  {/* Informational Guidelines & Action button */}
                  <div className="space-y-5 max-w-sm">
                    <div className="space-y-2 text-left">
                      <h4 className="text-sm font-bold text-white">Información del Carnet</h4>
                      <div className="space-y-1.5 text-xs text-neutral-400 font-light">
                        <p><strong>Identidad:</strong> {previewUser.nombreCompleto}</p>
                        <p><strong>Usuario:</strong> {previewUser.username}</p>
                        <p><strong>Curso/Especialidad:</strong> {getCourseName(previewUser)}</p>
                        {previewUser.correo && <p><strong>Correo:</strong> {previewUser.correo}</p>}
                        {previewUser.telefono && <p><strong>Teléfono:</strong> {previewUser.telefono}</p>}
                      </div>
                    </div>

                    <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800/60 text-left space-y-1">
                      <div className="text-[10px] font-bold text-[#D4AF37] uppercase font-mono tracking-wider">Código QR de Enlace</div>
                      <p className="text-[10px] text-neutral-400 leading-normal font-light">
                        El código QR contiene un link directo cifrado que despliega la credencial y contraseña del estudiante. Pruebe a escanearlo con la cámara de su teléfono móvil.
                      </p>
                    </div>

                    <button
                      onClick={handlePrint}
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-neutral-950 font-bold text-xs rounded-xl shadow-md transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4.5 h-4.5" />
                      <span>Imprimir Carnet Actual</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleExportSingleHtml(previewUser)}
                        className="py-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-300 font-semibold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        <FileCode className="w-3.5 h-3.5 text-blue-400" />
                        <span>Exportar HTML</span>
                      </button>
                      <button
                        onClick={() => handleExportSingleWord(previewUser)}
                        className="py-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 text-neutral-300 font-semibold text-[10px] uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Exportar Word</span>
                      </button>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-20 text-neutral-500 text-xs font-light">
                  Seleccione un estudiante o docente en la lista de la izquierda para previsualizar.
                </div>
              )}

            </div>
          )}

          {/* TAB CONTENT: Bulk Print Sheet */}
          {activeSubTab === 'sheet' && (
            <div className="space-y-6 bg-neutral-900/60 border border-neutral-800/80 p-6 rounded-2xl">
              
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-neutral-800 pb-4">
                <div className="space-y-1 text-left">
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Layout className="w-4 h-4 text-[#D4AF37]" />
                    Maquetación del Acta de Carnets (Máximo 6)
                  </h4>
                  <p className="text-[11px] text-neutral-400 font-light">
                    Los carnets seleccionados se ordenarán en una cuadrícula lista para impresión A4, recorte y plastificación.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handlePrint}
                    disabled={selectedUsers.length === 0}
                    className="px-4 py-2 bg-[#5A2D1A] hover:bg-[#5A2D1A]/80 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Imprimir Acta (PDF)</span>
                  </button>
                  <button
                    onClick={handleExportBatchHtml}
                    disabled={selectedUsers.length === 0}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-blue-400 font-bold text-xs rounded-xl border border-neutral-800 shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FileCode className="w-4 h-4" />
                    <span>Exportar Plancha (HTML)</span>
                  </button>
                  <button
                    onClick={handleExportBatchWord}
                    disabled={selectedUsers.length === 0}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-indigo-400 font-bold text-xs rounded-xl border border-neutral-800 shadow-md transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Exportar Plancha (Word)</span>
                  </button>
                </div>
              </div>

              {selectedUsers.length === 0 ? (
                <div className="text-center py-24 text-neutral-500 space-y-3">
                  <IdCard className="w-12 h-12 text-neutral-700 mx-auto animate-pulse" />
                  <p className="text-xs font-light max-w-sm mx-auto">
                    Aún no ha seleccionado estudiantes para el acta de impresión. Marque la casilla <CheckSquare className="w-4.5 h-4.5 inline text-[#D4AF37]" /> al lado de los usuarios en la lista de la izquierda para agregarlos.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Grid Preview */}
                  <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-800/80 overflow-x-auto">
                    <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-widest text-center mb-4">
                      VISTA PREVIA DE HOJA DE IMPRESIÓN (CUADRÍCULA {selectedUsers.length} CARNETS)
                    </p>
                    
                    {/* The grid sheet representing print format */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 justify-items-center max-w-2xl mx-auto p-4 bg-white rounded-xl shadow-inner border border-neutral-200">
                      {selectedUsers.map((user) => (
                        <div key={user.id} className="transform scale-[0.85] sm:scale-95 origin-center my-1">
                          <IdCardRenderer user={user} template={activeTemplate} courseName={getCourseName(user)} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 bg-neutral-900 border border-neutral-800/80 rounded-xl text-left text-xs text-neutral-400 space-y-1">
                    <span className="font-semibold text-white">💡 Consejo de impresión:</span>
                    <p className="font-light">
                      Al presionar "Imprimir Acta (PDF)", configure el tamaño de papel en <strong className="text-white">A4 o Carta</strong>, orientación <strong className="text-white">Vertical</strong> y active la opción "Imprimir imágenes de fondo" en la configuración avanzada de su navegador para asegurar que los diseños de fondo personalizados salgan perfectos.
                    </p>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* TAB CONTENT: Templates and designs creator */}
          {activeSubTab === 'templates' && (
            <div className="space-y-8 bg-neutral-900/60 border border-neutral-800/80 p-6 rounded-2xl">
              
              {/* Creator form */}
              <div className="space-y-6 text-left">
                <div className="border-b border-neutral-800 pb-3">
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Plus className="w-4.5 h-4.5 text-[#D4AF37]" />
                    Añadir Nuevo Modelo de Carnet
                  </h4>
                  <p className="text-[11px] text-neutral-400 font-light">
                    Suba una imagen de fondo (tamaño recomendado: 320x200px o ratio similar) y configure el formato.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left fields */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-300 font-semibold block">Nombre del Modelo</label>
                      <input
                        type="text"
                        value={newTplName}
                        onChange={(e) => setNewTplName(e.target.value)}
                        placeholder="Ej. Modelo Oficial Estudiantes 2026"
                        className="w-full bg-neutral-950 text-xs border border-neutral-800 rounded-xl px-4 py-2.5 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]/40"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs text-neutral-300 font-semibold block">Aplicable a</label>
                        <select
                          value={newTplType}
                          onChange={(e) => setNewTplType(e.target.value as any)}
                          className="w-full bg-neutral-950 text-xs border border-neutral-800 rounded-xl px-3 py-2.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]/40 font-semibold"
                        >
                          <option value="todos">Todos</option>
                          <option value="estudiante">Estudiantes</option>
                          <option value="docente">Docentes</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-xs text-neutral-300 font-semibold block">Color de Texto</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={newTplTextColor}
                            onChange={(e) => setNewTplTextColor(e.target.value)}
                            className="bg-transparent border-0 w-8 h-8 cursor-pointer rounded-lg overflow-hidden shrink-0"
                          />
                          <input
                            type="text"
                            value={newTplTextColor}
                            onChange={(e) => setNewTplTextColor(e.target.value)}
                            className="bg-neutral-950 text-xs border border-neutral-800 rounded-xl px-3 py-1 w-20 text-neutral-300 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-xs text-neutral-300 font-semibold block">Color de Acento</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={newTplAccentColor}
                            onChange={(e) => setNewTplAccentColor(e.target.value)}
                            className="bg-transparent border-0 w-8 h-8 cursor-pointer rounded-lg overflow-hidden shrink-0"
                          />
                          <input
                            type="text"
                            value={newTplAccentColor}
                            onChange={(e) => setNewTplAccentColor(e.target.value)}
                            className="bg-neutral-950 text-xs border border-neutral-800 rounded-xl px-3 py-1 w-20 text-neutral-300 font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 flex items-center pt-5">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newTplIsDefault}
                            onChange={(e) => setNewTplIsDefault(e.target.checked)}
                            className="rounded border-neutral-800 text-[#5A2D1A] focus:ring-[#5A2D1A]"
                          />
                          <span className="text-xs text-neutral-300 font-light">Usar por defecto</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-neutral-300 font-semibold block">Imagen de Fondo (Background)</label>
                      <div className="flex gap-2">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleBgUpload}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 py-2.5 bg-neutral-950 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs text-neutral-300 rounded-xl font-medium transition-all flex items-center justify-center gap-2"
                        >
                          <Upload className="w-4 h-4 text-[#D4AF37]" />
                          <span>{newTplBg ? 'Cambiar Imagen' : 'Seleccionar Archivo'}</span>
                        </button>
                        {newTplBg && (
                          <button
                            type="button"
                            onClick={() => setNewTplBg('')}
                            className="px-3 bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 rounded-xl text-xs transition-colors"
                          >
                            Quitar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right preview with coordinates editor */}
                  <div className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800/80 space-y-4">
                    <span className="text-[10px] font-bold text-neutral-400 font-mono uppercase tracking-widest block">
                      Alineación y Posición de Datos (Escribir en líneas)
                    </span>

                    <div className="space-y-3.5 text-xs">
                      {/* Photo X/Y */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-400">
                          <span>Posición Fotografía (X / Y %):</span>
                          <span className="font-mono text-[#D4AF37]">{coords.photoX}% , {coords.photoY}%</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.photoX}
                            onChange={(e) => setCoords({ ...coords, photoX: parseInt(e.target.value) })}
                            className="w-full accent-[#D4AF37]"
                          />
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.photoY}
                            onChange={(e) => setCoords({ ...coords, photoY: parseInt(e.target.value) })}
                            className="w-full accent-[#5A2D1A]"
                          />
                        </div>
                      </div>

                      {/* Name X/Y */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-400">
                          <span>Posición Nombre (X / Y %):</span>
                          <span className="font-mono text-[#D4AF37]">{coords.nameX}% , {coords.nameY}%</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.nameX}
                            onChange={(e) => setCoords({ ...coords, nameX: parseInt(e.target.value) })}
                            className="w-full accent-[#D4AF37]"
                          />
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.nameY}
                            onChange={(e) => setCoords({ ...coords, nameY: parseInt(e.target.value) })}
                            className="w-full accent-[#5A2D1A]"
                          />
                        </div>
                      </div>

                      {/* Course X/Y */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-400">
                          <span>Posición Curso/Grado (X / Y %):</span>
                          <span className="font-mono text-[#D4AF37]">{coords.courseX}% , {coords.courseY}%</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.courseX}
                            onChange={(e) => setCoords({ ...coords, courseX: parseInt(e.target.value) })}
                            className="w-full accent-[#D4AF37]"
                          />
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.courseY}
                            onChange={(e) => setCoords({ ...coords, courseY: parseInt(e.target.value) })}
                            className="w-full accent-[#5A2D1A]"
                          />
                        </div>
                      </div>

                      {/* Username X/Y */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-400">
                          <span>Posición Nombre Usuario (X / Y %):</span>
                          <span className="font-mono text-[#D4AF37]">{coords.usernameX}% , {coords.usernameY}%</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.usernameX}
                            onChange={(e) => setCoords({ ...coords, usernameX: parseInt(e.target.value) })}
                            className="w-full accent-[#D4AF37]"
                          />
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.usernameY}
                            onChange={(e) => setCoords({ ...coords, usernameY: parseInt(e.target.value) })}
                            className="w-full accent-[#5A2D1A]"
                          />
                        </div>
                      </div>

                      {/* QR X/Y */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-neutral-400">
                          <span>Posición Código QR (X / Y %):</span>
                          <span className="font-mono text-[#D4AF37]">{coords.qrX}% , {coords.qrY}%</span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.qrX}
                            onChange={(e) => setCoords({ ...coords, qrX: parseInt(e.target.value) })}
                            className="w-full accent-[#D4AF37]"
                          />
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={coords.qrY}
                            onChange={(e) => setCoords({ ...coords, qrY: parseInt(e.target.value) })}
                            className="w-full accent-[#5A2D1A]"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-neutral-800">
                  <button
                    onClick={handleSaveTemplate}
                    className="px-6 py-2.5 bg-[#5A2D1A] hover:bg-[#5A2D1A]/80 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                  >
                    <Save className="w-4.5 h-4.5 text-[#D4AF37]" />
                    <span>Guardar Modelo de Carnet</span>
                  </button>
                </div>
              </div>

              {/* Models List */}
              <div className="space-y-4 pt-4 border-t border-neutral-800/80 text-left">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Modelos de Diseños Cargados ({templates.length})
                </h4>

                {templates.length === 0 ? (
                  <div className="text-center py-12 text-neutral-500 text-xs font-light">
                    No hay modelos cargados adicionales. Utilizando diseño predeterminado del Politécnico.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {templates.map((tpl) => (
                      <div key={tpl.id} className="bg-neutral-950 p-4 rounded-xl border border-neutral-800/80 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          {tpl.imagenFondo ? (
                            <img src={tpl.imagenFondo} alt={tpl.nombre} className="w-14 h-9 object-cover rounded border border-neutral-800" />
                          ) : (
                            <div className="w-14 h-9 bg-neutral-900 border border-neutral-800 rounded flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 text-neutral-600" />
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-bold text-white flex items-center gap-1.5">
                              {tpl.nombre}
                              {tpl.esDefault && <span className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] px-1 text-[8px] font-bold rounded">DEFAULT</span>}
                            </p>
                            <p className="text-[10px] text-neutral-400 capitalize">
                              Aplicable: {tpl.tipo === 'todos' ? 'Estudiantes y Maestros' : tpl.tipo}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteTemplate(tpl.id)}
                          className="p-1.5 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 text-neutral-400 hover:text-red-400 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

          </div>
          </div>
          </div>
        )}
      </div>

      {/* HIDDEN PRINT PORTAL FOR EXTREMELY PRECISION BROWSER PRINT LAYOUT */}
      <div id="carnet-print-portal" className="hidden print:block fixed inset-0 bg-white text-neutral-900 z-[9999] overflow-y-auto p-0 m-0">
        <style>{`
          @media print {
            body {
              background-color: white !important;
              color: black !important;
            }
            .no-print, header, nav, footer, sidebar, button, .sidebar-class, .print\\:hidden {
              display: none !important;
            }
            @page {
              size: auto;
              margin: 1.2cm;
            }
          }
        `}</style>
        
        {activeSubTab === 'sheet' && selectedUsers.length > 0 ? (
          <div className="flex flex-col items-center justify-center min-h-screen bg-white py-12">
            <h1 className="text-xl font-bold font-sans text-[#5A2D1A] mb-8 text-center uppercase tracking-wider border-b-2 border-[#D4AF37] pb-2">
              Politécnico Profesor Víctor Pascual Agüero
              <span className="block text-xs font-normal text-neutral-500 mt-1 capitalize">Acta de carnets oficiales para plastificar</span>
            </h1>

            {/* Structured A4 layout grid for 6 cards */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-12 justify-items-center max-w-[21cm] mx-auto p-4 bg-white">
              {selectedUsers.map((user) => (
                <div key={user.id} className="border border-neutral-300 p-1 bg-neutral-50 rounded-2xl shadow-sm">
                  <IdCardRenderer user={user} template={activeTemplate} courseName={getCourseName(user)} />
                </div>
              ))}
            </div>
          </div>
        ) : previewUser ? (
          <div className="flex flex-col items-center justify-center min-h-screen bg-white">
            <div className="border border-neutral-300 p-2 bg-neutral-50 rounded-2xl shadow-md">
              <IdCardRenderer user={previewUser} template={activeTemplate} courseName={getCourseName(previewUser)} />
            </div>
          </div>
        ) : null}
      </div>

    </div>
  );
}

/* ========================================================== */
/* SUB-COMPONENT: ID CARD RENDERER                           */
/* ========================================================== */
interface IdCardRendererProps {
  user: User;
  template: CarnetTemplate | null;
  courseName: string;
}

function IdCardRenderer({ user, template, courseName }: IdCardRendererProps) {
  // Generate public scan link pointing to verified credentials view
  const verificationUrl = `${window.location.origin}/?id=${user.qrValue || user.id}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(verificationUrl)}`;

  // Default coordinate variables
  const photoX = template?.coords?.photoX ?? 8;
  const photoY = template?.coords?.photoY ?? 30;
  const photoW = template?.coords?.photoW ?? 26;
  const photoH = template?.coords?.photoH ?? 38;

  const nameX = template?.coords?.nameX ?? 38;
  const nameY = template?.coords?.nameY ?? 40;

  const courseX = template?.coords?.courseX ?? 38;
  const courseY = template?.coords?.courseY ?? 54;

  const usernameX = template?.coords?.usernameX ?? 38;
  const usernameY = template?.coords?.usernameY ?? 68;

  const qrX = template?.coords?.qrX ?? 75;
  const qrY = template?.coords?.qrY ?? 30;
  const qrSize = template?.coords?.qrSize ?? 18;

  const customTextColor = template?.textColor ?? '#5A2D1A';
  const customAccentColor = template?.accentColor ?? '#D4AF37';

  if (template && template.imagenFondo) {
    // ----------------------------------------------------
    // TEMPLATE BACKGROUND OVERLAY MODE (Purely custom design writes on exact coordinate lines)
    // ----------------------------------------------------
    return (
      <div 
        id={`card-${user.id}`}
        className="w-[320px] h-[200px] relative rounded-2xl shadow-xl overflow-hidden bg-cover bg-center shrink-0 select-none border border-neutral-200/50"
        style={{ backgroundImage: `url(${template.imagenFondo})`, backgroundColor: '#FFFFFF' }}
      >
        {/* Dynamic Photograph overlay */}
        <div 
          className="absolute overflow-hidden rounded-xl border object-cover shadow bg-white"
          style={{ 
            left: `${photoX}%`, 
            top: `${photoY}%`, 
            width: `${photoW}%`, 
            height: `${photoH}%`,
            borderColor: customAccentColor
          }}
        >
          <img 
            src={getUserPhoto(user.fotografia, user.role)} 
            alt={user.nombreCompleto} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Dynamic Name overlay */}
        <div 
          className="absolute text-left font-bold tracking-tight font-sans"
          style={{ 
            left: `${nameX}%`, 
            top: `${nameY}%`,
            color: customTextColor,
            fontSize: '11px',
            lineHeight: '1.2'
          }}
        >
          <span className="block text-[8px] font-semibold uppercase tracking-wider opacity-60">Nombre:</span>
          <span className="text-[10px] whitespace-normal line-clamp-1">{user.nombreCompleto}</span>
        </div>

        {/* Dynamic Course overlay */}
        <div 
          className="absolute text-left font-bold font-sans"
          style={{ 
            left: `${courseX}%`, 
            top: `${courseY}%`,
            color: customTextColor,
            fontSize: '10px'
          }}
        >
          <span className="block text-[8px] font-semibold uppercase tracking-wider opacity-60">
            {user.role === 'docente' ? 'Especialidad:' : 'Curso:'}
          </span>
          <span className="text-[9.5px] truncate max-w-[110px] block">{courseName}</span>
        </div>

        {/* Dynamic Username overlay */}
        <div 
          className="absolute text-left font-semibold font-mono"
          style={{ 
            left: `${usernameX}%`, 
            top: `${usernameY}%`,
            color: customTextColor,
            fontSize: '9px'
          }}
        >
          <span className="block text-[7.5px] font-sans font-semibold uppercase tracking-wider opacity-60">Usuario:</span>
          <span>{getAutomaticUsername(user.nombreCompleto)}</span>
        </div>

        {/* Dynamic QR Code overlay */}
        <div 
          className="absolute bg-white p-1 rounded-lg border shadow-sm flex items-center justify-center"
          style={{ 
            left: `${qrX}%`, 
            top: `${qrY}%`, 
            width: `${qrSize}%`, 
            height: `${qrSize * 1.5}%`,
            maxWidth: '65px',
            maxHeight: '65px',
            borderColor: '#E5E7EB'
          }}
        >
          <img 
            src={qrCodeUrl} 
            alt="QR Code Credentials Link" 
            className="w-full h-full object-contain"
          />
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // BUILT-IN STANDARD HIGH-END SYSTEM TEMPLATE DESIGN
  // ----------------------------------------------------
  return (
    <div 
      id={`card-${user.id}`}
      className="w-[320px] h-[200px] relative rounded-2xl shadow-xl overflow-hidden bg-white shrink-0 select-none border border-neutral-200/60 flex flex-col justify-between font-sans"
    >
      {/* 1. Header background: Teal and blue geometric low-poly/triangle pattern */}
      <div className="absolute top-0 inset-x-0 h-[100px] overflow-hidden bg-gradient-to-r from-teal-800 to-blue-900">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 100" preserveAspectRatio="none">
          {/* Row 1 */}
          <polygon points="0,0 64,0 32,32" fill="#0D9488" opacity="0.85" />
          <polygon points="64,0 128,0 96,32" fill="#0F766E" opacity="0.9" />
          <polygon points="128,0 192,0 160,32" fill="#115E59" opacity="0.95" />
          <polygon points="192,0 256,0 224,32" fill="#1E3A8A" opacity="0.9" />
          <polygon points="256,0 320,0 288,32" fill="#172554" opacity="0.95" />

          {/* Top downward triangles */}
          <polygon points="32,32 96,32 64,0" fill="#0A5C55" opacity="0.8" />
          <polygon points="96,32 160,32 128,0" fill="#134E4A" opacity="0.85" />
          <polygon points="160,32 224,32 192,0" fill="#1E1B4B" opacity="0.9" />
          <polygon points="224,32 288,32 256,0" fill="#1E293B" opacity="0.9" />

          {/* Row 2 */}
          <polygon points="0,0 0,48 32,32" fill="#00B48F" opacity="0.8" />
          <polygon points="0,48 64,48 32,32" fill="#0D9488" opacity="0.9" />
          <polygon points="64,48 128,48 96,32" fill="#115E59" opacity="0.85" />
          <polygon points="128,48 192,48 160,32" fill="#1D4ED8" opacity="0.8" />
          <polygon points="192,48 256,48 224,32" fill="#1E40AF" opacity="0.95" />
          <polygon points="256,48 320,48 288,32" fill="#1E3A8A" opacity="0.9" />
          <polygon points="320,0 320,48 288,32" fill="#0F172A" opacity="0.85" />

          {/* Row 3 */}
          <polygon points="0,48 32,80 0,80" fill="#059669" opacity="0.8" />
          <polygon points="0,48 64,48 32,80" fill="#0F766E" opacity="0.85" />
          <polygon points="64,48 128,48 96,80" fill="#1E40AF" opacity="0.9" />
          <polygon points="128,48 192,48 160,80" fill="#2563EB" opacity="0.85" />
          <polygon points="192,48 256,48 224,80" fill="#1D4ED8" opacity="0.9" />
          <polygon points="256,48 320,48 288,80" fill="#1E3A8A" opacity="0.95" />

          {/* Downward Row 3 */}
          <polygon points="32,80 96,80 64,48" fill="#115E59" opacity="0.9" />
          <polygon points="96,80 160,80 128,48" fill="#1E3A8A" opacity="0.85" />
          <polygon points="160,80 224,80 192,48" fill="#1D4ED8" opacity="0.9" />
          <polygon points="224,80 288,80 256,48" fill="#1E40AF" opacity="0.85" />

          {/* Row 4 to bottom gradient line */}
          <polygon points="0,80 48,100 0,100" fill="#10B981" opacity="0.85" />
          <polygon points="0,80 64,80 32,100" fill="#0D9488" opacity="0.9" />
          <polygon points="64,80 128,80 96,100" fill="#1E3A8A" opacity="0.85" />
          <polygon points="128,80 192,80 160,100" fill="#1D4ED8" opacity="0.9" />
          <polygon points="192,80 256,80 224,100" fill="#1E40AF" opacity="0.95" />
          <polygon points="256,80 320,80 288,100" fill="#1E3A8A" opacity="0.9" />
          <polygon points="320,80 320,100 288,100" fill="#0F172A" opacity="0.85" />

          <polygon points="32,100 96,100 64,80" fill="#0D9488" opacity="0.85" />
          <polygon points="96,100 160,100 128,80" fill="#1E40AF" opacity="0.9" />
          <polygon points="160,100 224,100 192,80" fill="#1D4ED8" opacity="0.85" />
          <polygon points="224,100 288,100 256,80" fill="#1E3A8A" opacity="0.9" />
        </svg>
      </div>

      {/* 2. Top-right white logo & school name tab hanging from the top */}
      <div className="absolute top-0 right-0 w-[136px] h-[38px] bg-white rounded-bl-xl flex items-center px-1.5 py-0.5 z-10 border-l border-b border-neutral-150 shadow-sm">
        <div className="w-[24px] h-[24px] bg-neutral-50 rounded p-0.5 shrink-0 flex items-center justify-center mr-1">
          <img 
            src={logoPpvpa} 
            alt="PPVPA Logo" 
            className="w-full h-full object-contain"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="text-left flex flex-col justify-center min-w-0 leading-none">
          <span className="font-extrabold tracking-tight text-[5px] text-neutral-800 block">POLITÉCNICO PROF.</span>
          <span className="font-extrabold tracking-tight text-[5.5px] text-[#0D9488] block">VÍCTOR PASCUAL</span>
          <span className="font-extrabold tracking-tight text-[5.5px] text-neutral-800 block">AGÜERO</span>
        </div>
      </div>

      {/* 3. "CARNET DE IDENTIFICACIÓN" Title overlay */}
      <div className="absolute left-[114px] top-[36px] text-left z-10 leading-none">
        <span className="block text-[8px] font-medium tracking-widest text-teal-100 uppercase">CARNET DE</span>
        <span className="block text-[14px] font-extrabold tracking-tight text-white uppercase mt-0.5 font-sans">IDENTIFICACIÓN</span>
      </div>

      {/* 4. Large Circular Profile Picture overlapping teal and white sections */}
      <div className="absolute left-[20px] top-[15px] w-[80px] h-[80px] rounded-full border-[3px] border-white shadow-md overflow-hidden bg-neutral-100 z-20">
        <img 
          src={getUserPhoto(user.fotografia, user.role)} 
          alt={user.nombreCompleto} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* 5. Bottom part: Plain white background layout */}
      <div className="flex-1" />

      {/* 6. QR Code corner bracket square on the left, below the photo */}
      <div className="absolute left-[30px] top-[110px] w-[60px] h-[60px] flex items-center justify-center bg-white rounded-lg p-1 z-20 shadow-sm border border-neutral-100">
        {/* Teal brackets */}
        <div className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-teal-600 rounded-tl-sm" />
        <div className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-teal-600 rounded-tr-sm" />
        <div className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-teal-600 rounded-bl-sm" />
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-teal-600 rounded-br-sm" />

        {/* QR Code */}
        <img 
          src={qrCodeUrl} 
          alt="QR Code" 
          className="w-full h-full object-contain"
        />
      </div>

      {/* 7. Information table on the bottom-right side with aligned colons */}
      <div className="absolute left-[114px] top-[106px] w-[188px] text-left z-10 flex flex-col justify-center space-y-0.5">
        <div className="grid grid-cols-[45px_8px_1fr] gap-y-0.5 items-center text-[9px] text-neutral-700">
          <span className="font-bold text-neutral-500">Nombre:</span>
          <span className="font-semibold text-neutral-400">:</span>
          <span className="font-extrabold text-neutral-900 truncate leading-tight pr-1" style={{ fontSize: user.nombreCompleto.length > 20 ? '8.5px' : '9.5px' }}>
            {user.nombreCompleto}
          </span>

          <span className="font-bold text-neutral-500">Rol:</span>
          <span className="font-semibold text-neutral-400">:</span>
          <span className="font-bold text-teal-700 capitalize">
            {roleMap[user.role] || user.role}
          </span>

          <span className="font-bold text-neutral-500">Usuario:</span>
          <span className="font-semibold text-neutral-400">:</span>
          <span className="font-mono font-bold text-neutral-800 text-[8.5px]">
            {getAutomaticUsername(user.nombreCompleto)}
          </span>

          <span className="font-bold text-neutral-500">Teléfono:</span>
          <span className="font-semibold text-neutral-400">:</span>
          <span className="font-semibold text-neutral-800 font-sans">
            {user.telefono || '809-555-0199'}
          </span>
        </div>
      </div>

      {/* 8. Thin green-teal geometric mosaic border strip at the bottom */}
      <div className="absolute bottom-0 inset-x-0 h-1.5 overflow-hidden z-20">
        <svg className="w-full h-full" viewBox="0 0 320 6" preserveAspectRatio="none">
          <polygon points="0,0 32,0 16,6" fill="#10B981" opacity="0.9" />
          <polygon points="32,0 64,0 48,6" fill="#0D9488" opacity="0.85" />
          <polygon points="64,0 96,0 80,6" fill="#059669" opacity="0.9" />
          <polygon points="96,0 128,0 112,6" fill="#0D9488" opacity="0.8" />
          <polygon points="128,0 160,0 144,6" fill="#10B981" opacity="0.95" />
          <polygon points="160,0 192,0 176,6" fill="#0F766E" opacity="0.85" />
          <polygon points="192,0 224,0 208,6" fill="#0D9488" opacity="0.9" />
          <polygon points="224,0 256,0 240,6" fill="#10B981" opacity="0.8" />
          <polygon points="256,0 288,0 272,6" fill="#059669" opacity="0.9" />
          <polygon points="288,0 320,0 304,6" fill="#0D9488" opacity="0.85" />

          <polygon points="16,6 48,6 32,0" fill="#047857" opacity="0.8" />
          <polygon points="80,6 112,6 96,0" fill="#0F766E" opacity="0.85" />
          <polygon points="144,6 176,6 160,0" fill="#047857" opacity="0.9" />
          <polygon points="208,6 240,6 224,0" fill="#0D9488" opacity="0.85" />
          <polygon points="272,6 304,6 288,0" fill="#047857" opacity="0.8" />
        </svg>
      </div>

    </div>
  );
}
