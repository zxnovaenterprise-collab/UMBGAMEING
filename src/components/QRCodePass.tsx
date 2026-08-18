import React from 'react';

interface QRCodePassProps {
  code: string;
  size?: number;
}

export const QRCodePass: React.FC<QRCodePassProps> = ({ code, size = 120 }) => {
  // Generate deterministic grid pattern based on code string
  const hash = code.split('').reduce((acc, char, i) => acc + char.charCodeAt(0) * (i + 1), 0);
  const gridSize = 9;

  const cells: boolean[][] = [];
  for (let r = 0; r < gridSize; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < gridSize; c++) {
      // Corner position markers (classic QR look)
      const isTopLeftCorner = (r < 3 && c < 3);
      const isTopRightCorner = (r < 3 && c >= gridSize - 3);
      const isBottomLeftCorner = (r >= gridSize - 3 && c < 3);

      if (isTopLeftCorner || isTopRightCorner || isBottomLeftCorner) {
        const isBorder = (r === 0 || r === 2 || c === 0 || c === 2 || 
                          r === 0 || r === 2 || c === gridSize - 3 || c === gridSize - 1 ||
                          r === gridSize - 3 || r === gridSize - 1 || c === 0 || c === 2);
        const isCenter = (r === 1 && c === 1) || 
                         (r === 1 && c === gridSize - 2) || 
                         (r === gridSize - 2 && c === 1);
        row.push(isBorder || isCenter);
      } else {
        const val = (hash * (r * 13 + c * 7 + 1)) % 100;
        row.push(val > 45);
      }
    }
    cells.push(row);
  }

  const cellSize = size / gridSize;

  return (
    <div 
      className="bg-white p-2.5 rounded-xl inline-flex flex-col items-center justify-center shadow-inner border border-slate-200"
      style={{ width: size + 20, height: size + 20 }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {cells.map((row, r) =>
          row.map((active, c) =>
            active ? (
              <rect
                key={`${r}-${c}`}
                x={c * cellSize}
                y={r * cellSize}
                width={cellSize - 0.5}
                height={cellSize - 0.5}
                rx={cellSize > 10 ? 1.5 : 0.5}
                fill="#0f172a"
              />
            ) : null
          )
        )}
      </svg>
      <span className="text-[10px] font-mono tracking-widest text-slate-600 mt-1 font-bold">
        {code}
      </span>
    </div>
  );
};
