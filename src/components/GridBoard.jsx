import React from "react";
import { ALGORITHM_LABELS } from "../utils/comparison.js";

function getCellStyle(type) {
  switch (type) {
    case "start":
      return "bg-emerald-600 text-white font-bold cursor-grab";
    case "goal":
      return "bg-rose-600 text-white font-bold cursor-grab";
    case "wall":
      return "bg-slate-800";
    case "visited":
      return "bg-sky-300/80";
    case "path":
      return "bg-amber-400";
    default:
      return "bg-white hover:bg-slate-100";
  }
}

export default function GridBoard({
  grid,
  selectedAlgorithm,
  statusText,
  pathCost,
  visitedCount,
  isRunning,
  onPointerDownCell,
  onPointerEnterCell,
  onPointerUpGrid,
}) {
  const colsCount = grid[0]?.length || 25;

  // دعم اللمس: أثناء السحب بالإصبع لا تصل أحداث دخول للخلايا،
  // فنحدد الخلية تحت نقطة اللمس مباشرة.
  const handlePointerMove = (event) => {
    if (isRunning || event.buttons === 0) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const cellEl = el?.closest?.("[data-row]");
    if (cellEl) {
      onPointerEnterCell(Number(cellEl.dataset.row), Number(cellEl.dataset.col));
    }
  };

  return (
    <section
      onPointerUp={onPointerUpGrid}
      onPointerLeave={onPointerUpGrid}
      className="flex-1 min-w-0 flex flex-col gap-4 select-none"
    >
      <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-slate-500">الخوارزمية:</span>
          <span className="font-semibold text-blue-800" dir="ltr">
            {ALGORITHM_LABELS[selectedAlgorithm] || selectedAlgorithm}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-slate-500">الحالة:</span>
          <span className="font-semibold text-slate-800">{statusText}</span>
        </div>
        <div className="flex items-center gap-4">
          <div>
            <span className="text-slate-500">كلفة المسار: </span>
            <span className="font-bold text-amber-600">{pathCost}</span>
          </div>
          <div>
            <span className="text-slate-500">العقد المزارة: </span>
            <span className="font-bold text-sky-700">{visitedCount}</span>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm overflow-auto">
        <div
          className="grid border border-slate-300 bg-slate-200 mx-auto w-fit touch-none"
          style={{ gridTemplateColumns: `repeat(${colsCount}, minmax(20px, 1fr))`, gap: "1px" }}
          onPointerMove={handlePointerMove}
        >
          {grid.map((row, rIdx) =>
            row.map((cell, cIdx) => (
              <div
                key={`${rIdx}-${cIdx}`}
                data-row={rIdx}
                data-col={cIdx}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (!isRunning) onPointerDownCell(rIdx, cIdx);
                }}
                className={`w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-xs transition-colors duration-100 cursor-pointer ${getCellStyle(cell.type)}`}
                title={`(${rIdx}, ${cIdx}) - ${cell.type}`}
              >
                {cell.type === "start" ? "S" : cell.type === "goal" ? "G" : ""}
              </div>
            ))
          )}
        </div>
        <p className="text-xs text-slate-400 text-center mt-3">
          ارسم الجدران بالنقر والسحب، واسحب S أو G لنقل البداية أو الهدف.
        </p>
      </div>
    </section>
  );
}
