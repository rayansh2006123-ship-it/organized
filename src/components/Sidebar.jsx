import React from "react";

const LEGEND_ITEMS = [
  { label: "نقطة البداية (Start)", colorClass: "bg-emerald-600 text-white", symbol: "S" },
  { label: "نقطة الهدف (Goal)", colorClass: "bg-rose-600 text-white", symbol: "G" },
  { label: "جدار / عائق (Wall)", colorClass: "bg-slate-800", symbol: "" },
  { label: "عقدة مزارة (Visited)", colorClass: "bg-sky-300/80", symbol: "" },
  { label: "المسار النهائي (Path)", colorClass: "bg-amber-400", symbol: "" },
  { label: "خلية فارغة (Empty)", colorClass: "bg-white border border-slate-300", symbol: "" },
];

const ALGORITHM_INFO = {
  bfs: "بحث أعمى يستكشف مستوى بمستوى، ويضمن أقصر مسار في الشبكة غير الموزونة.",
  dfs: "بحث أعمى يتعمق في مسار واحد قبل التراجع، وقد يجد مساراً طويلاً غير أمثل.",
  greedy: "بحث تجريبي يختار الأقرب تقديرياً للهدف وفق h(n) فقط، وقد ينخدع بالعوائق.",
  astar: "بحث تجريبي يجمع الكلفة الفعلية والتقدير: f(n) = g(n) + h(n)، ويضمن المسار الأمثل.",
};

