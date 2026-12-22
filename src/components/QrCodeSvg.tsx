interface QrCodeSvgProps {
  code: string;
  size?: number;
}

/**
 * Deterministic inline SVG visual QR label for the Asset Registry demo.
 */
export function QrCodeSvg({ code, size = 76 }: QrCodeSvgProps) {
  const cells = 11;
  const seed = code.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
  const grid: boolean[] = [];

  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= cells - 3;
      const inBottomLeft = r >= cells - 3 && c < 3;
      if (inTopLeft || inTopRight || inBottomLeft) {
        const isBorder =
          r === 0 ||
          r === 2 ||
          r === cells - 1 ||
          r === cells - 3 ||
          c === 0 ||
          c === 2 ||
          c === cells - 1 ||
          c === cells - 3;
        grid.push(isBorder || (r === 1 && c === 1) || (r === 1 && c === cells - 2) || (r === cells - 2 && c === 1));
      } else {
        const hash = Math.abs(Math.sin((r * cells + c + 1) * (seed % 997 + 13)) * 10000);
        grid.push(hash - Math.floor(hash) > 0.48);
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      className="bg-white p-1 border border-[#D0D5DD] rounded"
      aria-label={`QR label ${code}`}
    >
      {grid.map((filled, i) =>
        filled ? (
          <rect
            key={i}
            x={i % cells}
            y={Math.floor(i / cells)}
            width="1"
            height="1"
            fill="#101828"
          />
        ) : null
      )}
    </svg>
  );
}
