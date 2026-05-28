"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getCached, setCache } from "@/lib/cache";

interface TravelOption {
  id: string;
  transport: string;
  icon: string;
  departTime: string;
  arriveTime: string;
  duration: string;
  price: string;
  provider: string;
  source: "api" | "ai-estimate";
  pros: string;
  cons: string;
  departAirport?: string;
  arriveAirport?: string;
  departTerminal?: string;
  arriveTerminal?: string;
}

interface ApiResponse {
  options: TravelOption[];
  source: "mixed" | "ai-estimate";
}

function CompareContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [options, setOptions] = useState<TravelOption[]>([]);
  const [dataSource, setDataSource] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const departure = searchParams.get("departure") || "";
  const destination = searchParams.get("destination") || "";

  useEffect(() => {
    if (!departure || !destination) { router.push("/plan"); return; }
    const today = new Date().toISOString().slice(0, 10);
    const cacheKey = `travel-options:${departure}:${destination}:${today}`;

    const cached = getCached<{ options: TravelOption[]; source: string }>(cacheKey);
    if (cached) {
      setOptions(cached.options);
      setDataSource(cached.source);
      setLoading(false);
      return;
    }

    fetch("/api/travel-options", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ departure, destination, departDate: today }),
    })
      .then((r) => r.json())
      .then((data: ApiResponse) => {
        if ("error" in (data as unknown as { error: string })) throw new Error((data as unknown as { error: string }).error);
        setCache(cacheKey, { options: data.options, source: data.source });
        setOptions(data.options);
        setDataSource(data.source);
        setLoading(false);
      })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [departure, destination, router]);

  const toggleSave = (opt: TravelOption) => {
    const newSaved = new Set(savedIds);
    if (newSaved.has(opt.id)) newSaved.delete(opt.id); else newSaved.add(opt.id);
    setSavedIds(newSaved);
    const savedTrips = JSON.parse(localStorage.getItem("saved-trips") || "[]");
    if (newSaved.has(opt.id)) {
      savedTrips.push({ id: opt.id + "-" + Date.now(), destination, departure, transport: opt.transport, departTime: opt.departTime, arriveTime: opt.arriveTime, price: opt.price, savedAt: new Date().toISOString() });
    } else {
      const idx = savedTrips.findIndex((t: { id: string }) => t.id === opt.id);
      if (idx > -1) savedTrips.splice(idx, 1);
    }
    localStorage.setItem("saved-trips", JSON.stringify(savedTrips));
  };

  if (error) {
    return (
      <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] flex items-center justify-center px-5">
        <div className="text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h2 className="text-[24px] font-bold text-on-surface mb-2">获取失败</h2>
          <p className="text-sm text-on-surface-variant mb-6">{error}</p>
          <button onClick={() => router.back()} className="bg-primary text-white rounded-xl text-sm font-bold px-8 py-3 shadow-md active:scale-95 transition-transform">返回重试</button>
        </div>
      </div>
    );
  }

  const apiOptions = options.filter((o) => o.source === "api");
  const aiOptions = options.filter((o) => o.source !== "api");

  return (
    <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] font-sans antialiased pb-8">
      <header className="sticky top-0 z-40 bg-[#fff8f6] px-5 py-4 flex items-center gap-3 border-b border-outline-variant/20">
        <button onClick={() => router.back()} className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform text-lg">←</button>
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.01em] text-on-surface">方案对比</h1>
          <p className="text-xs text-on-surface-variant">{departure} → {destination}</p>
        </div>
      </header>

      <div className="px-5 pt-5">
        {dataSource && (
          <div className={`flex items-center gap-2 mb-5 text-xs rounded-xl p-3 ${dataSource === "mixed" ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}`}>
            <span>{dataSource === "mixed" ? "✅" : "🤖"}</span>
            <span>{dataSource === "mixed" ? "含真实航班数据" : "当前为AI预估数据，仅供参考"}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col gap-4">{[1,2,3,4].map((i) => (<div key={i} className="bg-white rounded-2xl p-5 animate-pulse"><div className="h-5 bg-surface-variant rounded w-24 mb-3"/><div className="h-4 bg-surface-variant rounded w-full mb-2"/><div className="h-4 bg-surface-variant rounded w-2/3"/></div>))}</div>
        ) : (
          <div className="flex flex-col gap-6 mb-6">
            {/* === 真实航班 === */}
            {apiOptions.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-green-700 mb-3 flex items-center gap-1.5"><span>✅</span> AviationStack 真实航班</h3>
                <div className="flex flex-col gap-3">
                  {apiOptions.map((opt) => (
                    <div key={opt.id} className={`bg-white rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,78,137,0.08)] border-2 ${savedIds.has(opt.id) ? "border-primary" : "border-green-200"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{opt.icon}</span>
                          <div>
                            <span className="text-sm font-bold text-on-surface">{opt.provider}</span>
                            {/* 机场信息 */}
                            <p className="text-[11px] text-on-surface-variant">
                              {opt.departAirport}{opt.departTerminal ? ` T${opt.departTerminal}` : ""}
                              <span className="mx-1">→</span>
                              {opt.arriveAirport}{opt.arriveTerminal ? ` T${opt.arriveTerminal}` : ""}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded">官方数据</span>
                      </div>
                      <div className="flex items-center justify-between bg-surface-variant/50 rounded-lg p-3 mb-3">
                        <div className="text-center"><p className="text-[10px] text-on-surface-variant mb-0.5">出发</p><p className="text-xs font-bold">{opt.departTime}</p></div>
                        <div className="text-center"><p className="text-[10px] text-on-surface-variant mb-0.5">耗时</p><p className="text-xs font-bold text-primary">{opt.duration}</p></div>
                        <div className="text-center"><p className="text-[10px] text-on-surface-variant mb-0.5">到达</p><p className="text-xs font-bold">{opt.arriveTime}</p></div>
                      </div>
                      <button onClick={() => toggleSave(opt)} className={`w-full py-2.5 rounded-xl text-xs font-bold active:scale-95 transition-all ${savedIds.has(opt.id) ? "bg-primary text-white" : "bg-surface-container-low text-on-surface-variant"}`}>
                        {savedIds.has(opt.id) ? "✓ 已收藏" : "＋ 收藏此方案"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === AI 预估 === */}
            {aiOptions.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-amber-600 mb-3 flex items-center gap-1.5"><span>🤖</span> AI 预估方案</h3>
                <div className="flex flex-col gap-3">
                  {aiOptions.map((opt) => (
                    <div key={opt.id} className={`bg-white rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,78,137,0.08)] border-2 ${savedIds.has(opt.id) ? "border-primary" : "border-transparent"}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{opt.icon}</span>
                          <div>
                            <span className="text-sm font-bold text-on-surface">{opt.transport}</span>
                            <p className="text-[11px] text-on-surface-variant">{opt.provider}</p>
                          </div>
                        </div>
                        <span className="text-sm text-amber-600 bg-amber-50 px-2 py-0.5 rounded">AI预估</span>
                      </div>
                      <div className="flex items-center justify-between bg-surface-variant/50 rounded-lg p-3 mb-3">
                        <div className="text-center"><p className="text-[10px] text-on-surface-variant mb-0.5">出发</p><p className="text-xs font-bold">{opt.departTime}</p></div>
                        <div className="text-center"><p className="text-[10px] text-on-surface-variant mb-0.5">耗时</p><p className="text-xs font-bold text-primary">{opt.duration}</p></div>
                        <div className="text-center"><p className="text-[10px] text-on-surface-variant mb-0.5">到达</p><p className="text-xs font-bold">{opt.arriveTime}</p></div>
                      </div>
                      <div className="flex gap-2 text-[10px] mb-4">
                        <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">👍 {opt.pros}</span>
                        <span className="px-2 py-1 bg-red-100 text-red-600 rounded-full">👎 {opt.cons}</span>
                      </div>
                      <button onClick={() => toggleSave(opt)} className={`w-full py-2.5 rounded-xl text-xs font-bold active:scale-95 transition-all ${savedIds.has(opt.id) ? "bg-primary text-white" : "bg-surface-container-low text-on-surface-variant"}`}>
                        {savedIds.has(opt.id) ? "✓ 已收藏" : "＋ 收藏此方案"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {savedIds.size > 0 && (
          <button onClick={() => router.push("/saved")} className="w-full py-3 rounded-xl bg-surface-container-low text-on-surface-variant text-sm font-bold active:scale-95 transition-transform flex items-center justify-center gap-2">
            🔖 查看我的收藏 ({savedIds.size})
          </button>
        )}
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] flex items-center justify-center"><p className="text-sm text-on-surface-variant">加载中...</p></div>}>
      <CompareContent />
    </Suspense>
  );
}