export default function Sidebar({
  selectedAlgorithm,
  onChangeAlgorithm,
  heuristic,
  onChangeHeuristic,
  speedLevel,
  onChangeSpeed,
  isRunning,
  onRunSearch,
  onStopSearch,
  onClearPath,
  onResetGrid,
  onGenerateMaze,
  onGenerateUTrap,
  metricsHistory,
  onClearMetrics,
  onExportJSON,
  onExportCSV,
}) {
  const usesHeuristic = selectedAlgorithm === "greedy" || selectedAlgorithm === "astar";
  const btn =
    "disabled:opacity-50 text-white font-medium py-2 px-3 rounded-lg text-xs transition cursor-pointer disabled:cursor-not-allowed";

  return (
    <aside className="w-full lg:w-80 shrink-0 bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="algo-select" className="text-sm font-bold text-slate-800">
          اختر الخوارزمية (Algorithm)
        </label>
        <select
          id="algo-select"
          value={selectedAlgorithm}
          disabled={isRunning}
          onChange={(e) => onChangeAlgorithm(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60"
        >
          <option value="bfs">BFS — البحث بالعرض أولاً</option>
          <option value="dfs">DFS — البحث بالعمق أولاً</option>
          <option value="greedy">Greedy Best-First — البحث الجشع</option>
          <option value="astar">A* Search</option>
        </select>
        <p className="text-xs leading-5 text-slate-500 bg-blue-50 border border-blue-100 rounded-lg px-3 py-2">
          {ALGORITHM_INFO[selectedAlgorithm]}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="heuristic-select" className="text-sm font-bold text-slate-800">
          دالة الهيورستك (Heuristic)
        </label>
        <select
          id="heuristic-select"
          value={heuristic}
          disabled={isRunning || !usesHeuristic}
          onChange={(e) => onChangeHeuristic(e.target.value)}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
        >
          <option value="manhattan">Manhattan Distance — مسافة مانهاتن</option>
          <option value="euclidean">Euclidean Distance — المسافة الإقليدية</option>
        </select>
        {!usesHeuristic && (
          <span className="text-xs text-slate-400">تُستخدم مع Greedy و A* فقط.</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {isRunning ? (
          <button type="button" onClick={onStopSearch} className={`col-span-2 bg-red-600 hover:bg-red-700 ${btn} py-2.5 text-sm font-semibold`}>
            إيقاف الأنيميشن
          </button>
        ) : (
          <button type="button" onClick={onRunSearch} className={`col-span-2 bg-blue-700 hover:bg-blue-800 ${btn} py-2.5 text-sm font-semibold`}>
            تشغيل البحث (Run Search)
          </button>
        )}
        <button type="button" disabled={isRunning} onClick={onClearPath} className={`bg-amber-500 hover:bg-amber-600 ${btn}`}>
          مسح المسار (Clear Path)
        </button>
        <button type="button" disabled={isRunning} onClick={onResetGrid} className={`bg-slate-600 hover:bg-slate-700 ${btn}`}>
          إعادة ضبط الشبكة (Reset)
        </button>
        <button type="button" disabled={isRunning} onClick={onGenerateMaze} className={`bg-rose-600 hover:bg-rose-700 ${btn}`}>
          توليد متاهة (Maze)
        </button>
        <button type="button" disabled={isRunning} onClick={onGenerateUTrap} className={`bg-violet-600 hover:bg-violet-700 ${btn}`}>
          فخ الجدار U-Shape
        </button>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
          <span>سرعة الأنيميشن</span>
          <span>{speedLevel} / 10</span>
        </div>
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          disabled={isRunning}
          value={speedLevel}
          onChange={(e) => onChangeSpeed(Number(e.target.value))}
          className="w-full accent-blue-700 cursor-pointer"
          aria-label="سرعة الأنيميشن"
        />
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>بطيء — للشرح</span>
          <span>سريع</span>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
        <h3 className="text-xs font-bold text-slate-700">مفتاح الألوان (Legend)</h3>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded-sm flex items-center justify-center text-[10px] shrink-0 ${item.colorClass}`}>
                {item.symbol}
              </span>
              <span className="truncate">{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-slate-200 pt-3 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-700">المقارنة والنتائج</h3>
          <span className="text-[11px] text-slate-400">{metricsHistory.length} تشغيل</span>
        </div>
        <div className="max-h-52 overflow-auto border border-slate-200 rounded-lg">
          <table className="w-full text-[11px] text-right border-collapse">
            <thead className="bg-slate-100 text-slate-700 sticky top-0">
              <tr>
                <th className="p-1.5 border-b border-slate-200">الخوارزمية</th>
                <th className="p-1.5 border-b border-slate-200">مزارة</th>
                <th className="p-1.5 border-b border-slate-200">الكلفة</th>
                <th className="p-1.5 border-b border-slate-200">الزمن</th>
                <th className="p-1.5 border-b border-slate-200">أمثل؟</th>
              </tr>
            </thead>
            <tbody>
              {metricsHistory.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-3 text-center text-slate-400">
                    لا توجد نتائج بعد — شغّل البحث أولاً
                  </td>
                </tr>
              ) : (
                metricsHistory.map((item, idx) => (
                  <tr key={idx} className="odd:bg-white even:bg-slate-50">
                    <td className="p-1.5 border-b border-slate-100 font-semibold text-blue-900 uppercase">
                      {item.algorithm}
                      {item.heuristic !== "-" && (
                        <span className="block text-[10px] font-normal text-slate-400 normal-case">
                          {item.heuristic}
                        </span>
                      )}
                    </td>
                    <td className="p-1.5 border-b border-slate-100">{item.visitedCount}</td>
                    <td className="p-1.5 border-b border-slate-100">
                      {item.foundPath ? item.pathCost : "لا مسار"}
                    </td>
                    <td className="p-1.5 border-b border-slate-100" dir="ltr">
                      {item.executionTime.toFixed(1)}ms
                    </td>
                    <td className="p-1.5 border-b border-slate-100">
                      {!item.foundPath ? "—" : item.isOptimal ? "نعم" : "لا"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex gap-2">
          <button type="button" disabled={metricsHistory.length === 0} onClick={onExportJSON} className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border border-slate-300 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer">
            تصدير JSON
          </button>
          <button type="button" disabled={metricsHistory.length === 0} onClick={onExportCSV} className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border border-slate-300 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer">
            تصدير CSV
          </button>
          <button type="button" disabled={metricsHistory.length === 0 || isRunning} onClick={onClearMetrics} className="flex-1 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 border border-slate-300 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer">
            مسح النتائج
          </button>
        </div>
      </div>
    </aside>
  );
}
