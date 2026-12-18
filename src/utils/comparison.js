// الوحدة 4: المقارنة والتصدير — بناء سجل النتيجة وتصديره JSON أو CSV.

export const ALGORITHM_LABELS = {
  bfs: "BFS (Breadth-First Search)",
  dfs: "DFS (Depth-First Search)",
  greedy: "Greedy Best-First Search",
  astar: "A* Search",
};

export function buildMetric({ algorithm, heuristic, result, optimalCost }) {
  const foundPath = result.foundPath;
  const pathCost = foundPath ? result.path.length - 1 : 0;
  return {
    algorithm,
    heuristic: algorithm === "greedy" || algorithm === "astar" ? heuristic : "-",
    visitedCount: result.visitedOrder.length,
    pathCost,
    executionTime: result.executionTime,
    foundPath,
    // أمثل فعلاً على هذه الشبكة: كلفتُه تساوي كلفة أقصر مسار ممكن.
    isOptimal: foundPath && optimalCost !== null && pathCost === optimalCost,
    timestamp: new Date().toISOString(),
  };
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportMetricsJSON(metrics) {
  download("pathfinding-metrics.json", JSON.stringify(metrics, null, 2), "application/json");
}

export function exportMetricsCSV(metrics) {
  const headers = [
    "algorithm",
    "heuristic",
    "visitedCount",
    "pathCost",
    "executionTime_ms",
    "foundPath",
    "isOptimal",
    "timestamp",
  ];
  const rows = metrics.map((m) => [
    m.algorithm,
    m.heuristic,
    m.visitedCount,
    m.pathCost,
    m.executionTime.toFixed(2),
    m.foundPath,
    m.isOptimal,
    m.timestamp,
  ]);
  // BOM حتى يقرأ Excel العربية والترميز بشكل صحيح.
  const csv = "﻿" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  download("pathfinding-metrics.csv", csv, "text/csv;charset=utf-8;");
}
