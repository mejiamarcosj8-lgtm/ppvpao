import React, { useState, useEffect } from 'react';
import { QrCode } from 'lucide-react';
import QRCode from 'qrcode';

interface CompanyQrImageProps {
  value: string;
  className?: string;
  darkColor?: string;
  lightColor?: string;
}

export function CompanyQrImage({
  value,
  className = "w-40 h-40",
  darkColor = "#102a43",
  lightColor = "#ffffff"
}: CompanyQrImageProps) {
  const [imgSrc, setImgSrc] = useState<string>('');
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    if (!value) return;
    setError(false);
    QRCode.toDataURL(value, {
      margin: 1,
      scale: 6,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor
      }
    })
      .then(url => {
        setImgSrc(url);
      })
      .catch(err => {
        console.error("Error generating QR code:", err);
        setError(true);
      });
  }, [value, darkColor, lightColor]);

  if (error) {
    return (
      <div className={`${className} flex flex-col items-center justify-center bg-red-950/20 border border-red-900/30 rounded-xl text-center p-2`}>
        <QrCode className="text-red-500 h-6 w-6 mb-1" />
        <span className="text-[9px] text-red-400 font-mono">Error QR</span>
      </div>
    );
  }

  if (!imgSrc) {
    return (
      <div className={`${className} flex items-center justify-center bg-neutral-900 border border-neutral-800 rounded-xl`}>
        <QrCode className="animate-pulse text-neutral-500 h-8 w-8" />
      </div>
    );
  }

  return (
    <img 
      src={imgSrc} 
      alt="Código QR de Asistencia" 
      className={`${className} object-contain rounded-xl select-none`}
      referrerPolicy="no-referrer"
    />
  );
}
