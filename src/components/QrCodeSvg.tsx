import { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  code: string;
  size?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  margin?: number;
}

export interface QrMatrix {
  size: number;
  data: Uint8Array;
}

/**
 * Generates a real ISO/IEC 18004 QR code matrix offline (zero external network calls).
 */
export function buildQrMatrix(
  code: string,
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H' = 'M'
): QrMatrix {
  const safePayload = (code || '').trim() || 'https://bizbox-nine.vercel.app';
  const qr = QRCode.create(safePayload, { errorCorrectionLevel });
  return {
    size: qr.modules.size,
    data: qr.modules.data,
  };
}

/**
 * Renders a real, scannable ISO/IEC 18004 QR code as an inline offline SVG
 * with a standard quiet zone margin.
 */
export function QrCodeSvg({
  code,
  size = 132,
  errorCorrectionLevel = 'M',
  margin = 2,
}: QrCodeSvgProps) {
  const { pathD, viewBoxSize } = useMemo(() => {
    try {
      const matrix = buildQrMatrix(code, errorCorrectionLevel);
      const total = matrix.size + margin * 2;
      const segments: string[] = [];
      for (let r = 0; r < matrix.size; r++) {
        for (let c = 0; c < matrix.size; c++) {
          if (matrix.data[r * matrix.size + c]) {
            segments.push(`M${c + margin},${r + margin}h1v1h-1z`);
          }
        }
      }
      return { pathD: segments.join(''), viewBoxSize: total };
    } catch {
      return { pathD: '', viewBoxSize: 21 };
    }
  }, [code, errorCorrectionLevel, margin]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={`QR code: ${code}`}
      className="bg-white border border-[#D0D5DD] rounded"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      <path d={pathD} fill="#101828" />
    </svg>
  );
}
