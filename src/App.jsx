import React, { useEffect, useRef, useState } from "react";
import GridBoard from "./components/GridBoard.jsx";
import Sidebar from "./components/Sidebar.jsx";
import {
  clearPathFromGrid,
  createGrid,
  generateRandomMaze,
  generateUTrap,
  U_TRAP_GOAL,
  U_TRAP_START,
} from "./utils/gridHelpers.js";
import { runSearchAlgorithm, shortestPathCost } from "./utils/algorithms.js";
import { buildMetric, exportMetricsCSV, exportMetricsJSON } from "./utils/comparison.js";

const ROWS = 15;
const COLS = 25;
const INITIAL_START = { row: 7, col: 4 };
const INITIAL_GOAL = { row: 7, col: 20 };

// مستوى السرعة 1..10 يتحول إلى تأخير بين الخطوات: كلما زادت السرعة قل التأخير.
const delayForSpeed = (level) => Math.max(2, 130 - level * 13);

export default function App() {
  const [startPos, setStartPos] = useState(INITIAL_START);
  const [goalPos, setGoalPos] = useState(INITIAL_GOAL);
  const [grid, setGrid] = useState(() =>
    createGrid(ROWS, COLS, INITIAL_START, INITIAL_GOAL)
  );

  const [selectedAlgorithm, setSelectedAlgorithm] = useState("astar");
  const [heuristic, setHeuristic] = useState("manhattan");
  const [speedLevel, setSpeedLevel] = useState(7);

  const [isRunning, setIsRunning] = useState(false);
  const [statusText, setStatusText] = useState("جاهز للبدء");
  const [pathCost, setPathCost] = useState(0);
  const [visitedCount, setVisitedCount] = useState(0);
  const [metricsHistory, setMetricsHistory] = useState([]);

  // وضع السحب الحالي: رسم جدار، مسح جدار، أو نقل البداية/الهدف.
  const dragModeRef = useRef(null);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const paintCell = (baseGrid, row, col, type) =>
    baseGrid.map((r, rIdx) =>
      rIdx !== row
        ? r
        : r.map((c, cIdx) => (cIdx === col ? { ...c, type } : c))
    );

  const applyDrag = (row, col) => {
    const mode = dragModeRef.current;
    if (!mode) return;
    const cell = grid[row][col];

    if (mode === "start" || mode === "goal") {
      const other = mode === "start" ? goalPos : startPos;
      if (cell.type === "wall" || (row === other.row && col === other.col)) return;
      const old = mode === "start" ? startPos : goalPos;
      if (old.row === row && old.col === col) return;
      let next = clearPathFromGrid(grid);
      next = paintCell(next, old.row, old.col, "empty");
      next = paintCell(next, row, col, mode);
      setGrid(next);
      if (mode === "start") setStartPos({ row, col });
      else setGoalPos({ row, col });
      setPathCost(0);
      setVisitedCount(0);
      setStatusText(mode === "start" ? "تم نقل نقطة البداية" : "تم نقل نقطة الهدف");
      return;
    }

    if (cell.type === "start" || cell.type === "goal") return;
    const targetType = mode === "wall" ? "wall" : "empty";
    if (cell.type === targetType) return;
    setGrid((prev) => paintCell(clearPathFromGrid(prev), row, col, targetType));
    setPathCost(0);
    setVisitedCount(0);
    setStatusText("تعديل الشبكة");
  };

  const handlePointerDownCell = (row, col) => {
    const cell = grid[row][col];
    if (cell.type === "start") dragModeRef.current = "start";
    else if (cell.type === "goal") dragModeRef.current = "goal";
    else dragModeRef.current = cell.type === "wall" ? "erase" : "wall";
    applyDrag(row, col);
  };

  const handlePointerEnterCell = (row, col) => applyDrag(row, col);
  const handlePointerUpGrid = () => {
    dragModeRef.current = null;
  };

  const handleRunSearch = () => {
    if (isRunning) return;
    clearTimers();
    const cleanGrid = clearPathFromGrid(grid);
    setGrid(cleanGrid);
    setIsRunning(true);
    setStatusText("جاري استكشاف فضاء الحالات...");
    setPathCost(0);
    setVisitedCount(0);

    const result = runSearchAlgorithm(
      selectedAlgorithm,
      cleanGrid,
      startPos,
      goalPos,
      heuristic
    );
    const optimalCost = shortestPathCost(cleanGrid, startPos, goalPos);
    const delay = delayForSpeed(speedLevel);

    const colorCells = (cells, type, stepDelay, offset) => {
      cells.forEach((node, index) => {
        const id = setTimeout(() => {
          setGrid((prev) => {
            const cell = prev[node.row][node.col];
            if (cell.type === "start" || cell.type === "goal") return prev;
            return paintCell(prev, node.row, node.col, type);
          });
          if (type === "visited") setVisitedCount(index + 1);
        }, offset + index * stepDelay);
        timersRef.current.push(id);
      });
    };

    // 1) الاستكشاف خطوة بخطوة، ثم 2) المسار النهائي،
    // ولا ينتهي التشغيل إلا بعد رسم المسار كاملاً.
    colorCells(result.visitedOrder, "visited", delay, 0);
    const visitedDuration = result.visitedOrder.length * delay;

    const finishId = setTimeout(() => {
      if (result.foundPath) {
        colorCells(result.path, "path", Math.max(15, delay), 0);
        setPathCost(result.path.length - 1);
        setStatusText("تم إيجاد المسار بنجاح");
      } else {
        setPathCost(0);
        setStatusText("لم يتم العثور على مسار — الجدران تحجب الهدف");
      }
      setVisitedCount(result.visitedOrder.length);
      setMetricsHistory((prev) => [
        buildMetric({
          algorithm: selectedAlgorithm,
          heuristic,
          result,
          optimalCost,
        }),
        ...prev,
      ]);

      const doneId = setTimeout(
        () => setIsRunning(false),
        result.foundPath ? result.path.length * Math.max(15, delay) + 30 : 30
      );
      timersRef.current.push(doneId);
    }, visitedDuration + 40);
    timersRef.current.push(finishId);
  };

  const handleStopSearch = () => {
    clearTimers();
    setIsRunning(false);
    setStatusText("تم إيقاف الأنيميشن");
  };

  const resetStats = (message) => {
    clearTimers();
    setIsRunning(false);
    setPathCost(0);
    setVisitedCount(0);
    setStatusText(message);
  };

  const handleClearPath = () => {
    resetStats("تم مسح المسار والاستكشاف");
    setGrid((prev) => clearPathFromGrid(prev));
  };

  const handleResetGrid = () => {
    resetStats("تمت إعادة ضبط الشبكة");
    setStartPos(INITIAL_START);
    setGoalPos(INITIAL_GOAL);
    setGrid(createGrid(ROWS, COLS, INITIAL_START, INITIAL_GOAL));
  };

  const handleGenerateMaze = () => {
    resetStats("تم توليد متاهة جديدة (مضمونة الحل)");
    setGrid((prev) =>
      generateRandomMaze(clearPathFromGrid(prev), startPos, goalPos, 0.28)
    );
  };

  const handleGenerateUTrap = () => {
    resetStats("فخ U جاهز: شغّل Greedy ثم A* على نفس الشبكة وقارن الكلفة");
    setStartPos(U_TRAP_START);
    setGoalPos(U_TRAP_GOAL);
    setGrid(generateUTrap(ROWS, COLS));
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-800 p-4 md:p-6">
      <div className="max-w-7xl mx-auto flex flex-col gap-5">
        <header className="bg-white border border-slate-200 rounded-xl px-5 py-4 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-blue-950">
              مخطط المسارات الذكي{" "}
              <span dir="ltr" className="text-base md:text-lg text-slate-500">
                (Intelligent Pathfinding Visualizer)
              </span>
            </h1>
            <p className="text-xs md:text-sm text-slate-500">
              محاكاة خوارزميات البحث في فضاء الحالات: BFS و DFS و Greedy و A*
            </p>
          </div>
          <span className="self-start sm:self-auto text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200 px-3 py-1 rounded-full">
            مقرر الأنظمة الخبيرة
          </span>
        </header>

        <main className="flex flex-col lg:flex-row items-start gap-5">
          <Sidebar
            selectedAlgorithm={selectedAlgorithm}
            onChangeAlgorithm={setSelectedAlgorithm}
            heuristic={heuristic}
            onChangeHeuristic={setHeuristic}
            speedLevel={speedLevel}
            onChangeSpeed={setSpeedLevel}
            isRunning={isRunning}
            onRunSearch={handleRunSearch}
            onStopSearch={handleStopSearch}
            onClearPath={handleClearPath}
            onResetGrid={handleResetGrid}
            onGenerateMaze={handleGenerateMaze}
            onGenerateUTrap={handleGenerateUTrap}
            metricsHistory={metricsHistory}
            onClearMetrics={() => setMetricsHistory([])}
            onExportJSON={() => exportMetricsJSON(metricsHistory)}
            onExportCSV={() => exportMetricsCSV(metricsHistory)}
          />
          <GridBoard
            grid={grid}
            selectedAlgorithm={selectedAlgorithm}
            statusText={statusText}
            pathCost={pathCost}
            visitedCount={visitedCount}
            isRunning={isRunning}
            onPointerDownCell={handlePointerDownCell}
            onPointerEnterCell={handlePointerEnterCell}
            onPointerUpGrid={handlePointerUpGrid}
          />
        </main>
      </div>
    </div>
  );
}
