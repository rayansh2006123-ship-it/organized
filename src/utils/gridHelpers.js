// الوحدة 1: تمثيل البيئة — الشبكة، الجيران، المتاهة، وحالة الفخ على شكل U.

export function createGrid(rows, cols, startPos, goalPos) {
  return Array.from({ length: rows }, (_, row) =>
    Array.from({ length: cols }, (_, col) => ({
      row,
      col,
      type:
        row === startPos.row && col === startPos.col
          ? "start"
          : row === goalPos.row && col === goalPos.col
            ? "goal"
            : "empty",
    }))
  );
}

// الجيران المسموحون: أعلى، أسفل، يسار، يمين — دون عبور الجدران.
export function getNeighbors(grid, node) {
  const rows = grid.length;
  const cols = grid[0].length;
  const result = [];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const r = node.row + dr;
    const c = node.col + dc;
    if (r >= 0 && r < rows && c >= 0 && c < cols && grid[r][c].type !== "wall") {
      result.push(grid[r][c]);
    }
  }
  return result;
}

// مسح الاستكشاف والمسار فقط، مع الإبقاء على الجدران والبداية والهدف.
export function clearPathFromGrid(grid) {
  return grid.map((row) =>
    row.map((cell) =>
      cell.type === "visited" || cell.type === "path"
        ? { ...cell, type: "empty" }
        : cell
    )
  );
}

function isReachable(grid, startPos, goalPos) {
  const seen = new Set([`${startPos.row}-${startPos.col}`]);
  const queue = [startPos];
  while (queue.length) {
    const current = queue.shift();
    if (current.row === goalPos.row && current.col === goalPos.col) return true;
    for (const n of getNeighbors(grid, current)) {
      const key = `${n.row}-${n.col}`;
      if (!seen.has(key)) {
        seen.add(key);
        queue.push(n);
      }
    }
  }
  return false;
}

// متاهة عشوائية مضمونة الحل: نعيد التوليد حتى يوجد مسار فعلي،
// ونبقي جوار البداية والهدف خالياً حتى لا يُحاصَرا من أول خطوة.
export function generateRandomMaze(grid, startPos, goalPos, wallDensity = 0.28) {
  const nearSpecial = (cell) =>
    Math.abs(cell.row - startPos.row) + Math.abs(cell.col - startPos.col) <= 1 ||
    Math.abs(cell.row - goalPos.row) + Math.abs(cell.col - goalPos.col) <= 1;

  for (let attempt = 0; attempt < 60; attempt++) {
    const candidate = grid.map((row) =>
      row.map((cell) => {
        if (cell.type === "start" || cell.type === "goal") return cell;
        if (nearSpecial(cell)) return { ...cell, type: "empty" };
        return { ...cell, type: Math.random() < wallDensity ? "wall" : "empty" };
      })
    );
    if (isReachable(candidate, startPos, goalPos)) return candidate;
  }
  return clearPathFromGrid(grid);
}

// حالة اختبار للمناقشة: جدار على شكل U بين البداية والهدف، فتحته من الأسفل.
// Greedy ينخدع بالصعود نحو الهدف فيسلك مساراً أطول، بينما يجد A* الالتفاف
// القصير من تحت الجدار. المشهد مضبوط بمواضع ثابتة حتى تظهر النتيجة كل مرة:
// كلفة Greedy ‏38 مقابل كلفة A* المثلى 24.
export const U_TRAP_START = { row: 13, col: 3 };
export const U_TRAP_GOAL = { row: 6, col: 20 };

export function generateUTrap(rows, cols) {
  const grid = createGrid(rows, cols, U_TRAP_START, U_TRAP_GOAL);
  return grid.map((row) =>
    row.map((cell) => {
      if (cell.type === "start" || cell.type === "goal") return cell;
      const onBack = cell.col === 10 && cell.row >= 0 && cell.row <= 12;
      const onTopArm = cell.row === 0 && cell.col >= 10 && cell.col <= 12;
      const onBottomArm = cell.row === 12 && cell.col >= 10 && cell.col <= 12;
      return { ...cell, type: onBack || onTopArm || onBottomArm ? "wall" : "empty" };
    })
  );
}
