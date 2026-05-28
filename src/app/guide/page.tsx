"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CityPicker from "@/components/CityPicker";
import { getCached, setCache } from "@/lib/cache";
import type { Attraction, FoodRecommendation, DayPlan, PlanItem } from "@/lib/types";

function today() { return new Date().toISOString().slice(0, 10); }
function addDays(date: string, n: number) { const d = new Date(date); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
function formatDate(date: string) { const d = new Date(date); return `${d.getMonth() + 1}月${d.getDate()}日`; }
function daysBetween(a: string, b: string) { return Math.max(1, Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000) + 1); }

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&h=800&fit=crop";

function cityFallbackImage(_city: string): string {
  return HERO_IMAGE;
}

function onImgError(e: React.SyntheticEvent<HTMLImageElement>, fallback: string) {
  if (e.currentTarget.src !== fallback) {
    e.currentTarget.src = fallback;
  }
}

function GuideContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // --- Initialize from URL params ---
  const paramDest = searchParams.get("destination") || "北京";
  const paramStart = searchParams.get("startDate") || today();
  const paramEnd = searchParams.get("endDate") || addDays(today(), 2);

  // --- City & Dates ---
  const [city, setCity] = useState(paramDest);
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [startDate, setStartDate] = useState(paramStart);
  const [endDate, setEndDate] = useState(paramEnd);
  const tripDays = daysBetween(startDate, endDate);

  // --- Tabs ---
  const [activeTab, setActiveTab] = useState<"景点" | "美食" | "行程">("景点");

  // --- Data ---
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [foods, setFoods] = useState<FoodRecommendation[]>([]);
  const [tripPlan, setTripPlan] = useState<DayPlan[]>([]);

  // --- Favorites ---
  const [favAttractions, setFavAttractions] = useState<Set<number>>(new Set());
  const [favFoods, setFavFoods] = useState<Set<number>>(new Set());
  const [showFavModal, setShowFavModal] = useState(false);

  // --- Loading ---
  const [loadingAttractions, setLoadingAttractions] = useState(false);
  const [loadingFood, setLoadingFood] = useState(false);
  const [loadingTrip, setLoadingTrip] = useState(false);
  const [error, setError] = useState("");
  const [showSaveToast, setShowSaveToast] = useState(false);

  // --- Drag state ---
  const [dragItem, setDragItem] = useState<{ dayIdx: number; itemIdx: number } | null>(null);
  const [dragOver, setDragOver] = useState<{ dayIdx: number; itemIdx: number } | null>(null);

  // --- Swipe delete state ---
  const swipeRef = useRef<{ dayIdx: number; itemIdx: number; startX: number } | null>(null);

  const isUpdating = loadingAttractions || loadingFood;

  // --- Fetch attractions & food when city changes (with cache) ---
  useEffect(() => {
    if (!city) return;

    const attrKey = `guide:attractions:${city}`;
    const foodKey = `guide:food:${city}`;

    const cachedAttr = getCached<Attraction[]>(attrKey);
    const cachedFood = getCached<FoodRecommendation[]>(foodKey);

    if (cachedAttr && cachedFood) {
      setAttractions(cachedAttr);
      setFoods(cachedFood);
      setFavAttractions(new Set());
      setFavFoods(new Set());
      setTripPlan([]);
      return;
    }

    setLoadingAttractions(true);
    setLoadingFood(true);
    setFavAttractions(new Set());
    setFavFoods(new Set());
    setTripPlan([]);
    setError("");

    fetch("/api/guide/attractions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        const list = data.attractions || [];
        setCache(attrKey, list);
        setAttractions(list);
        setLoadingAttractions(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoadingAttractions(false);
      });

    fetch("/api/guide/food", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ city }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        const list = data.food || [];
        setCache(foodKey, list);
        setFoods(list);
        setLoadingFood(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoadingFood(false);
      });
  }, [city]);

  // --- Toggle favorites ---
  const toggleFavAttraction = (idx: number) => {
    setFavAttractions((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  const toggleFavFood = (idx: number) => {
    setFavFoods((prev) => {
      const next = new Set(prev);
      next.has(idx) ? next.delete(idx) : next.add(idx);
      return next;
    });
  };

  // --- Generate trip from favorites ---
  const generateTrip = async () => {
    const favAttr = attractions.filter((_, i) => favAttractions.has(i));
    const favFd = foods.filter((_, i) => favFoods.has(i));

    if (favAttr.length === 0 && favFd.length === 0) {
      setError("请先在景点或美食中收藏喜欢的项目");
      return;
    }

    setError("");
    setLoadingTrip(true);
    try {
      const r = await fetch("/api/guide/trip-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          days: tripDays,
          attractions: favAttr,
          foods: favFd,
        }),
      });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setTripPlan(data.days || []);
      setActiveTab("行程");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "生成失败");
    }
    setLoadingTrip(false);
  };

  // --- Save trip ---
  const saveTrip = () => {
    const saved = JSON.parse(localStorage.getItem("saved-guides") || "[]");
    saved.unshift({
      id: Date.now().toString(),
      city,
      startDate,
      endDate,
      days: tripDays,
      plan: tripPlan,
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem("saved-guides", JSON.stringify(saved));
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2500);
  };

  // --- Drag & Drop handlers ---
  const handleDragStart = (dayIdx: number, itemIdx: number) => {
    setDragItem({ dayIdx, itemIdx });
  };

  const handleDragOver = (e: React.DragEvent, dayIdx: number, itemIdx: number) => {
    e.preventDefault();
    setDragOver({ dayIdx, itemIdx });
  };

  const handleDrop = (dayIdx: number, itemIdx: number) => {
    if (!dragItem) return;
    setTripPlan((prev) => {
      const next = prev.map((d) => ({ ...d, items: [...d.items] }));
      const sourceDay = next[dragItem.dayIdx];
      const targetDay = next[dayIdx];
      const [moved] = sourceDay.items.splice(dragItem.itemIdx, 1);
      targetDay.items.splice(itemIdx, 0, moved);
      return next;
    });
    setDragItem(null);
    setDragOver(null);
  };

  const handleDragEnd = () => {
    setDragItem(null);
    setDragOver(null);
  };

  // --- Swipe delete ---
  const handleTouchStart = (dayIdx: number, itemIdx: number, e: React.TouchEvent) => {
    swipeRef.current = { dayIdx, itemIdx, startX: e.touches[0].clientX };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!swipeRef.current) return;
    const endX = e.changedTouches[0].clientX;
    const diff = swipeRef.current.startX - endX;
    if (diff > 80) {
      const { dayIdx, itemIdx } = swipeRef.current;
      setTripPlan((prev) => {
        const next = prev.map((d) => ({ ...d, items: [...d.items] }));
        next[dayIdx].items.splice(itemIdx, 1);
        return next;
      });
    }
    swipeRef.current = null;
  };

  const removeTripItem = (dayIdx: number, itemIdx: number) => {
    setTripPlan((prev) => {
      const next = prev.map((d) => ({ ...d, items: [...d.items] }));
      next[dayIdx].items.splice(itemIdx, 1);
      return next.filter((d) => d.items.length > 0);
    });
  };

  // --- Time of day icon ---
  const timeIcon = (t: PlanItem["timeOfDay"]) => {
    switch (t) {
      case "上午": return "🌅";
      case "中午": return "☀️";
      case "下午": return "🌤️";
      case "晚上": return "🌙";
    }
  };

  return (
    <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] font-sans antialiased pb-28">
      {/* === Hero === */}
      <section className="relative w-full h-[340px] overflow-hidden">
        <img
          alt={city}
          className="w-full h-full object-cover"
          src={HERO_IMAGE}
          onError={(e) => onImgError(e, cityFallbackImage(city))}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* 透明顶栏 */}
        <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
          <button
            onClick={() => router.back()}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white active:scale-95 transition-transform"
          >
            <span className="text-base">←</span>
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md text-white active:scale-95 transition-transform">
            <span className="text-base">↗</span>
          </button>
        </div>

        {/* Hero 文字 */}
        <div className="absolute bottom-0 left-0 w-full p-6">
          <span className="text-xs font-bold text-primary-fixed-dim uppercase tracking-wider mb-2 block">
            AI 智能攻略
          </span>
          <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-white mb-1">
            随心所向
          </h1>
          <p className="text-sm text-white/80">发现{city}的无限可能</p>
        </div>
      </section>

      {/* === Loading Banner === */}
      {isUpdating && (
        <div className="px-4 mt-2">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary-container/60 text-on-primary-container text-sm font-bold animate-pulse">
            <span>🔄</span>
            <span>正在更新 {city} 的攻略...</span>
          </div>
        </div>
      )}

      {/* === Compact Top Bar: City + Tabs + Heart === */}
      <div className="sticky top-0 z-30 bg-[#fff8f6]/80 backdrop-blur-md px-4 py-3 border-b border-outline-variant/20 flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
        {/* City button */}
        <button
          onClick={() => setCityPickerOpen(true)}
          className="shrink-0 flex items-center gap-1 px-3 py-2 rounded-full bg-white border border-outline-variant shadow-sm active:scale-95 transition-transform"
        >
          <span className="text-sm">{isUpdating ? "⏳" : "🏙"}</span>
          <span className="text-sm font-bold text-on-surface">{city}</span>
          <span className="text-[10px] text-on-surface-variant">▼</span>
        </button>

        {/* Tabs */}
        {(["景点", "美食", "行程"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold active:scale-95 transition-all ${
              activeTab === tab
                ? "bg-primary-container text-on-primary-container shadow-md"
                : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            <span className="text-sm">{tab === "景点" ? "📸" : tab === "美食" ? "🍜" : "🗺️"}</span>
            {tab}
          </button>
        ))}

        {/* Heart counter */}
        <button
          onClick={() => setShowFavModal(true)}
          className="ml-auto shrink-0 flex items-center gap-1 px-3 py-2 rounded-full bg-surface-container-low active:scale-95 transition-transform"
        >
          <span className="text-sm">❤️</span>
          <span className="text-xs font-bold text-on-surface">{favAttractions.size + favFoods.size}</span>
        </button>
      </div>

      {/* === Error === */}
      {error && (
        <div className="mx-4 mt-4 px-4 py-3 rounded-xl bg-error-container text-on-error-container text-sm flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError("")} className="font-bold active:scale-90">✕</button>
        </div>
      )}

      {/* === Save Toast === */}
      {showSaveToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-full bg-on-surface text-white text-sm font-bold shadow-lg animate-pulse">
          ✅ 行程已保存！可在"我的"页面查看
        </div>
      )}

      {/* === Content Area === */}
      <div className="px-4 mt-4">

        {/* ========== 景点 Tab ========== */}
        {activeTab === "景点" && (
          <div className="flex flex-col gap-4">
            {loadingAttractions ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse" style={{ borderRadius: 24, aspectRatio: "4/5", background: "#e0d8d5" }} />
              ))
            ) : attractions.length === 0 ? (
              <div className="text-center py-16">
                <span className="text-5xl block mb-4">📸</span>
                <p className="text-sm text-on-surface-variant">暂无景点数据</p>
              </div>
            ) : (
              attractions.map((a, i) => (
                <article
                  key={i}
                  className="relative overflow-hidden active:scale-[0.98] transition-transform"
                  style={{ borderRadius: 24, aspectRatio: "4/5" }}
                >
                  <img
                    className="w-full h-full object-cover"
                    src={a.imageUrl || HERO_IMAGE}
                    alt={a.name}
                    onError={(e) => onImgError(e, cityFallbackImage(city))}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col gap-2">
                    <div className="flex justify-between items-end">
                      <div>
                        <h2 className="text-[24px] font-bold tracking-[-0.01em] text-white mb-1">
                          {a.name}
                        </h2>
                        <p className="text-sm text-white/80">{a.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFavAttraction(i)}
                        className="shrink-0 text-xl active:scale-125 transition-transform"
                      >
                        {favAttractions.has(i) ? "❤️" : "🤍"}
                      </button>
                    </div>
                    <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded text-white text-[10px] font-bold w-fit">
                      ⭐{a.rating} · {a.price} · {a.suggestedDuration}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* ========== 美食 Tab ========== */}
        {activeTab === "美食" && (
          <div className="flex flex-col gap-4">
            {loadingFood ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse" style={{ borderRadius: 24, aspectRatio: "4/5", background: "#e0d8d5" }} />
              ))
            ) : foods.length === 0 ? (
              <div className="text-center py-16">
                <span className="text-5xl block mb-4">🍜</span>
                <p className="text-sm text-on-surface-variant">暂无美食数据</p>
              </div>
            ) : (
              foods.map((f, i) => (
                <article
                  key={i}
                  className="relative overflow-hidden active:scale-[0.98] transition-transform"
                  style={{ borderRadius: 24, aspectRatio: "4/5" }}
                >
                  <img
                    className="w-full h-full object-cover"
                    src={f.imageUrl || HERO_IMAGE}
                    alt={f.name}
                    onError={(e) => onImgError(e, cityFallbackImage(city))}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col gap-2">
                    <div className="flex justify-between items-end">
                      <div>
                        <h2 className="text-[24px] font-bold tracking-[-0.01em] text-white mb-1">
                          {f.name}
                        </h2>
                        <p className="text-sm text-white/80">{f.description}</p>
                      </div>
                      <button
                        onClick={() => toggleFavFood(i)}
                        className="shrink-0 text-xl active:scale-125 transition-transform"
                      >
                        {favFoods.has(i) ? "❤️" : "🤍"}
                      </button>
                    </div>
                    <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded text-white text-[10px] font-bold w-fit">
                      {f.category} · {f.avgPrice}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* ========== 行程 Tab ========== */}
        {activeTab === "行程" && (
          <div className="flex flex-col gap-5">
            {/* Date Selectors */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-outline-variant shadow-sm">
                <span className="text-sm">📅</span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="text-xs font-bold text-on-surface bg-transparent border-none outline-none w-[5.5rem] [color-scheme:light]"
                />
              </div>

              <span className="shrink-0 text-xs text-on-surface-variant font-bold">→</span>

              <div className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-outline-variant shadow-sm">
                <input
                  type="date"
                  value={endDate}
                  min={addDays(startDate, 1)}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="text-xs font-bold text-on-surface bg-transparent border-none outline-none w-[5.5rem] [color-scheme:light]"
                />
              </div>

              <span className="shrink-0 text-xs text-on-surface-variant font-bold whitespace-nowrap">
                {tripDays} 天
              </span>
            </div>

            {/* Generate / Save+Regenerate buttons */}
            {tripPlan.length === 0 ? (
              <button
                onClick={generateTrip}
                disabled={loadingTrip}
                className="w-full h-14 bg-primary text-white rounded-xl text-sm font-bold shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loadingTrip ? (
                  <>⏳ 正在规划行程...</>
                ) : (
                  <>✨ 根据 {favAttractions.size + favFoods.size} 个收藏生成行程</>
                )}
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={saveTrip}
                  className="flex-1 h-12 bg-primary text-white rounded-xl text-sm font-bold shadow-md active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  💾 保存行程
                </button>
                <button
                  onClick={generateTrip}
                  disabled={loadingTrip}
                  className="flex-1 h-12 bg-surface-container-high text-on-surface rounded-xl text-sm font-bold active:scale-95 transition-transform flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loadingTrip ? "⏳ 规划中..." : "🔄 重新生成"}
                </button>
              </div>
            )}

            {/* 行程列表 */}
            {tripPlan.map((day, dayIdx) => (
              <div key={day.day} className="bg-white rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,78,137,0.08)]">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg">📅</span>
                  <h3 className="text-[18px] font-bold text-on-surface">
                    第 {day.day} 天
                  </h3>
                  <span className="text-xs text-on-surface-variant ml-auto">
                    {day.items.length} 项
                  </span>
                </div>

                <div className="flex flex-col gap-2">
                  {day.items.map((item, itemIdx) => (
                    <div
                      key={`${dayIdx}-${itemIdx}`}
                      draggable
                      onDragStart={() => handleDragStart(dayIdx, itemIdx)}
                      onDragOver={(e) => handleDragOver(e, dayIdx, itemIdx)}
                      onDrop={() => handleDrop(dayIdx, itemIdx)}
                      onDragEnd={handleDragEnd}
                      onTouchStart={(e) => handleTouchStart(dayIdx, itemIdx, e)}
                      onTouchEnd={handleTouchEnd}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all cursor-grab active:cursor-grabbing ${
                        dragOver?.dayIdx === dayIdx && dragOver?.itemIdx === itemIdx
                          ? "bg-primary-container/30 border-2 border-dashed border-primary"
                          : "bg-surface-variant/50"
                      }`}
                    >
                      {/* 拖拽手柄 */}
                      <span className="text-on-surface-variant text-sm cursor-grab">≡</span>

                      {/* 时间图标 */}
                      <span className="text-lg shrink-0">{timeIcon(item.timeOfDay)}</span>

                      {/* 内容 */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-on-surface-variant bg-surface-container-high px-1.5 py-0.5 rounded">
                            {item.timeOfDay}
                          </span>
                          <span className="text-[10px] font-bold text-primary bg-primary-container/50 px-1.5 py-0.5 rounded">
                            {item.type === "attraction" ? "景点" : "美食"}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-on-surface mt-1">{item.name}</h4>
                        <p className="text-xs text-on-surface-variant mt-0.5">{item.description}</p>
                      </div>

                      {/* 删除按钮 */}
                      <button
                        onClick={() => removeTripItem(dayIdx, itemIdx)}
                        className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full bg-error-container/50 text-error active:scale-90 transition-transform"
                      >
                        <span className="text-xs">✕</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* 空状态提示 */}
            {tripPlan.length === 0 && !loadingTrip && (
              <div className="text-center py-12">
                <span className="text-5xl block mb-4">🗺️</span>
                <p className="text-sm text-on-surface-variant mb-1">尚未生成行程</p>
                <p className="text-xs text-on-surface-variant/60">
                  设置日期，然后在景点和美食中收藏喜欢的项目，点击上方按钮自动生成行程
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* === Favorites Modal === */}
      {showFavModal && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowFavModal(false)} />
          <div className="relative bg-white rounded-t-2xl animate-slide-up flex flex-col" style={{ maxHeight: "70vh" }}>
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/20">
              <button
                onClick={() => setShowFavModal(false)}
                className="text-sm text-on-surface-variant active:scale-90 transition-transform"
              >
                关闭
              </button>
              <h2 className="text-base font-bold text-on-surface">我的收藏</h2>
              <div className="w-10" />
            </div>

            {/* Content */}
            <div className="overflow-y-auto p-5 space-y-5" style={{ maxHeight: "55vh" }}>
              {/* Attractions */}
              <div>
                <h3 className="text-sm font-bold text-on-surface mb-3">
                  📸 收藏的景点 ({favAttractions.size})
                </h3>
                {favAttractions.size === 0 ? (
                  <p className="text-xs text-on-surface-variant py-3">暂无收藏的景点</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {attractions
                      .map((a, i) => ({ a, i }))
                      .filter(({ i }) => favAttractions.has(i))
                      .map(({ a, i }) => (
                        <div
                          key={i}
                          className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-surface-variant/50"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm shrink-0">📍</span>
                            <span className="text-sm font-bold text-on-surface truncate">{a.name}</span>
                          </div>
                          <button
                            onClick={() => toggleFavAttraction(i)}
                            className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-error-container/30 text-error text-xs active:scale-90"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Foods */}
              <div>
                <h3 className="text-sm font-bold text-on-surface mb-3">
                  🍜 收藏的美食 ({favFoods.size})
                </h3>
                {favFoods.size === 0 ? (
                  <p className="text-xs text-on-surface-variant py-3">暂无收藏的美食</p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {foods
                      .map((f, i) => ({ f, i }))
                      .filter(({ i }) => favFoods.has(i))
                      .map(({ f, i }) => (
                        <div
                          key={i}
                          className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-surface-variant/50"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm shrink-0">🍽️</span>
                            <span className="text-sm font-bold text-on-surface truncate">{f.name}</span>
                          </div>
                          <button
                            onClick={() => toggleFavFood(i)}
                            className="shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-error-container/30 text-error text-xs active:scale-90"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              {/* Empty all */}
              {favAttractions.size === 0 && favFoods.size === 0 && (
                <div className="text-center py-8">
                  <span className="text-4xl block mb-3">💝</span>
                  <p className="text-sm text-on-surface-variant">
                    还没有收藏，去景点和美食页面逛逛吧
                  </p>
                </div>
              )}
            </div>
          </div>

          <style jsx>{`
            @keyframes slideUp {
              from { transform: translateY(100%); }
              to { transform: translateY(0); }
            }
            .animate-slide-up {
              animation: slideUp 0.25s ease-out;
            }
          `}</style>
        </div>
      )}

      {/* === CityPicker Modal === */}
      <CityPicker
        open={cityPickerOpen}
        onClose={() => setCityPickerOpen(false)}
        onSelect={(name) => {
          setCity(name);
          const params = new URLSearchParams(searchParams.toString());
          params.set("destination", name);
          router.replace(`/guide?${params.toString()}`, { scroll: false });
        }}
        title="选择旅游城市"
      />
    </div>
  );
}

export default function GuidePage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] flex items-center justify-center">
          <p className="text-sm text-on-surface-variant">加载中...</p>
        </div>
      }
    >
      <GuideContent />
    </Suspense>
  );
}
