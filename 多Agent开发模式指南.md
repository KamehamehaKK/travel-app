# 多 Agent 协作开发模式指南

> 基于 Travel Planning Assistant 项目提炼，可在你的旅游开发项目中直接复用。
> 默认模型：**DeepSeek-v4-pro**（通过 OpenRouter 接入）

---

## 目录

1. [核心概念](#1-核心概念)
2. [架构全景图](#2-架构全景图)
3. [项目结构](#3-项目结构)
4. [环境配置](#4-环境配置)
5. [模型接入（DeepSeek-v4-pro）](#5-模型接入deepseek-v4-pro)
6. [Agent 定义模板](#6-agent-定义模板)
7. [Tool 工具注册模板](#7-tool-工具注册模板)
8. [编排流程（Orchestration）](#8-编排流程orchestration)
9. [完整代码清单](#9-完整代码清单)
10. [API Key 汇总](#10-api-key-汇总)

---

## 1. 核心概念

### 什么是 Multi-Agent？

**同一个 LLM，戴上不同的"帽子"，配备不同的"工具箱"，就变成了多个 Agent。**

```
         ┌────────────────────────────┐
         │   DeepSeek-v4-pro (LLM)    │  ← 唯一的大脑
         └────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
   ┌─────────┐    ┌──────────┐    ┌──────────┐
   │ Agent A │    │ Agent B  │    │ Agent C  │
   │ 角色: 搜索│    │ 角色: 业务│    │ 角色: 整合│
   │ 工具: 🔍 │    │ 工具: ✈️🌤️│    │ 工具: 无  │
   └─────────┘    └──────────┘    └──────────┘
```

每个 Agent = **角色(Role)** + **目标(Goal)** + **工具(Tools)** + **LLM**

| 要素 | 说明 | 示例 |
|------|------|------|
| `role` | Agent 的身份 | "Web Research Agent" |
| `goal` | Agent 要达成的目标 | "Research destinations and find images" |
| `attributes` | 性格/风格描述 | "diligent, thorough, visual-focused" |
| `llm` | 底层大模型 | DeepSeek-v4-pro |
| `tools` | 可用工具集合 | Serper搜索、Wikipedia、航班API |

### 协作模式：Sequential Pipeline（顺序流水线）

```
用户输入
  │
  ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ ① 研究Agent  │───▶│ ② 研究Agent  │───▶│ ③ 业务Agent  │───▶│ ④ 业务Agent  │───▶│ ⑤ 报告Agent  │
│  目的地搜索   │    │  活动搜索    │    │  天气查询    │    │  航班查询    │    │  整合输出    │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
      │                   │                  │                  │                  │
      ▼                   ▼                  ▼                  ▼                  ▼
   目的地报告          活动报告           天气报告           航班报告          最终旅行计划
```

- 前一步的**输出**是后一步的**输入**
- 最后一步合并所有中间结果，生成最终输出
- **不是** Agent 之间互相"对话"，而是被编排器按顺序调用

---

## 2. 架构全景图

```
┌─────────────────────────────────────────────────────────────────┐
│                        Streamlit UI                             │
│  用户输入：出发地 / 目的地 / 日期 / 兴趣                           │
└──────────────────────────┬──────────────────────────────────────┘
                           │ 点击"开始规划"
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                    编排器 (Orchestrator)                         │
│                                                                 │
│  ① research_destination(dest, interests)                        │
│     └─▶ WebResearchAgent ──▶ 目的地报告                          │
│                                                                 │
│  ② research_events(dest, dates, interests)                      │
│     └─▶ WebResearchAgent ──▶ 活动报告                            │
│                                                                 │
│  ③ research_weather(dest, dates)                                │
│     └─▶ TravelAgent ──▶ 天气报告                                 │
│                                                                 │
│  ④ search_flights(origin, dest, dates)                          │
│     └─▶ TravelAgent ──▶ 航班报告                                 │
│                                                                 │
│  ⑤ write_travel_report(报告①,②,③,④)                              │
│     └─▶ TravelReportAgent ──▶ 最终旅行计划                        │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Tool 调用机制

当 Agent 带有工具时，`Task.create()` 内部进入 **Tool Loop**：

```
1. LLM 收到任务指令 + 可用工具列表
2. LLM 决定：需要调用某个工具（返回 JSON 含 tool_name + params）
3. 框架执行工具函数，获取结果
4. 结果反馈给 LLM，LLM 决定：继续调工具 还是 输出最终结果
5. 最多循环 12 次，防止死循环
```

---

## 3. 项目结构

```
your-travel-project/
├── app.py                    # Streamlit 主入口
├── requirements.txt          # 依赖
├── .env                      # API Key 配置（不要提交到 git）
│
├── src/
│   └── agentic/
│       ├── agents/           # Agent 定义
│       │   ├── web_research_agent.py
│       │   ├── travel_agent.py
│       │   └── reporter_agent.py
│       │
│       ├── tools/            # 工具封装
│       │   ├── serper_search.py
│       │   ├── search_articles.py
│       │   ├── search_images.py
│       │   ├── search_flights.py
│       │   └── get_weather_data.py
│       │
│       ├── utils/
│       │   └── main_utils.py # 模型加载 & 环境校验
│       │
│       ├── logger/           # 日志（可选）
│       │   └── __init__.py
│       │
│       └── exception/        # 异常处理（可选）
│           └── __init__.py
```

---

## 4. 环境配置

### requirements.txt

```
taskflowai>=0.5.13
streamlit
python-dotenv
from_root
```

### .env 文件

```env
# === 核心：LLM 模型 ===
OPENROUTER_API_KEY=sk-or-v1-xxxxxxxxxxxxxxxx

# === 工具 API（可选，按需配置）===
SERPER_API_KEY=xxxxxxxxxxxxxxxx          # Google 搜索
WEATHER_API_KEY=xxxxxxxxxxxxxxxx         # 天气数据
AMADEUS_API_KEY=xxxxxxxxxxxxxxxx         # 航班搜索
AMADEUS_API_SECRET=xxxxxxxxxxxxxxxx      # 航班搜索
```

---

## 5. 模型接入（DeepSeek-v4-pro）

有两种方式接入 DeepSeek-v4-pro。推荐使用方式一（OpenRouter）。

### 方式一：OpenRouter（推荐，改动最小）

`taskflowai` 内置 `OpenrouterModels.custom_model()`，可以调用 OpenRouter 上的任意模型。

在 `src/agentic/utils/main_utils.py` 中：

```python
import os
from dotenv import load_dotenv
from taskflowai import OpenrouterModels, set_verbosity

load_dotenv()
set_verbosity(True)

def load_deepseek_model():
    """
    通过 OpenRouter 调用 DeepSeek-v4-pro
    需要环境变量: OPENROUTER_API_KEY
    """
    # OpenRouter 上的 DeepSeek 模型 ID
    # 可选: deepseek/deepseek-chat (V3), deepseek/deepseek-r1, deepseek/deepseek-reasoner
    return OpenrouterModels.custom_model("deepseek/deepseek-chat")
```

**申请**：https://openrouter.ai/ → 注册 → 获取 API Key → 设置到 `.env` 的 `OPENROUTER_API_KEY`

### 方式二：DeepSeek 原生 API（更便宜，需自定义 llm 函数）

如果不想经过 OpenRouter，可以直接调用 DeepSeek 原生 API。DeepSeek API 兼容 OpenAI 格式：

```python
import os
from openai import OpenAI

def deepseek_llm(system_prompt, user_prompt, image_data=None,
                 temperature=0.7, max_tokens=4000, require_json_output=False):
    """
    自定义 DeepSeek LLM 函数，签名为 taskflowai 要求的格式：
    (system_prompt, user_prompt, ...) -> Tuple[str, Optional[Exception]]
    """
    client = OpenAI(
        api_key=os.getenv("DEEPSEEK_API_KEY"),
        base_url="https://api.deepseek.com"
    )
    try:
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        response = client.chat.completions.create(
            model="deepseek-chat",  # 或 deepseek-reasoner
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        return response.choices[0].message.content, None
    except Exception as e:
        return "", e
```

然后在 Agent 初始化时直接传入这个函数：

```python
from src.agentic.utils.main_utils import deepseek_llm

agent = Agent(
    role="Travel Agent",
    goal="Assist travelers",
    attributes="friendly, detailed",
    llm=deepseek_llm,  # 直接传入自定义函数
    tools=[...]
)
```

**申请**：https://platform.deepseek.com/ → 注册 → 获取 API Key

### 两种方式对比

| | OpenRouter | DeepSeek 原生 |
|---|---|---|
| 复杂度 | 低，一行代码 | 中，需写 ~30 行自定义函数 |
| 价格 | 略贵（中间商差价） | 更便宜 |
| 模型选择 | 200+ 模型随意切换 | 仅 DeepSeek 系列 |
| 稳定性 | 有备用模型可切换 | 依赖 DeepSeek 服务 |

---

## 6. Agent 定义模板

### 通用模板

```python
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model

class XxxAgent:
    @classmethod
    def initialize_xxx_agent(cls):
        """
        初始化并返回 Xxx Agent。
        """
        agent = Agent(
            role="你的角色名称",           # 决定 system prompt 的身份
            goal="你的目标描述",           # 决定 system prompt 的目标
            attributes="你的风格描述",      # 附加到角色描述后
            llm=load_deepseek_model(),     # 统一使用 DeepSeek
            tools=[                        # 工具列表（可选）
                ToolA.some_function(),
                ToolB.some_function(),
            ]
        )
        return agent
```

### 示例 1：研究类 Agent（带搜索工具）

```python
# src/agentic/agents/web_research_agent.py
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model
from src.agentic.tools.serper_search import SerperSearch
from src.agentic.tools.search_articles import WikiArticles
from src.agentic.tools.search_images import WikiImages

class WebResearchAgent:
    @classmethod
    def initialize_web_research_agent(cls):
        return Agent(
            role="Web Research Agent",
            goal="Research destinations and find relevant images",
            attributes="diligent, thorough, comprehensive, visual-focused",
            llm=load_deepseek_model(),
            tools=[
                SerperSearch.search_web(),      # Google 搜索
                WikiArticles.fetch_articles(),   # Wikipedia 文章
                WikiImages.search_images(),      # Wikipedia 图片
            ]
        )
```

### 示例 2：业务类 Agent（带业务工具）

```python
# src/agentic/agents/travel_agent.py
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model
from src.agentic.tools.search_flights import SearchFlights
from src.agentic.tools.get_weather_data import GetWeatherData

class TravelAgent:
    @classmethod
    def initialize_travel_agent(cls):
        return Agent(
            role="Travel Agent",
            goal="Assist travelers with their queries",
            attributes="friendly, hardworking, and detailed in reporting back to users",
            llm=load_deepseek_model(),
            tools=[
                SearchFlights.search_flights_tool(),   # 航班搜索
                GetWeatherData.fetch_weather_data(),   # 天气查询
            ]
        )
```

### 示例 3：报告类 Agent（无工具，纯整合）

```python
# src/agentic/agents/reporter_agent.py
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model

class TravelReportAgent:
    @classmethod
    def initialize_travel_report_agent(cls):
        return Agent(
            role="Travel Report Agent",
            goal="Write comprehensive travel reports with visual elements",
            attributes="friendly, hardworking, visual-oriented, and detailed in reporting",
            llm=load_deepseek_model(),
            # 没有 tools — 这个 Agent 只负责整合文字
        )
```

> **关键设计原则**：报告类 Agent 不带工具。它接收前面所有 Agent 的输出作为 context，只做文字整合和格式化，不需要调用外部 API。

---

## 7. Tool 工具注册模板

每个工具都是一个包装类，内部调用 `taskflowai` 的内置函数。工具的 `__doc__` 会被 LLM 读取，帮助它决定何时调用。

### 工具模板

```python
from taskflowai import XxxTools

class MyTool:
    @staticmethod
    def my_tool_function():
        """
        返回一个 callable，LLM 会读取它的 __doc__ 来决定何时调用。
        """
        return XxxTools.some_builtin_function
```

### 工具 1：Google 搜索（Serper）

```python
# src/agentic/tools/serper_search.py
from taskflowai import WebTools

class SerperSearch:
    @staticmethod
    def search_web():
        """
        Google 搜索引擎，返回网页搜索结果（标题+URL+摘要）。
        需要环境变量: SERPER_API_KEY
        参数: query(搜索词), num_results(结果数, 3-10)
        """
        return WebTools.serper_search
```

### 工具 2：Wikipedia 文章搜索

```python
# src/agentic/tools/search_articles.py
from taskflowai import WikipediaTools

class WikiArticles:
    @staticmethod
    def fetch_articles():
        """
        Wikipedia 文章搜索，返回相关词条的标题、链接和摘要。
        无需 API Key（公开 API）。
        参数: query(搜索词), num_results(结果数)
        """
        return WikipediaTools.search_articles
```

### 工具 3：Wikipedia 图片搜索

```python
# src/agentic/tools/search_images.py
from taskflowai import WikipediaTools

class WikiImages:
    @staticmethod
    def search_images():
        """
        Wikimedia Commons 图片搜索，返回图片 URL。
        无需 API Key。
        参数: query(搜索词), limit(数量, 默认20), thumb_size(缩略图尺寸)
        """
        return WikipediaTools.search_images
```

### 工具 4：航班搜索（Amadeus）

```python
# src/agentic/tools/search_flights.py
from taskflowai import AmadeusTools

class SearchFlights:
    @staticmethod
    def search_flights_tool():
        """
        Amadeus 航班搜索，返回真实航班信息。
        需要环境变量: AMADEUS_API_KEY, AMADEUS_API_SECRET
        参数: origin(出发机场IATA码), destination(到达机场IATA码),
              departure_date(YYYY-MM-DD), adults(人数), max_results(最大结果数)
        """
        return AmadeusTools.search_flights
```

### 工具 5：天气查询

```python
# src/agentic/tools/get_weather_data.py
from taskflowai import WebTools

class GetWeatherData:
    @staticmethod
    def fetch_weather_data():
        """
        WeatherAPI.com 天气查询，返回当前天气和预报。
        需要环境变量: WEATHER_API_KEY
        参数: location(城市名), forecast_days(预报天数, 1-10)
        """
        return WebTools.get_weather_data
```

---

## 8. 编排流程（Orchestration）

编排器是主应用的核心——负责按顺序调用 Agent，传递数据，生成最终结果。

### Task.create() 用法

```python
from taskflowai import Task

# Task.create() 是同步阻塞的 — 立即执行并返回字符串结果
result = Task.create(
    agent=my_agent,          # 使用哪个 Agent
    context="背景信息...",    # 用户上下文（会成为 user prompt 的一部分）
    instruction="具体指令..." # 告诉 Agent 要做什么
)
# result 是 LLM 返回的最终字符串
```

### 标准编排流程

```python
# app.py 中的编排逻辑

def main():
    # ① 初始化所有 Agent（一次初始化，全局复用）
    web_agent = WebResearchAgent.initialize_web_research_agent()
    travel_agent = TravelAgent.initialize_travel_agent()
    reporter_agent = TravelReportAgent.initialize_travel_report_agent()

    # ② 用户点击"开始"后，顺序执行
    if user_clicked_plan:
        reports = {}

        # 步骤 1-2: 研究类任务（Web Research Agent）
        reports["destination"] = Task.create(
            agent=web_agent,
            context=f"目的地: {destination}\n兴趣: {interests}",
            instruction="搜索目的地信息、景点和图片..."
        )

        reports["events"] = Task.create(
            agent=web_agent,
            context=f"目的地: {destination}\n日期: {dates}",
            instruction="搜索当地活动和事件..."
        )

        # 步骤 3-4: 业务类任务（Travel Agent）
        reports["weather"] = Task.create(
            agent=travel_agent,
            context=f"目的地: {destination}\n日期: {dates}",
            instruction="查询天气预报..."
        )

        reports["flights"] = Task.create(
            agent=travel_agent,
            context=f"从 {origin} 到 {destination}，日期: {dates}",
            instruction="搜索航班..."
        )

        # 步骤 5: 整合报告（Report Agent，无工具）
        final_report = Task.create(
            agent=reporter_agent,
            context=f"""
            目的地报告: {reports['destination']}
            活动报告: {reports['events']}
            天气报告: {reports['weather']}
            航班报告: {reports['flights']}
            """,
            instruction="整合以上所有信息，生成一份完整的旅行计划报告。保持图片，组织清晰。"
        )
```

### 设计你自己的编排流程

你可以根据业务需求自由设计 Agent 和流程：

```
# 酒店推荐项目示例
用户输入 → ① 搜索Agent(搜索酒店) → ② 评价Agent(分析评价) → ③ 推荐Agent(生成推荐)

# 行程规划项目示例
用户输入 → ① 景点Agent(搜景点) → ② 路线Agent(规划路线) → ③ 日程Agent(排日程表)
```

---

## 9. 完整代码清单

以下是从零搭建的最小化项目，可直接复制使用。

### 项目树

```
my-travel-app/
├── .env
├── requirements.txt
├── app.py
└── src/
    └── agentic/
        ├── agents/
        │   ├── __init__.py
        │   ├── research_agent.py
        │   ├── business_agent.py
        │   └── report_agent.py
        ├── tools/
        │   ├── __init__.py
        │   ├── search_tool.py
        │   ├── weather_tool.py
        │   └── flight_tool.py
        └── utils/
            ├── __init__.py
            └── main_utils.py
```

### .env

```env
OPENROUTER_API_KEY=sk-or-v1-你的key
SERPER_API_KEY=你的key
WEATHER_API_KEY=你的key
AMADEUS_API_KEY=你的key
AMADEUS_API_SECRET=你的key
```

### requirements.txt

```
taskflowai>=0.5.13
streamlit
python-dotenv
from_root
```

### src/agentic/utils/main_utils.py

```python
import os
from dotenv import load_dotenv
from taskflowai import OpenrouterModels, set_verbosity

load_dotenv()
set_verbosity(True)

def load_deepseek_model():
    """通过 OpenRouter 调用 DeepSeek-v4-pro"""
    # 确保设置了 OPENROUTER_API_KEY
    if not os.getenv("OPENROUTER_API_KEY"):
        raise ValueError("请在 .env 中设置 OPENROUTER_API_KEY")
    return OpenrouterModels.custom_model("deepseek/deepseek-chat")
```

### src/agentic/tools/search_tool.py

```python
from taskflowai import WebTools

class SearchTool:
    @staticmethod
    def web_search():
        return WebTools.serper_search
```

### src/agentic/tools/weather_tool.py

```python
from taskflowai import WebTools

class WeatherTool:
    @staticmethod
    def get_weather():
        return WebTools.get_weather_data
```

### src/agentic/tools/flight_tool.py

```python
from taskflowai import AmadeusTools

class FlightTool:
    @staticmethod
    def search():
        return AmadeusTools.search_flights
```

### src/agentic/agents/research_agent.py

```python
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model
from src.agentic.tools.search_tool import SearchTool

class ResearchAgent:
    @classmethod
    def create(cls):
        return Agent(
            role="Research Agent",
            goal="Search and gather information",
            attributes="thorough, detail-oriented",
            llm=load_deepseek_model(),
            tools=[SearchTool.web_search()]
        )
```

### src/agentic/agents/business_agent.py

```python
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model
from src.agentic.tools.weather_tool import WeatherTool
from src.agentic.tools.flight_tool import FlightTool

class BusinessAgent:
    @classmethod
    def create(cls):
        return Agent(
            role="Business Agent",
            goal="Handle weather and flight queries",
            attributes="friendly, efficient",
            llm=load_deepseek_model(),
            tools=[WeatherTool.get_weather(), FlightTool.search()]
        )
```

### src/agentic/agents/report_agent.py

```python
from taskflowai import Agent
from src.agentic.utils.main_utils import load_deepseek_model

class ReportAgent:
    @classmethod
    def create(cls):
        return Agent(
            role="Report Agent",
            goal="Synthesize information into comprehensive reports",
            attributes="articulate, organized, thorough",
            llm=load_deepseek_model()
            # 没有 tools — 纯整合 Agent
        )
```

### app.py（主入口 + 编排器）

```python
import streamlit as st
from taskflowai import Task
from src.agentic.agents.research_agent import ResearchAgent
from src.agentic.agents.business_agent import BusinessAgent
from src.agentic.agents.report_agent import ReportAgent

st.set_page_config(page_title="旅行规划助手", layout="wide")

# 初始化 Agent（全局单例）
research_agent = ResearchAgent.create()
business_agent = BusinessAgent.create()
report_agent = ReportAgent.create()

def main():
    st.title("✈️ 旅行规划助手")

    col1, col2 = st.columns(2)
    with col1:
        origin = st.text_input("出发城市", placeholder="北京")
        destination = st.text_input("目的地", placeholder="东京")
    with col2:
        dates = st.text_input("旅行日期", placeholder="2024-12-20 至 2024-12-25")
        interests = st.text_input("兴趣偏好", placeholder="美食、博物馆、自然风光")

    if st.button("🚀 开始规划", type="primary", use_container_width=True):
        if origin and destination and dates:
            reports = {}

            # ① 搜索目的地
            with st.spinner("正在搜索目的地信息..."):
                reports["dest"] = Task.create(
                    agent=research_agent,
                    context=f"目的地: {destination}\n兴趣: {interests}",
                    instruction="搜索目的地景点、美食、文化信息，包含图片"
                )

            # ② 查天气
            with st.spinner("正在查询天气..."):
                reports["weather"] = Task.create(
                    agent=business_agent,
                    context=f"目的地: {destination}\n日期: {dates}",
                    instruction="查询天气预报并给出穿衣建议"
                )

            # ③ 搜航班
            with st.spinner("正在搜索航班..."):
                reports["flights"] = Task.create(
                    agent=business_agent,
                    context=f"从 {origin} 到 {destination}\n日期: {dates}",
                    instruction="搜索3条最佳航班"
                )

            # ④ 整合报告
            with st.spinner("正在生成最终计划..."):
                final = Task.create(
                    agent=report_agent,
                    context=f"""
                    目的地报告: {reports['dest']}
                    天气报告: {reports['weather']}
                    航班报告: {reports['flights']}
                    """,
                    instruction="整合所有信息，生成一份完整的旅行计划"
                )
                st.markdown(final)

            st.download_button("📥 下载计划", final, file_name="旅行计划.md")

if __name__ == "__main__":
    main()
```

### 启动命令

```bash
pip install -r requirements.txt
streamlit run app.py
```

---

## 10. API Key 汇总

| API | 用途 | 申请地址 | 费用 |
|-----|------|----------|------|
| **OpenRouter** | 调用 DeepSeek / 各种 LLM | https://openrouter.ai/ | 按量付费 |
| **DeepSeek 官方** | 直接调用 DeepSeek（可选替代） | https://platform.deepseek.com/ | 按量付费，更便宜 |
| **Serper** | Google 搜索 | https://serper.dev/ | 新用户送 2,500 次免费 |
| **OpenWeatherMap** | 天气数据 | https://openweathermap.org/api | 免费 60次/分钟 |
| **WeatherAPI** | 天气数据（备选） | https://www.weatherapi.com/ | 免费 100万次/月 |
| **Amadeus** | 航班搜索 | https://developers.amadeus.com/ | 免费测试层 |

---

> 文档完毕。将此文档带到你的新旅游项目中，按照第 9 节的最小化代码清单搭建，即可快速复现多 Agent 协作模式。
