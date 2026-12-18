// الوحدة 2: دوال الهيورستك — تقدير المسافة المتبقية h(n) من خلية إلى الهدف.

export function manhattanDistance(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

export function euclideanDistance(a, b) {
  const dr = a.row - b.row;
  const dc = a.col - b.col;
  return Math.sqrt(dr * dr + dc * dc);
}

export function getHeuristicFunction(name) {
  return name === "euclidean" ? euclideanDistance : manhattanDistance;
}
