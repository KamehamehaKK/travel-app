"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const categories = [
  { icon: "🔥", label: "热门" },
  { icon: "🌲", label: "自然" },
  { icon: "🚶", label: "城市" },
  { icon: "🍽️", label: "美食" },
];

const destinations = [
  {
    id: "paris",
    name: "巴黎黄昏",
    subtitle: "3天城市漫步",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBbVHVd2Pg_8KQLn6J-l7bqjV1VexIX9fRRiSWdBfIDShtiM4D4Qp13hq_DS1dejTHeE3_xivie5uEw5bqX32MF9vAC85_73lxhCw4hoj-AZO39x4ugtdRJoYVOTX-ugs-ontuKiF3KxWC6jiOxFnSPXs-tWIZe0EThYxDlkxkuydzRwVGQE-d_lE7iFKRbOEdVpqx-7wmuC1KFNNbvzr9agZv5DXYwMk3pF16ovapPiinUH0UbbQfKDvdk8tgJj-hltebz5UGCGQ",
    tag: "✈️ 含机票",
    featured: true,
  },
  {
    id: "tokyo",
    name: "东京霓虹之夜",
    subtitle: "摄影打卡圣地",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD8Y1xQPcg5sJ6hBIard7SWHknAU0XR4N85B7xmlM-67PDA-lIt_zoZv65B0JUKgMjfw9EKxrV4HOHrhQJanzpw1Pile8_N3EX4d8-3a-Ag7kLqoGE9OD_ywhI0574_hNQ4gvm5Qt2BVanrRF0ltcBYpONxMerMcQenILDWIwZVDOM7kJotp4gm_bAybPF4W8t9aNX4euSFrBy1r-mij_1zj3bBzDL1cFmVNPoe9IT5cGOzGOhPS7GRpR01CMDgbJ9QIBWjZOXtLQ",
    tag: "热门",
  },
  {
    id: "swiss",
    name: "瑞士阿尔卑斯",
    subtitle: "自然风光胜地",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCCN5JCpiEc_37p6QQx_CPgw3fmCcJG5qnpbTNbCvjo-7vIQpOWOxzjnyLO4QJ54HmxICOcS4F3mf_cUF5txm1DoCsSL_bGK8xStp38fIEZWdvR8T_EPXzcRRn78wIB0LUiZRjPR-oiiYS7iIYKpYVG43j3Ldya0CLyYppWcgUVdvNLtUHXoq4GYiOR8uLEz0xHnD2wb22RmnVv0ibplXglKPUTThePIloxVw8ExVaYWfvv8B0WRXyQdbjaNaTSQ4FHEpg2VQKB_w",
  },
  {
    id: "dubai",
    name: "迪拜奢华之旅",
    subtitle: "都市探索体验",
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDLbdn3feC74qolX3mffWsS1ROtHWAZQfhAvT5y84ekpgZJhXIzSBmVbJB7fqe0xMUpUEIF8pg5LAIddMn8XZXqtggtUqI7TGAP0Ap01dLWk7FDQ08ehPh-o-ZuHcwJ_dnlTNGVCaAYAdWJY8-PucypwempiRiRnJ5T2KwnH9cggFLWEwlN4aRM7Kj6Q6a9ZG4Gh7snsK9sF_RT-Pp6JZESNcpKiO13Tu9ReHlZpyNgVHYYvyesEyoV4_rGrUdbij-cLWUGW1A4tw",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("热门");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/guide?destination=${encodeURIComponent(searchQuery.trim())}&days=3&budget=中等`);
  };

  const goTo = (name: string) => {
    router.push(`/guide?destination=${encodeURIComponent(name)}&days=3&budget=中等`);
  };

  const chipClass = (active: boolean) =>
    `shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap active:scale-95 transition-transform ${
      active ? "bg-primary-container text-on-primary-container shadow-[0_4px_12px_rgba(0,78,137,0.15)]" : "bg-surface-container-low text-on-surface-variant"
    }`;

  const navClass = (active: boolean) =>
    `flex flex-col items-center gap-0.5 active:scale-90 transition-transform ${active ? "bg-primary-container text-on-primary-container rounded-full px-4 py-1" : "text-on-surface-variant"}`;

  return (
    <div className="w-full max-w-[390px] mx-auto min-h-screen bg-[#fff8f6] font-sans antialiased pb-24">
      {/* 顶部栏 */}
      <header className="sticky top-0 z-40 bg-[#fff8f6] px-5 py-3 flex items-center justify-between">
        <button className="w-9 h-9 rounded-full overflow-hidden border-2 border-secondary shrink-0">
          <img
            alt="头像"
            className="w-full h-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBauhEQv4VRjnSHjMNb30uvdUeIlm9YS6XJyiahf_wnALb2jSMzYPlSpP39qfhYLv2dqlWXauwP97exEUIL61MjrBFvL3Lq8tvFVL3eU4ws22fCN9oecN0q3UH_fxkfJcntkpXLeGgxCXDrA5trLc7YkcdijLWSdELhWUxnEMnsdjJZKrtGs09WU0rNSecKl80l_vJDRY0wqRkt4iJtSFrrB_5egwqJKhnebtU4Y2N51T5bTCKnqI5Qdx_RFvW36Ully_BKOxI9Dg"
          />
        </button>
        <h1 className="text-[32px] font-extrabold tracking-[-0.02em] text-primary leading-none">探索</h1>
        <div className="flex items-center gap-3">
          <button className="w-9 h-9 rounded-full flex items-center justify-center bg-surface-container-high active:scale-90 transition-transform text-lg">☀️</button>
          <button className="w-9 h-9 rounded-full flex items-center justify-center active:scale-90 transition-transform text-lg">🔔</button>
        </div>
      </header>

      <main className="px-5 pt-2 flex flex-col gap-8">
        {/* 搜索栏 */}
        <form onSubmit={handleSearch} className="flex items-center px-4 py-3 rounded-full bg-white border border-outline-variant shadow-[0_4px_12px_rgba(0,78,137,0.15)] focus-within:border-primary transition-colors">
          <span className="text-base mr-3">🔍</span>
          <input
            className="w-full bg-transparent border-none outline-none text-base text-on-surface placeholder:text-on-surface-variant"
            placeholder="你想去哪里？"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>

        {/* 分类 Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button key={cat.label} onClick={() => setActiveCategory(cat.label)} className={chipClass(activeCategory === cat.label)}>
              <span className="text-sm">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>

        {/* 卡片列表 */}
        <div className="flex flex-col gap-4 pb-8">
          {destinations.map((dest) =>
            dest.featured ? (
              <article key={dest.id} onClick={() => goTo(dest.name)} className="relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform" style={{ borderRadius: 24, aspectRatio: "4/5" }}>
                <img className="w-full h-full object-cover" src={dest.image} alt={dest.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col gap-2">
                  <div className="flex justify-between items-end">
                    <div>
                      <h2 className="text-[24px] font-bold tracking-[-0.01em] text-white mb-1">{dest.name}</h2>
                      <p className="text-sm text-white/80">{dest.subtitle}</p>
                    </div>
                    <span className="text-xl">🤍</span>
                  </div>
                  {dest.tag && (
                    <span className="bg-white/20 backdrop-blur-md px-2 py-1 rounded text-white text-[10px] font-bold w-fit">{dest.tag}</span>
                  )}
                </div>
              </article>
            ) : (
              <article key={dest.id} onClick={() => goTo(dest.name)} className="relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform" style={{ borderRadius: 24, aspectRatio: "4/3" }}>
                <img className="w-full h-full object-cover" src={dest.image} alt={dest.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 w-full p-4">
                  <h2 className="text-[20px] font-bold text-white">{dest.name}</h2>
                  <p className="text-sm text-white/80">{dest.subtitle}</p>
                </div>
                {dest.tag && (
                  <span className="absolute top-4 right-4 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full">{dest.tag}</span>
                )}
              </article>
            )
          )}
        </div>
      </main>

      {/* 底部导航 */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-[390px] mx-auto z-50 flex justify-around items-center px-4 pb-6 pt-3 bg-surface-container rounded-t-xl shadow-[0_-4px_12px_rgba(0,78,137,0.15)]">
        <button className={navClass(true)}>
          <span className="text-base">🧭</span>
          <span className="text-[10px] font-bold">探索</span>
        </button>
        <Link href="/plan" className={navClass(false)} style={{ textDecoration: "none", color: "inherit" }}>
          <span className="text-base">📋</span>
          <span className="text-[10px] font-bold">行程</span>
        </Link>
        <Link href="/guide?destination=上海&days=3" className={navClass(false)} style={{ textDecoration: "none", color: "inherit" }}>
          <span className="text-base">🗺️</span>
          <span className="text-[10px] font-bold">攻略</span>
        </Link>
        <button className={navClass(false)}>
          <span className="text-base">👤</span>
          <span className="text-[10px] font-bold">我的</span>
        </button>
      </nav>
    </div>
  );
}
