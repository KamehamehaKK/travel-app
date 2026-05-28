"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import CityPicker from "@/components/CityPicker";

export default function PlanPage() {
  const router = useRouter();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [pickerTarget, setPickerTarget] = useState<"from" | "to" | null>(null);

  const swapLocations = () => {
    const tmp = from;
    setFrom(to);
    setTo(tmp);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return;
    const params = new URLSearchParams({
      departure: from.trim(),
      destination: to.trim(),
      earliestDepart: "06:00",
      latestDepart: "22:00",
    });
    router.push(`/compare?${params.toString()}`);
  };

  const inputField = (icon: string, label: string, placeholder: string, value: string, onClick: () => void) => (
    <div
      onClick={onClick}
      className="flex items-center gap-3 bg-surface-container-lowest border border-outline-variant rounded-xl p-3 focus-within:border-secondary transition-colors cursor-pointer"
    >
      <span className="text-lg shrink-0">{icon}</span>
      <div className="flex flex-col flex-1 min-w-0">
        <label className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">{label}</label>
        {value ? (
          <span className="text-[20px] font-bold text-on-surface truncate">{value}</span>
        ) : (
          <span className="text-[20px] font-bold text-outline truncate">{placeholder}</span>
        )}
      </div>
    </div>
  );

  const dateField = (icon: string, label: string, value: string, onChange: (v: string) => void, placeholder: string) => (
    <div className="flex-1 min-w-0 flex items-center gap-2 bg-surface-container-lowest border border-outline-variant rounded-xl px-3 py-2.5 focus-within:border-secondary transition-colors">
      <span className="text-base shrink-0">{icon}</span>
      <div className="flex flex-col min-w-0 flex-1">
        <label className="text-[10px] uppercase tracking-wider text-on-surface-variant font-bold truncate">{label}</label>
        <input
          className="bg-transparent border-none p-0 text-sm text-on-surface focus:ring-0 w-full outline-none placeholder:text-outline"
          type="date"
          min={new Date().toISOString().slice(0, 10)}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>
    </div>
  );

  const navBtn = "flex flex-col items-center gap-0.5 text-on-surface-variant active:scale-90 transition-transform";

  return (
    <>
      <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] font-sans antialiased pb-32">
        {/* TopAppBar */}
        <header className="fixed top-0 w-full max-w-[390px] z-40 bg-[#fff8f6] flex items-center justify-between px-4 py-4">
          <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-secondary shrink-0">
            <img
              alt="头像"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBauhEQv4VRjnSHjMNb30uvdUeIlm9YS6XJyiahf_wnALb2jSMzYPlSpP39qfhYLv2dqlWXauwP97exEUIL61MjrBFvL3Lq8tvFVL3eU4ws22fCN9oecN0q3UH_fxkfJcntkpXLeGgxCXDrA5trLc7YkcdijLWSdELhWUxnEMnsdjJZKrtGs09WU0rNSecKl80l_vJDRY0wqRkt4iJtSFrrB_5egwqJKhnebtU4Y2N51T5bTCKnqI5Qdx_RFvW36Ully_BKOxI9Dg"
            />
          </div>
          <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-primary leading-none">探索</h1>
          <button className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform text-lg">🔔</button>
        </header>

        <main className="pt-[72px] px-5 flex flex-col gap-10">
          {/* Hero 大图 */}
          <section className="relative w-full h-52 rounded-2xl overflow-hidden shadow-[0_4px_12px_rgba(0,78,137,0.15)]">
            <img
              alt="Travel"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCPfLBcqszJCMbQDFwmlTCPTiZhBr4LtDNHlAIxdviA2qRtiAkcPGYc803PhvXWhJ7uBitJhGjJheNqbKs0aSCLxLMKMe3wGHbU3CQoyrQsC_MVvsdjLDMtCMBz3y6sbUU45og6TpGGBAng9MK3PH6CbvCg5jrpG0TyJ8KvAc4RNK2z6RYCDf6Kex6EFxp7BILYqUTy8Syi44BChtkNVQAKJSHVjFrcSDazRMEZumSGiSm7CpYnf3QteSI4PWB9G5dKuoExy-NpsQ"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent flex flex-col justify-end p-6">
              <h1 className="text-white text-[24px] font-bold tracking-[-0.01em]">规划你的旅程</h1>
              <p className="text-white/90 text-sm mt-1">设计你的完美出行方案</p>
            </div>
          </section>

          {/* 规划表单 */}
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-5 flex flex-col gap-5 shadow-[0_4px_12px_rgba(0,78,137,0.15)] relative">
            {/* 路线输入 */}
            <div className="flex flex-col gap-2 relative">
              <button
                type="button"
                onClick={swapLocations}
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-surface-container shadow-sm border border-outline-variant/50 flex items-center justify-center text-secondary active:scale-95 transition-transform"
              >
                ⇅
              </button>

              {inputField("📍", "出发地", "当前所在城市", from, () => setPickerTarget("from"))}
              {inputField("🎯", "目的地", "想去哪里？", to, () => setPickerTarget("to"))}
            </div>

            {/* 日期选择 - 紧凑布局 */}
            <div className="flex gap-3 w-full">
              {dateField("📅", "出发日期", departDate, setDepartDate, "选择日期")}
              {dateField("🏁", "返程日期", returnDate, setReturnDate, "暂不返程")}
            </div>

            {/* 分隔线 */}
            <div className="w-full h-px bg-outline-variant/50" />

            {/* CTA */}
            <button
              type="submit"
              disabled={!from.trim() || !to.trim()}
              className="w-full h-14 bg-primary text-white rounded-xl flex items-center justify-center gap-2 text-[20px] font-bold shadow-md active:scale-95 transition-transform disabled:opacity-40 disabled:active:scale-100 mt-2"
            >
              🧭 规划我的行程
            </button>
          </form>
        </main>

        {/* 底部导航 */}
        <nav className="fixed bottom-0 left-0 right-0 max-w-[390px] mx-auto z-40 flex justify-around items-center px-4 pb-6 pt-3 bg-surface-container rounded-t-2xl shadow-[0_-4px_12px_rgba(0,78,137,0.15)]">
          <Link href="/" className={navBtn} style={{ textDecoration: "none", color: "inherit" }}>
            <span className="text-base">🧭</span>
            <span className="text-[10px] font-bold">探索</span>
          </Link>
          <div className="flex flex-col items-center gap-0.5 active:scale-90 transition-transform bg-primary-container text-on-primary-container rounded-full px-4 py-1">
            <span className="text-base">📋</span>
            <span className="text-[10px] font-bold">行程</span>
          </div>
          <Link href="/guide?destination=上海&days=3" className={navBtn} style={{ textDecoration: "none", color: "inherit" }}>
            <span className="text-base">🗺️</span>
            <span className="text-[10px] font-bold">攻略</span>
          </Link>
          <button className={navBtn}>
            <span className="text-base">👤</span>
            <span className="text-[10px] font-bold">我的</span>
          </button>
        </nav>
      </div>

      {/* 城市选择器 */}
      <CityPicker
        open={pickerTarget !== null}
        onClose={() => setPickerTarget(null)}
        onSelect={(cityName) => {
          if (pickerTarget === "from") setFrom(cityName);
          else if (pickerTarget === "to") setTo(cityName);
        }}
        title={pickerTarget === "from" ? "选择出发城市" : "选择目的地"}
      />
    </>
  );
}
