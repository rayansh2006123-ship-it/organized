// الوحدة 3: خوارزميات البحث — BFS و DFS و Greedy Best-First و A*.
// كل خوارزمية تعمل على نسخة داخلية من العقد، فلا تعدّل حالة الشبكة في الواجهة،
// وتعيد نتيجة موحدة: ترتيب العقد المستكشفة، المسار النهائي، وزمن التنفيذ.

import { getNeighbors } from "./gridHelpers.js";
import { getHeuristicFunction } from "./heuristics.js";

function buildNodes(grid) {
  return grid.map((row) =>
    row.map((cell) => ({
      row: cell.row,
      col: cell.col,
      type: cell.type,
      parent: null,
      closed: false,
      discovered: false,
      g: Infinity,
      f: Infinity,
      h: Infinity,
    }))
  );
}

function reconstructPath(goalNode) {
  const path = [];
  const seen = new Set();
  let current = goalNode;
  while (current && !seen.has(`${current.row}-${current.col}`)) {
    seen.add(`${current.row}-${current.col}`);
    path.unshift({ row: current.row, col: current.col });
    current = current.parent;
  }
  return path;
}

function finish(startTime, visitedOrder, goalNode, found) {
  return {
    visitedOrder,
    path: found ? reconstructPath(goalNode) : [],
    foundPath: found,
    executionTime: performance.now() - startTime,
  };
}

const isGoal = (node, goalPos) => node.row === goalPos.row && node.col === goalPos.col;

// BFS: استكشاف مستوى بمستوى — يضمن أقصر مسار في شبكة غير موزونة.
export function bfs(grid, startPos, goalPos) {
  const startTime = performance.now();
  const nodes = buildNodes(grid);
  const start = nodes[startPos.row][startPos.col];
  const visitedOrder = [];
  const queue = [start];
  start.discovered = true;

  while (queue.length) {
    const current = queue.shift();
    visitedOrder.push({ row: current.row, col: current.col });
    if (isGoal(current, goalPos)) return finish(startTime, visitedOrder, current, true);
    for (const neighbor of getNeighbors(nodes, current)) {
      if (!neighbor.discovered) {
        neighbor.discovered = true;
        neighbor.parent = current;
        queue.push(neighbor);
      }
    }
  }
  return finish(startTime, visitedOrder, null, false);
}

// DFS: تعمّق في مسار واحد قبل التراجع — لا يضمن المسار الأقصر.
// الأب يُثبَّت عند أول اكتشاف فقط، فلا يتشكل مسار دائري عند إعادة البناء.
export function dfs(grid, startPos, goalPos) {
  const startTime = performance.now();
  const nodes = buildNodes(grid);
  const start = nodes[startPos.row][startPos.col];
  const visitedOrder = [];
  const stack = [start];
  start.discovered = true;

  while (stack.length) {
    const current = stack.pop();
    if (current.closed) continue;
    current.closed = true;
    visitedOrder.push({ row: current.row, col: current.col });
    if (isGoal(current, goalPos)) return finish(startTime, visitedOrder, current, true);
    // عكس الترتيب حتى يُستكشف الجار الأول أولاً رغم استخدام المكدس.
    const neighbors = getNeighbors(nodes, current).reverse();
    for (const neighbor of neighbors) {
      if (!neighbor.discovered) {
        neighbor.discovered = true;
        neighbor.parent = current;
        stack.push(neighbor);
      }
    }
  }
  return finish(startTime, visitedOrder, null, false);
}

// Greedy Best-First: يختار الأقرب تقديرياً للهدف h(n) فقط —
// سريع أحياناً، لكنه قد ينخدع بالعوائق ولا يضمن الأمثلية.
export function greedyBestFirst(grid, startPos, goalPos, heuristicName = "manhattan") {
  const startTime = performance.now();
  const nodes = buildNodes(grid);
  const heuristic = getHeuristicFunction(heuristicName);
  const start = nodes[startPos.row][startPos.col];
  const goal = nodes[goalPos.row][goalPos.col];
  const visitedOrder = [];
  const open = [start];
  start.discovered = true;
  start.h = heuristic(start, goal);

  while (open.length) {
    open.sort((a, b) => a.h - b.h);
    const current = open.shift();
    if (current.closed) continue;
    current.closed = true;
    visitedOrder.push({ row: current.row, col: current.col });
    if (isGoal(current, goalPos)) return finish(startTime, visitedOrder, current, true);
    for (const neighbor of getNeighbors(nodes, current)) {
      if (!neighbor.discovered) {
        neighbor.discovered = true;
        neighbor.parent = current;
        neighbor.h = heuristic(neighbor, goal);
        open.push(neighbor);
      }
    }
  }
  return finish(startTime, visitedOrder, null, false);
}

// A*: يجمع الكلفة الفعلية g(n) والتقدير h(n) في f(n) = g(n) + h(n)،
// فيضمن المسار الأمثل مع استكشاف أقل من BFS عادة.
export function aStar(grid, startPos, goalPos, heuristicName = "manhattan") {
  const startTime = performance.now();
  const nodes = buildNodes(grid);
  const heuristic = getHeuristicFunction(heuristicName);
  const start = nodes[startPos.row][startPos.col];
  const goal = nodes[goalPos.row][goalPos.col];
  const visitedOrder = [];
  const open = [start];
  start.g = 0;
  start.h = heuristic(start, goal);
  start.f = start.h;

  while (open.length) {
    open.sort((a, b) => a.f - b.f || a.h - b.h);
    const current = open.shift();
    if (current.closed) continue;
    current.closed = true;
    visitedOrder.push({ row: current.row, col: current.col });
    if (isGoal(current, goalPos)) return finish(startTime, visitedOrder, current, true);
    for (const neighbor of getNeighbors(nodes, current)) {
      if (neighbor.closed) continue;
      const tentativeG = current.g + 1;
      if (tentativeG < neighbor.g) {
        neighbor.parent = current;
        neighbor.g = tentativeG;
        neighbor.h = heuristic(neighbor, goal);
        neighbor.f = tentativeG + neighbor.h;
        if (!open.includes(neighbor)) open.push(neighbor);
      }
    }
  }
  return finish(startTime, visitedOrder, null, false);
}

export function runSearchAlgorithm(name, grid, startPos, goalPos, heuristicName = "manhattan") {
  switch (name) {
    case "bfs":
      return bfs(grid, startPos, goalPos);
    case "dfs":
      return dfs(grid, startPos, goalPos);
    case "greedy":
      return greedyBestFirst(grid, startPos, goalPos, heuristicName);
    case "astar":
    default:
      return aStar(grid, startPos, goalPos, heuristicName);
  }
}

// كلفة أقصر مسار ممكن على الشبكة الحالية (مرجع الحكم على الأمثلية)،
// أو null إذا لم يوجد مسار.
export function shortestPathCost(grid, startPos, goalPos) {
  const result = bfs(grid, startPos, goalPos);
  return result.foundPath ? result.path.length - 1 : null;
}
