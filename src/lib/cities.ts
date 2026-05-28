export interface City {
  name: string;
  pinyin: string;
  province: string;
}

// 国内主要城市按拼音首字母分组
export const citiesByLetter: Record<string, City[]> = {
  A: [
    { name: "阿坝", pinyin: "aba", province: "四川" },
    { name: "阿克苏", pinyin: "akesu", province: "新疆" },
    { name: "阿拉善", pinyin: "alashan", province: "内蒙古" },
    { name: "阿勒泰", pinyin: "aletai", province: "新疆" },
    { name: "阿里", pinyin: "ali", province: "西藏" },
    { name: "安康", pinyin: "ankang", province: "陕西" },
    { name: "安庆", pinyin: "anqing", province: "安徽" },
    { name: "鞍山", pinyin: "anshan", province: "辽宁" },
    { name: "安顺", pinyin: "anshun", province: "贵州" },
    { name: "安阳", pinyin: "anyang", province: "河南" },
    { name: "澳门", pinyin: "aomen", province: "特别行政区" },
  ],
  B: [
    { name: "白城", pinyin: "baicheng", province: "吉林" },
    { name: "百色", pinyin: "baise", province: "广西" },
    { name: "白山", pinyin: "baishan", province: "吉林" },
    { name: "白银", pinyin: "baiyin", province: "甘肃" },
    { name: "蚌埠", pinyin: "bengbu", province: "安徽" },
    { name: "保定", pinyin: "baoding", province: "河北" },
    { name: "宝鸡", pinyin: "baoji", province: "陕西" },
    { name: "保山", pinyin: "baoshan", province: "云南" },
    { name: "包头", pinyin: "baotou", province: "内蒙古" },
    { name: "巴彦淖尔", pinyin: "bayannaoer", province: "内蒙古" },
    { name: "巴中", pinyin: "bazhong", province: "四川" },
    { name: "北海", pinyin: "beihai", province: "广西" },
    { name: "北京", pinyin: "beijing", province: "直辖市" },
    { name: "本溪", pinyin: "benxi", province: "辽宁" },
    { name: "滨州", pinyin: "binzhou", province: "山东" },
    { name: "博尔塔拉", pinyin: "boertala", province: "新疆" },
    { name: "亳州", pinyin: "bozhou", province: "安徽" },
  ],
  C: [
    { name: "沧州", pinyin: "cangzhou", province: "河北" },
    { name: "长春", pinyin: "changchun", province: "吉林" },
    { name: "长沙", pinyin: "changsha", province: "湖南" },
    { name: "长治", pinyin: "changzhi", province: "山西" },
    { name: "常州", pinyin: "changzhou", province: "江苏" },
    { name: "常德", pinyin: "changde", province: "湖南" },
    { name: "潮州", pinyin: "chaozhou", province: "广东" },
    { name: "成都", pinyin: "chengdu", province: "四川" },
    { name: "承德", pinyin: "chengde", province: "河北" },
    { name: "郴州", pinyin: "chenzhou", province: "湖南" },
    { name: "赤峰", pinyin: "chifeng", province: "内蒙古" },
    { name: "重庆", pinyin: "chongqing", province: "直辖市" },
    { name: "滁州", pinyin: "chuzhou", province: "安徽" },
  ],
  D: [
    { name: "大理", pinyin: "dali", province: "云南" },
    { name: "大连", pinyin: "dalian", province: "辽宁" },
    { name: "大庆", pinyin: "daqing", province: "黑龙江" },
    { name: "大同", pinyin: "datong", province: "山西" },
    { name: "丹东", pinyin: "dandong", province: "辽宁" },
    { name: "德阳", pinyin: "deyang", province: "四川" },
    { name: "德州", pinyin: "dezhou", province: "山东" },
    { name: "东莞", pinyin: "dongguan", province: "广东" },
    { name: "东营", pinyin: "dongying", province: "山东" },
    { name: "都匀", pinyin: "duyun", province: "贵州" },
  ],
  E: [
    { name: "鄂尔多斯", pinyin: "eerduosi", province: "内蒙古" },
    { name: "恩施", pinyin: "enshi", province: "湖北" },
  ],
  F: [
    { name: "佛山", pinyin: "foshan", province: "广东" },
    { name: "福州", pinyin: "fuzhou", province: "福建" },
    { name: "抚顺", pinyin: "fushun", province: "辽宁" },
    { name: "阜阳", pinyin: "fuyang", province: "安徽" },
    { name: "抚州", pinyin: "fuzhou2", province: "江西" },
  ],
  G: [
    { name: "甘孜", pinyin: "ganzi", province: "四川" },
    { name: "赣州", pinyin: "ganzhou", province: "江西" },
    { name: "广州", pinyin: "guangzhou", province: "广东" },
    { name: "桂林", pinyin: "guilin", province: "广西" },
    { name: "贵阳", pinyin: "guiyang", province: "贵州" },
    { name: "广元", pinyin: "guangyuan", province: "四川" },
    { name: "广安", pinyin: "guangan", province: "四川" },
  ],
  H: [
    { name: "哈尔滨", pinyin: "haerbin", province: "黑龙江" },
    { name: "海口", pinyin: "haikou", province: "海南" },
    { name: "杭州", pinyin: "hangzhou", province: "浙江" },
    { name: "合肥", pinyin: "hefei", province: "安徽" },
    { name: "呼和浩特", pinyin: "huhehaote", province: "内蒙古" },
    { name: "惠州", pinyin: "huizhou", province: "广东" },
    { name: "湖州", pinyin: "huzhou", province: "浙江" },
    { name: "淮安", pinyin: "huaian", province: "江苏" },
    { name: "黄山", pinyin: "huangshan", province: "安徽" },
    { name: "邯郸", pinyin: "handan", province: "河北" },
    { name: "衡阳", pinyin: "hengyang", province: "湖南" },
    { name: "河源", pinyin: "heyuan", province: "广东" },
  ],
  J: [
    { name: "济南", pinyin: "jinan", province: "山东" },
    { name: "吉林", pinyin: "jilin", province: "吉林" },
    { name: "嘉兴", pinyin: "jiaxing", province: "浙江" },
    { name: "江门", pinyin: "jiangmen", province: "广东" },
    { name: "焦作", pinyin: "jiaozuo", province: "河南" },
    { name: "揭阳", pinyin: "jieyang", province: "广东" },
    { name: "金昌", pinyin: "jinchang", province: "甘肃" },
    { name: "金华", pinyin: "jinhua", province: "浙江" },
    { name: "济宁", pinyin: "jining", province: "山东" },
    { name: "晋中", pinyin: "jinzhong", province: "山西" },
    { name: "锦州", pinyin: "jinzhou", province: "辽宁" },
    { name: "九江", pinyin: "jiujiang", province: "江西" },
    { name: "酒泉", pinyin: "jiuquan", province: "甘肃" },
  ],
  K: [
    { name: "开封", pinyin: "kaifeng", province: "河南" },
    { name: "昆明", pinyin: "kunming", province: "云南" },
    { name: "喀什", pinyin: "kashi", province: "新疆" },
  ],
  L: [
    { name: "拉萨", pinyin: "lasa", province: "西藏" },
    { name: "兰州", pinyin: "lanzhou", province: "甘肃" },
    { name: "丽江", pinyin: "lijiang", province: "云南" },
    { name: "连云港", pinyin: "lianyungang", province: "江苏" },
    { name: "聊城", pinyin: "liaocheng", province: "山东" },
    { name: "临汾", pinyin: "linfen", province: "山西" },
    { name: "临沂", pinyin: "linyi", province: "山东" },
    { name: "柳州", pinyin: "liuzhou", province: "广西" },
    { name: "洛阳", pinyin: "luoyang", province: "河南" },
    { name: "泸州", pinyin: "luzhou", province: "四川" },
    { name: "六盘水", pinyin: "liupanshui", province: "贵州" },
    { name: "龙岩", pinyin: "longyan", province: "福建" },
  ],
  M: [
    { name: "马鞍山", pinyin: "maanshan", province: "安徽" },
    { name: "茂名", pinyin: "maoming", province: "广东" },
    { name: "眉山", pinyin: "meishan", province: "四川" },
    { name: "梅州", pinyin: "meizhou", province: "广东" },
    { name: "绵阳", pinyin: "mianyang", province: "四川" },
    { name: "牡丹江", pinyin: "mudanjiang", province: "黑龙江" },
  ],
  N: [
    { name: "南昌", pinyin: "nanchang", province: "江西" },
    { name: "南充", pinyin: "nanchong", province: "四川" },
    { name: "南京", pinyin: "nanjing", province: "江苏" },
    { name: "南宁", pinyin: "nanning", province: "广西" },
    { name: "南通", pinyin: "nantong", province: "江苏" },
    { name: "南阳", pinyin: "nanyang", province: "河南" },
    { name: "宁波", pinyin: "ningbo", province: "浙江" },
    { name: "宁德", pinyin: "ningde", province: "福建" },
  ],
  P: [
    { name: "盘锦", pinyin: "panjin", province: "辽宁" },
    { name: "攀枝花", pinyin: "panzhihua", province: "四川" },
    { name: "平顶山", pinyin: "pingdingshan", province: "河南" },
    { name: "莆田", pinyin: "putian", province: "福建" },
  ],
  Q: [
    { name: "齐齐哈尔", pinyin: "qiqihaer", province: "黑龙江" },
    { name: "青岛", pinyin: "qingdao", province: "山东" },
    { name: "秦皇岛", pinyin: "qinhuangdao", province: "河北" },
    { name: "清远", pinyin: "qingyuan", province: "广东" },
    { name: "曲靖", pinyin: "qujing", province: "云南" },
    { name: "泉州", pinyin: "quanzhou", province: "福建" },
  ],
  R: [
    { name: "日喀则", pinyin: "rikaze", province: "西藏" },
    { name: "日照", pinyin: "rizhao", province: "山东" },
  ],
  S: [
    { name: "三亚", pinyin: "sanya", province: "海南" },
    { name: "上海", pinyin: "shanghai", province: "直辖市" },
    { name: "深圳", pinyin: "shenzhen", province: "广东" },
    { name: "沈阳", pinyin: "shenyang", province: "辽宁" },
    { name: "石家庄", pinyin: "shijiazhuang", province: "河北" },
    { name: "苏州", pinyin: "suzhou", province: "江苏" },
    { name: "十堰", pinyin: "shiyan", province: "湖北" },
    { name: "汕头", pinyin: "shantou", province: "广东" },
    { name: "汕尾", pinyin: "shanwei", province: "广东" },
    { name: "绍兴", pinyin: "shaoxing", province: "浙江" },
    { name: "宿迁", pinyin: "suqian", province: "江苏" },
  ],
  T: [
    { name: "台北", pinyin: "taibei", province: "台湾" },
    { name: "太原", pinyin: "taiyuan", province: "山西" },
    { name: "泰安", pinyin: "taian", province: "山东" },
    { name: "唐山", pinyin: "tangshan", province: "河北" },
    { name: "天津", pinyin: "tianjin", province: "直辖市" },
    { name: "天水", pinyin: "tianshui", province: "甘肃" },
    { name: "通辽", pinyin: "tongliao", province: "内蒙古" },
    { name: "铜陵", pinyin: "tongling", province: "安徽" },
  ],
  W: [
    { name: "威海", pinyin: "weihai", province: "山东" },
    { name: "潍坊", pinyin: "weifang", province: "山东" },
    { name: "温州", pinyin: "wenzhou", province: "浙江" },
    { name: "乌鲁木齐", pinyin: "wulumuqi", province: "新疆" },
    { name: "无锡", pinyin: "wuxi", province: "江苏" },
    { name: "武汉", pinyin: "wuhan", province: "湖北" },
    { name: "芜湖", pinyin: "wuhu", province: "安徽" },
    { name: "梧州", pinyin: "wuzhou", province: "广西" },
  ],
  X: [
    { name: "西安", pinyin: "xian", province: "陕西" },
    { name: "西宁", pinyin: "xining", province: "青海" },
    { name: "厦门", pinyin: "xiamen", province: "福建" },
    { name: "香港", pinyin: "xianggang", province: "特别行政区" },
    { name: "襄阳", pinyin: "xiangyang", province: "湖北" },
    { name: "咸阳", pinyin: "xianyang", province: "陕西" },
    { name: "新乡", pinyin: "xinxiang", province: "河南" },
    { name: "徐州", pinyin: "xuzhou", province: "江苏" },
    { name: "许昌", pinyin: "xuchang", province: "河南" },
  ],
  Y: [
    { name: "延安", pinyin: "yanan", province: "陕西" },
    { name: "盐城", pinyin: "yancheng", province: "江苏" },
    { name: "扬州", pinyin: "yangzhou", province: "江苏" },
    { name: "烟台", pinyin: "yantai", province: "山东" },
    { name: "宜宾", pinyin: "yibin", province: "四川" },
    { name: "宜昌", pinyin: "yichang", province: "湖北" },
    { name: "银川", pinyin: "yinchuan", province: "宁夏" },
    { name: "营口", pinyin: "yingkou", province: "辽宁" },
    { name: "义乌", pinyin: "yiwu", province: "浙江" },
    { name: "岳阳", pinyin: "yueyang", province: "湖南" },
    { name: "玉林", pinyin: "yulin", province: "广西" },
    { name: "运城", pinyin: "yuncheng", province: "山西" },
  ],
  Z: [
    { name: "湛江", pinyin: "zhanjiang", province: "广东" },
    { name: "张家界", pinyin: "zhangjiajie", province: "湖南" },
    { name: "张家口", pinyin: "zhangjiakou", province: "河北" },
    { name: "漳州", pinyin: "zhangzhou", province: "福建" },
    { name: "镇江", pinyin: "zhenjiang", province: "江苏" },
    { name: "郑州", pinyin: "zhengzhou", province: "河南" },
    { name: "中山", pinyin: "zhongshan", province: "广东" },
    { name: "舟山", pinyin: "zhoushan", province: "浙江" },
    { name: "珠海", pinyin: "zhuhai", province: "广东" },
    { name: "株洲", pinyin: "zhuzhou", province: "湖南" },
    { name: "淄博", pinyin: "zibo", province: "山东" },
    { name: "自贡", pinyin: "zigong", province: "四川" },
    { name: "遵义", pinyin: "zunyi", province: "贵州" },
  ],
};

// 热门城市
export const hotCities: City[] = [
  { name: "北京", pinyin: "beijing", province: "直辖市" },
  { name: "上海", pinyin: "shanghai", province: "直辖市" },
  { name: "广州", pinyin: "guangzhou", province: "广东" },
  { name: "深圳", pinyin: "shenzhen", province: "广东" },
  { name: "成都", pinyin: "chengdu", province: "四川" },
  { name: "杭州", pinyin: "hangzhou", province: "浙江" },
  { name: "重庆", pinyin: "chongqing", province: "直辖市" },
  { name: "西安", pinyin: "xian", province: "陕西" },
  { name: "南京", pinyin: "nanjing", province: "江苏" },
  { name: "武汉", pinyin: "wuhan", province: "湖北" },
];

// 搜索城市
export function searchCities(query: string): City[] {
  if (!query.trim()) return [];
  const q = query.trim().toLowerCase();
  const results: City[] = [];
  for (const letter of Object.keys(citiesByLetter)) {
    for (const city of citiesByLetter[letter]) {
      if (
        city.name.includes(q) ||
        city.pinyin.toLowerCase().includes(q) ||
        city.province.includes(q)
      ) {
        results.push(city);
      }
    }
  }
  return results.slice(0, 20);
}

export const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
