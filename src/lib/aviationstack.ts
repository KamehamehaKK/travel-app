const BASE_URL = "https://api.aviationstack.com/v1";

const CITY_IATA: Record<string, string> = {
  "北京": "PEK", "上海": "SHA", "广州": "CAN", "深圳": "SZX",
  "成都": "CTU", "重庆": "CKG", "杭州": "HGH", "南京": "NKG",
  "武汉": "WUH", "西安": "XIY", "郑州": "CGO", "长沙": "CSX",
  "青岛": "TAO", "大连": "DLC", "厦门": "XMN", "昆明": "KMG",
  "天津": "TSN", "沈阳": "SHE", "哈尔滨": "HRB", "长春": "CGQ",
  "济南": "TNA", "合肥": "HFE", "福州": "FOC", "南昌": "KHN",
  "贵阳": "KWE", "南宁": "NNG", "海口": "HAK", "三亚": "SYX",
  "兰州": "LHW", "西宁": "XNN", "银川": "INC", "乌鲁木齐": "URC",
  "拉萨": "LXA", "呼和浩特": "HET", "太原": "TYN", "石家庄": "SJW",
  "桂林": "KWL", "珠海": "ZUH", "宁波": "NGB", "温州": "WNZ",
  "无锡": "WUX", "烟台": "YNT", "丽江": "LJG", "张家界": "DYG",
  "香港": "HKG", "澳门": "MFM", "台北": "TPE",
};

function getIATA(cityName: string): string | null {
  if (CITY_IATA[cityName]) return CITY_IATA[cityName];
  const cleaned = cityName.replace(/[市省]$/, "");
  for (const [k, v] of Object.entries(CITY_IATA)) {
    if (k.includes(cleaned) || cleaned.includes(k)) return v;
  }
  return null;
}

export interface FlightOption {
  id: string;
  transport: "飞机";
  icon: "✈️";
  departTime: string;   // 北京时间 HH:MM
  arriveTime: string;   // 北京时间 HH:MM
  duration: string;
  price: string;
  flightNumber: string;
  airline: string;
  departAirport: string;
  arriveAirport: string;
  departTerminal: string;
  arriveTerminal: string;
  source: "api";
}

// AviationStack 返回 UTC 时间 → 转北京时间 (UTC+8)
function toBeijing(iso: string): Date {
  const utcMs = new Date(iso).getTime();
  return new Date(utcMs + 8 * 3600000);
}

function fmtTime(iso: string): string {
  const bj = toBeijing(iso);
  return `${String(bj.getUTCHours()).padStart(2, "0")}:${String(bj.getUTCMinutes()).padStart(2, "0")}`;
}

function calcDuration(depart: string, arrive: string): string {
  const d = new Date(depart), a = new Date(arrive);
  const diff = Math.abs(a.getTime() - d.getTime());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h${m}min`;
}

// 判断航班是否已过期（今天已经飞走了）
function isExpired(scheduledUtc: string): boolean {
  const now = new Date();
  const flightTime = new Date(scheduledUtc);
  return flightTime < now;
}

export async function searchFlights(
  from: string,
  to: string,
  date?: string
): Promise<FlightOption[]> {
  const fromCode = getIATA(from);
  const toCode = getIATA(to);
  if (!fromCode || !toCode) return [];

  const apiKey = process.env.AVIATIONSTACK_API_KEY;
  if (!apiKey) return [];

  try {
    // 尝试带 flight_date 参数（某些免费层支持）
    const params = new URLSearchParams({
      access_key: apiKey,
      dep_iata: fromCode,
      arr_iata: toCode,
      limit: "15",
    });
    if (date) params.set("flight_date", date);

    let url = `${BASE_URL}/flights?${params}`;
    let res = await fetch(url);

    // 如果带日期参数失败，回退不带日期
    if (!res.ok && date) {
      console.warn("AviationStack with date failed, retrying without date");
      params.delete("flight_date");
      url = `${BASE_URL}/flights?${params}`;
      res = await fetch(url);
    }

    if (!res.ok) {
      console.error(`AviationStack ${res.status}`);
      return [];
    }

    const json = await res.json();
    if (!json.data?.length) return [];

    const today = new Date().toISOString().slice(0, 10);
    const isToday = date === today;

    return json.data
      .filter((f: { departure: { scheduled: string } }) => {
        // 今天查询时过滤已过期航班
        if (isToday) return !isExpired(f.departure.scheduled);
        return true;
      })
      .slice(0, 10)
      .map((f: Record<string, unknown>, i: number) => {
        const dep = f.departure as Record<string, unknown>;
        const arr = f.arrival as Record<string, unknown>;
        const al = f.airline as Record<string, unknown>;
        const fl = f.flight as Record<string, unknown>;

        return {
          id: `av-${i}`,
          transport: "飞机" as const,
          icon: "✈️" as const,
          flightNumber: (fl.iata as string) || (fl.number as string) || (al.iata as string) || "N/A",
          airline: (al.name as string) || "未知航司",
          departTime: fmtTime(dep.scheduled as string),
          arriveTime: fmtTime(arr.scheduled as string),
          duration: calcDuration(dep.scheduled as string, arr.scheduled as string),
          price: "查看详情",
          departAirport: (dep.airport as string) || (dep.iata as string),
          arriveAirport: (arr.airport as string) || (arr.iata as string),
          departTerminal: (dep.terminal as string) || "",
          arriveTerminal: (arr.terminal as string) || "",
          source: "api" as const,
        };
      });
  } catch (err) {
    console.error("AviationStack error:", err);
    return [];
  }
}
