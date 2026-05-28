# 攻略板块 — 架构与 Agent 设计

## 概述

攻略板块 (`/guide`) 采用 **数据层 + AI 编排层** 双层架构，为用户选择的城市生成真实、排名的景点和美食推荐。

```
用户选择城市 + 日期范围
        │
        ▼
┌──────────────────────────────────────────┐
│           前端 (src/app/guide/page.tsx)    │
│                                          │
│  Hero → 城市/日期选择器 → 3 Tab           │
│  (景点卡片流 / 美食卡片流 / 行程规划)       │
└──────────────┬───────────────────────────┘
               │ POST /api/guide/*
               ▼
┌──────────────────────────────────────────┐
│        API 路由层 (src/app/api/guide/)     │
│                                          │
│  attractions/route.ts → runAttractionAgent│
│  food/route.ts        → runFoodAgent      │
│  trip-plan/route.ts   → runTripPlanAgent  │
└──────────────┬───────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│         Agent 层 (src/agents/)            │
│                                          │
│  ┌─────────────────────────────────┐     │
│  │ attraction.ts / food.ts          │     │
│  │                                  │     │
│  │  Step 1: 调用 Amap POI 搜索      │     │
│  │    → 高德 text search API        │     │
│  │    → 获取 20 条真实 POI          │     │
│  │                                  │     │
│  │  Step 2: 代码层评分过滤           │     │
│  │    → filterNoise() 除噪          │     │
│  │    → scorePOI() 多维打分          │     │
│  │    → 取 Top 15                   │     │
│  │                                  │     │
│  │  Step 3: DeepSeek v4 Pro 排序     │     │
│  │    → 根据训练知识重新排名         │     │
│  │    → 补充中文描述、时长、价格      │     │
│  │    → 返回 Top 6-8 JSON           │     │
│  └─────────────────────────────────┘     │
│                                          │
│  ┌─────────────────────────────────┐     │
│  │ trip-plan.ts                     │     │
│  │   根据收藏的景点+美食+天数         │     │
│  │   → DeepSeek 生成 day-by-day 行程 │     │
│  └─────────────────────────────────┘     │
└──────────────┬───────────────────────────┘
               │
               ▼
┌──────────────────────────────────────────┐
│        数据源层 (src/lib/)                 │
│                                          │
│  amap.ts     → 高德 POI 搜索 + 评分       │
│  llm.ts      → DeepSeek API 客户端        │
│  claude.ts   → Claude API 客户端 (旧)     │
└──────────────────────────────────────────┘
```

---

## 数据流详解

### 景点/美食 Agent 执行流程

```
runAttractionAgent("上海")
│
├─ Step 1: searchAttractions("上海")
│   └─ fetchPOIs(keywords="上海 景点", city="上海", types="110000|110100|140000")
│       └─ GET https://restapi.amap.com/v3/place/text?...
│       └─ 返回 20 条原始 POI (名称/地址/评分/照片/坐标)
│
├─ Step 2: 评分 & 过滤
│   ├─ filterNoise()  → 排除小区、办公楼、公交站等
│   └─ scorePOI()     → 多维加权打分
│       score = rating × 2.0
│              + min(photos/3, 2)
│              + hasDeepInfo ? 1.0
│              + isScenicType ? 1.5
│              + isCoreDistrict ? 1.0
│       → 取 Top 15
│
├─ Step 3: callDeepSeek(systemPrompt, userMessage)
│   └─ POST https://api.deepseek.com/v1/chat/completions
│       模型: deepseek-v4-pro
│       输入: POI 列表 + 排序要求
│       输出: { attractions: [...] }
│
└─ 返回 → API route → 前端渲染
```

### 降级策略

| 条件 | 行为 |
|------|------|
| AMAP_KEY 未配置 | `searchAttractions` 返回空数组，Agent 靠 DeepSeek 训练知识推荐 |
| DEEPSEEK_API_KEY 未配置 | `callDeepSeek` 返回内置 mock 数据 |
| Amap API 请求失败 | `try/catch` 捕获，POI 列表为空，继续走 LLM 模式 |
| DeepSeek API 请求失败 | `try/catch` 捕获，fallback 到 mock |

---

## 关键文件

| 文件 | 用途 |
|------|------|
| `src/app/guide/page.tsx` | 攻略页面 UI (Hero + 日期选择 + 3 Tab + 卡片流 + 行程拖拽) |
| `src/app/api/guide/attractions/route.ts` | 景点 API 端点 |
| `src/app/api/guide/food/route.ts` | 美食 API 端点 |
| `src/app/api/guide/trip-plan/route.ts` | 行程规划 API 端点 |
| `src/agents/attraction.ts` | 景点 Agent: POI 搜索 → 评分 → LLM 排序 |
| `src/agents/food.ts` | 美食 Agent: POI 搜索 → 评分 → LLM 排序 |
| `src/agents/trip-plan.ts` | 行程规划 Agent: 收藏项 → 按天规划 |
| `src/lib/amap.ts` | 高德 POI 搜索 + 噪音过滤 + 多维评分 |
| `src/lib/llm.ts` | DeepSeek API 客户端 + `callDeepSeek` 封装 + mock 降级 |
| `src/lib/claude.ts` | Claude API 客户端 (旧 API 路由仍在使用) |
| `src/lib/types.ts` | 共享类型定义 (Attraction, FoodRecommendation, DayPlan 等) |

---

## 评分公式

```ts
// src/lib/amap.ts — scorePOI()
score = rating × 2.0                    // 高德用户评分 (权重最高)
      + min(photos.length / 3, 2)      // 照片数量 (越多越热门)
      + (hasDeepInfo ? 1.0 : 0)        // 高德深度信息 (有详情页加分)
      + (isScenicType ? 1.5 : 0)        // 风景名胜/公园/纪念馆类型
      + (isCoreDistrict ? 1.0 : 0)      // 核心城区加分
```

---

## 环境变量

| 变量 | 用途 | 必填 |
|------|------|------|
| `DEEPSEEK_API_KEY` | DeepSeek v4 Pro API | 是 (否则用 mock) |
| `AMAP_KEY` | 高德开放平台 Web服务 Key | 建议 (否则无 POI 数据) |
| `ANTHROPIC_API_KEY` | Claude API (旧 API 用) | 否 |

---

## 未来扩展方向

1. **城市编码修复** — 高德 API 城市过滤存在编码问题，需改用 `adcode` 替代中文城市名
2. **照片直出** — POI 照片 URL 透传到前端卡片
3. **行程天数自动适配** — 日期选择器联动行程规划的天数
4. **行程编辑持久化** — 用户修改后的行程存入 localStorage
