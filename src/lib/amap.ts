const AMAP_API = "https://restapi.amap.com/v3/place/text";

export interface AmapPOI {
  name: string;
  address: string;
  location: string;
  typecode: string;
  pname: string;
  cityname: string;
  adname: string;
  rating: number;
  cost: string;
  photos: { url: string; title: string }[];
  hasDeepInfo: boolean;
  rawType: string;
}

interface AmapRawPOI {
  name: string;
  address: string;
  location: string;
  typecode: string;
  pname: string;
  cityname: string;
  adname: string;
  type: string;
  biz_ext?: { rating?: string; cost?: string };
  photos?: { url: string; title: string }[];
  deep_info?: unknown;
}

function getApiKey(): string | null {
  return process.env.AMAP_KEY || null;
}

async function fetchPOIs(
  keywords: string,
  city: string,
  types: string,
  offset = 20
): Promise<AmapPOI[]> {
  const key = getApiKey();
  if (!key) {
    console.warn("AMAP_KEY not set — using empty POI list");
    return [];
  }

  const params = new URLSearchParams({
    keywords,
    city,
    types,
    citylimit: "true",
    offset: String(offset),
    extensions: "all",
    key,
  });

  try {
    const res = await fetch(`${AMAP_API}?${params}`);
    const data = await res.json();
    if (data.status !== "1" || !data.pois) return [];

    return data.pois.map((p: AmapRawPOI) => ({
      name: p.name,
      address: p.address || "",
      location: p.location || "",
      typecode: p.typecode || "",
      pname: p.pname || "",
      cityname: p.cityname || "",
      adname: p.adname || "",
      rating: parseFloat(p.biz_ext?.rating || "0") || 0,
      cost: p.biz_ext?.cost || "0",
      photos: (p.photos || []).map((ph) => ({
        url: ph.url.replace(/^http:\/\//i, "https://"),
        title: ph.title,
      })),
      hasDeepInfo: !!p.deep_info,
      rawType: p.type || "",
    }));
  } catch {
    return [];
  }
}

// === Scoring ===

export interface ScoredPOI extends AmapPOI {
  score: number;
}

function isCoreDistrict(adname: string): boolean {
  const core = ["黄浦区", "静安区", "徐汇区", "长宁区", "浦东新区", "虹口区",
    "东城区", "西城区", "朝阳区", "海淀区",
    "越秀区", "天河区", "海珠区",
    "南山区", "福田区", "罗湖区",
    "上城区", "拱墅区", "西湖区",
    "渝中区", "江北区",
    "武侯区", "锦江区", "青羊区",
    "鼓楼区", "玄武区", "秦淮区"];
  return core.some((d) => adname.includes(d));
}

function isScenicType(typecode: string): boolean {
  return ["11", "12", "13", "14"].some((t) => typecode.startsWith(t));
}

function scorePOI(poi: AmapPOI): ScoredPOI {
  let score = 0;
  score += (poi.rating > 0 ? poi.rating : 3.5) * 2.0;
  score += Math.min(poi.photos.length / 3, 2);
  score += poi.hasDeepInfo ? 1.0 : 0;
  score += isScenicType(poi.typecode) ? 1.5 : 0;
  score += isCoreDistrict(poi.adname) ? 1.0 : 0;
  score += poi.cost && parseFloat(poi.cost) > 0 ? 0.5 : 0;
  return { ...poi, score };
}

function filterNoise(pois: AmapPOI[]): AmapPOI[] {
  const noise = ["小区", "办公楼", "公寓", "酒店", "宾馆", "停车场", "收费站",
    "加油站", "公厕", "卫生间", "服务区", "售楼", "驾校", "维修", "快递",
    "银行", "ATM", "药房", "诊所", "医院"];
  return pois.filter((p) => !noise.some((n) => p.name.includes(n) || p.address.includes(n)));
}

// === Public API ===

export async function searchAttractions(
  city: string,
  extraKeyword?: string
): Promise<ScoredPOI[]> {
  const keywords = extraKeyword || "景点";
  let pois = await fetchPOIs(keywords, city, "110000|110100|140000", 20);

  // Fallback: broader search
  if (pois.length < 5) {
    const extra = await fetchPOIs("景点", city, "110000|110100|120000|140000|080000", 20);
    const existing = new Set(pois.map((p) => p.name));
    for (const p of extra) {
      if (!existing.has(p.name)) { pois.push(p); existing.add(p.name); }
    }
  }

  pois = filterNoise(pois);
  const scored = pois.map(scorePOI).sort((a, b) => b.score - a.score);
  return scored.slice(0, 15);
}

export async function searchFood(
  city: string,
  extraKeyword?: string
): Promise<ScoredPOI[]> {
  const keywords = extraKeyword || "美食";
  let pois = await fetchPOIs(keywords, city, "050000", 20);

  if (pois.length < 5) {
    const extra = await fetchPOIs("餐厅", city, "050100|050200|050300|050400", 20);
    const existing = new Set(pois.map((p) => p.name));
    for (const p of extra) {
      if (!existing.has(p.name)) { pois.push(p); existing.add(p.name); }
    }
  }

  pois = filterNoise(pois);
  const scored = pois.map(scorePOI).sort((a, b) => b.score - a.score);
  return scored.slice(0, 15);
}
