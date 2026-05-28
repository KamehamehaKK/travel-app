"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { DayPlan, PlanItem } from "@/lib/types";

interface SavedTrip {
  id: string;
  destination: string;
  departure: string;
  transport: string;
  departTime: string;
  arriveTime: string;
  price: string;
  savedAt: string;
}

interface SavedGuide {
  id: string;
  city: string;
  startDate: string;
  endDate: string;
  days: number;
  plan: DayPlan[];
  savedAt: string;
}

function formatDate(date: string) {
  const d = new Date(date);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

export default function SavedPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"交通" | "行程">("交通");
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [guides, setGuides] = useState<SavedGuide[]>([]);

  useEffect(() => {
    const savedTrips = localStorage.getItem("saved-trips");
    if (savedTrips) {
      try { setTrips(JSON.parse(savedTrips)); } catch { setTrips([]); }
    }
    const savedGuides = localStorage.getItem("saved-guides");
    if (savedGuides) {
      try { setGuides(JSON.parse(savedGuides)); } catch { setGuides([]); }
    }
  }, []);

  const removeTrip = (id: string) => {
    const updated = trips.filter((t) => t.id !== id);
    setTrips(updated);
    localStorage.setItem("saved-trips", JSON.stringify(updated));
  };

  const removeGuide = (id: string) => {
    const updated = guides.filter((g) => g.id !== id);
    setGuides(updated);
    localStorage.setItem("saved-guides", JSON.stringify(updated));
  };

  const timeIcon = (t: PlanItem["timeOfDay"]) => {
    switch (t) {
      case "上午": return "🌅";
      case "中午": return "☀️";
      case "下午": return "🌤️";
      case "晚上": return "🌙";
    }
  };

  return (
    <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] font-sans antialiased pb-24">
      {/* 顶部栏 */}
      <header className="sticky top-0 z-40 bg-[#fff8f6] px-5 py-4 flex items-center gap-3 border-b border-outline-variant/20">
        <button onClick={() => router.push("/")} className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform text-lg">←</button>
        <h1 className="text-[24px] font-bold tracking-[-0.01em] text-on-surface">我的收藏</h1>
      </header>

      {/* Tabs */}
      <div className="sticky top-[60px] z-30 bg-[#fff8f6]/80 backdrop-blur-md px-5 py-3 border-b border-outline-variant/20 flex gap-3">
        {(["交通", "行程"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`shrink-0 px-5 py-2 rounded-full text-sm font-bold active:scale-95 transition-all ${
              activeTab === tab
                ? "bg-primary-container text-on-primary-container shadow-md"
                : "bg-surface-container-low text-on-surface-variant"
            }`}
          >
            {tab === "交通" ? "✈️" : "🗺️"} {tab} ({tab === "交通" ? trips.length : guides.length})
          </button>
        ))}
      </div>

      <div className="px-5 pt-5">
        {/* ========== 交通收藏 ========== */}
        {activeTab === "交通" && (
          <>
            {trips.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <span className="text-6xl mb-4">🔖</span>
                <h2 className="text-[20px] font-bold text-on-surface mb-2">暂无交通收藏</h2>
                <p className="text-sm text-on-surface-variant mb-6">去方案对比页选择你喜欢的行程吧</p>
                <button onClick={() => router.push("/plan")} className="bg-primary text-white rounded-xl text-sm font-bold px-6 py-3 shadow-md active:scale-95 transition-transform">
                  去规划行程
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {trips.map((trip) => (
                  <div key={trip.id} className="bg-white rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,78,137,0.08)]">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-bold text-on-surface">{trip.departure}</span>
                          <span className="text-on-surface-variant">→</span>
                          <span className="text-sm font-bold text-on-surface">{trip.destination}</span>
                        </div>
                        <span className="text-xs text-on-surface-variant">{trip.transport}</span>
                      </div>
                      <button onClick={() => removeTrip(trip.id)} className="text-lg active:scale-90 transition-transform">🗑️</button>
                    </div>
                    <div className="flex items-center justify-between bg-surface-variant/50 rounded-lg p-3">
                      <div className="text-center">
                        <p className="text-[10px] text-on-surface-variant mb-0.5">出发</p>
                        <p className="text-xs font-bold text-on-surface">{trip.departTime}</p>
                      </div>
                      <span className="text-on-surface-variant text-xs">→</span>
                      <div className="text-center">
                        <p className="text-[10px] text-on-surface-variant mb-0.5">到达</p>
                        <p className="text-xs font-bold text-on-surface">{trip.arriveTime}</p>
                      </div>
                      <div className="w-px h-8 bg-outline-variant/30" />
                      <div className="text-center">
                        <p className="text-[10px] text-on-surface-variant mb-0.5">价格</p>
                        <p className="text-xs font-bold text-primary">{trip.price}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* ========== 行程收藏 ========== */}
        {activeTab === "行程" && (
          <>
            {guides.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <span className="text-6xl mb-4">🗺️</span>
                <h2 className="text-[20px] font-bold text-on-surface mb-2">暂无行程收藏</h2>
                <p className="text-sm text-on-surface-variant mb-6">去攻略页面生成并保存你的行程吧</p>
                <button onClick={() => router.push("/guide")} className="bg-primary text-white rounded-xl text-sm font-bold px-6 py-3 shadow-md active:scale-95 transition-transform">
                  去探索攻略
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {guides.map((guide) => (
                  <div key={guide.id} className="bg-white rounded-2xl p-5 shadow-[0_4px_24px_rgba(0,78,137,0.08)]">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-base font-bold text-on-surface mb-1">{guide.city}</h3>
                        <p className="text-xs text-on-surface-variant">
                          {formatDate(guide.startDate)} → {formatDate(guide.endDate)} · {guide.days}天
                        </p>
                      </div>
                      <button onClick={() => removeGuide(guide.id)} className="text-lg active:scale-90 transition-transform">🗑️</button>
                    </div>

                    {guide.plan.map((day) => (
                      <div key={day.day} className="mb-3 last:mb-0">
                        <p className="text-xs font-bold text-primary mb-2">第 {day.day} 天</p>
                        <div className="flex flex-col gap-1">
                          {day.items.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-variant/50"
                            >
                              <span className="text-sm shrink-0">{timeIcon(item.timeOfDay)}</span>
                              <span className="text-[10px] font-bold text-primary bg-primary-container/50 px-1.5 py-0.5 rounded shrink-0">
                                {item.type === "attraction" ? "景点" : "美食"}
                              </span>
                              <span className="text-xs font-bold text-on-surface truncate">{item.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
