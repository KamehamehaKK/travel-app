"use client";

import { useState, useRef, useEffect } from "react";
import { citiesByLetter, hotCities, searchCities, alphabet } from "@/lib/cities";
import type { City } from "@/lib/cities";

interface Props {
  open: boolean;
  onClose: () => void;
  onSelect: (cityName: string) => void;
  title: string;
}

export default function CityPicker({ open, onClose, onSelect, title }: Props) {
  const [search, setSearch] = useState("");
  const [activeLetter, setActiveLetter] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) { setSearch(""); setActiveLetter(""); }
  }, [open]);

  const filteredSearch = search.trim() ? searchCities(search) : null;

  const letters = alphabet.filter((l) => citiesByLetter[l]?.length > 0);

  const scrollToLetter = (letter: string) => {
    setActiveLetter(letter);
    const el = document.getElementById(`city-section-${letter}`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSelect = (cityName: string) => {
    onSelect(cityName);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      {/* 底部弹出面板 */}
      <div className="relative bg-white rounded-t-2xl flex flex-col animate-slide-up" style={{ height: "85vh" }}>
        {/* 顶部标题栏 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/20">
          <button onClick={onClose} className="text-sm text-on-surface-variant active:scale-90 transition-transform">取消</button>
          <h2 className="text-base font-bold text-on-surface">{title}</h2>
          <div className="w-10" />
        </div>

        {/* 搜索框 */}
        <div className="px-5 py-3">
          <div className="flex items-center px-3 py-2.5 rounded-xl bg-surface-container-low">
            <span className="text-base mr-2">🔍</span>
            <input
              className="flex-1 bg-transparent border-none outline-none text-sm text-on-surface placeholder:text-on-surface-variant"
              placeholder="搜索城市名或拼音"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-on-surface-variant text-sm active:scale-90">✕</button>
            )}
          </div>
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-hidden flex relative">
          <div className="flex-1 overflow-y-auto" ref={listRef}>
            {filteredSearch ? (
              /* 搜索结果 */
              <div className="px-5 pb-8">
                {filteredSearch.length === 0 ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-on-surface-variant mb-3">未找到国内城市</p>
                    <button
                      onClick={() => handleSelect(search.trim())}
                      className="bg-primary text-white rounded-xl text-sm font-bold px-6 py-2.5 active:scale-95 transition-transform"
                    >
                      使用 &ldquo;{search.trim()}&rdquo; 作为目的地
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    {filteredSearch.map((city) => (
                      <CityRow key={city.pinyin} city={city} onSelect={handleSelect} />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* 城市列表 */
              <div className="px-5 pb-8">
                {/* 热门城市 */}
                <div className="mb-4">
                  <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-2 sticky top-0 bg-white py-1">热门城市</h3>
                  <div className="flex flex-wrap gap-2">
                    {hotCities.map((city) => (
                      <button
                        key={city.pinyin}
                        onClick={() => handleSelect(city.name)}
                        className="px-3 py-1.5 rounded-lg bg-surface-container-low text-sm text-on-surface active:scale-95 transition-transform"
                      >
                        {city.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 按字母分组 */}
                {letters.map((letter) => (
                  <div key={letter} id={`city-section-${letter}`} className="mb-3">
                    <h3 className="text-xs font-bold text-primary sticky top-0 bg-white py-1 z-10">{letter}</h3>
                    <div className="flex flex-col gap-0.5">
                      {(citiesByLetter[letter] || []).map((city) => (
                        <CityRow key={city.pinyin} city={city} onSelect={handleSelect} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 右侧字母索引 */}
          {!filteredSearch && (
            <div className="w-6 flex flex-col items-center justify-center gap-0.5 pr-2 text-[9px] font-bold text-on-surface-variant">
              {letters.map((l) => (
                <button
                  key={l}
                  onClick={() => scrollToLetter(l)}
                  className={`w-4 h-4 flex items-center justify-center rounded-full active:scale-90 transition-transform ${
                    activeLetter === l ? "bg-primary text-white" : ""
                  }`}
                >
                  {l}
                </button>
              ))}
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
  );
}

function CityRow({ city, onSelect }: { city: City; onSelect: (n: string) => void }) {
  return (
    <button
      onClick={() => onSelect(city.name)}
      className="flex items-center justify-between py-2.5 px-2 rounded-lg active:bg-surface-container-low transition-colors text-left"
    >
      <div className="flex items-center gap-3">
        <span className="text-sm font-bold text-on-surface">{city.name}</span>
        <span className="text-[11px] text-on-surface-variant">{city.province}</span>
      </div>
    </button>
  );
}
