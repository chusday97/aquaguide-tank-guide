import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, BookOpen, Compass, Moon, Sun, X, Sparkles, ChevronDown } from 'lucide-react';
import { runtimeFishData as fishData } from '../data/runtimeContentCatalog';
import { getSpeciesVisualSources } from '../lib/speciesVisual';
import { useToast } from '../components/common/ToastProvider';
import type { Fish } from '../types';

type AhaType = 'nightToggle' | 'gulp' | 'salinity' | 'tallScale' | 'graze' | 'default';

interface ExploreSpot {
  id: string;
  zone: 'stream' | 'amazon' | 'reef';
  zoneLabelZh: string;
  zoneLabelEn: string;
  layerZh: string;
  layerEn: string;
  x: number;
  y: number;
  minY: number;
  maxY: number;
  displaySize: number;
  hookZh: string;
  hookEn: string;
  detailZh: string;
  detailEn: string;
  ahaType: AhaType;
  ahaCaptionZh: string;
  ahaCaptionEn: string;
}

const WORLD_W = 2400;
const WORLD_H = 1250;
const STORAGE_KEY = 'aquaguide_explore_discovered_v1';

const EXPLORE_SPOTS: ExploreSpot[] = [
  {
    id: 'sp_0143',
    zone: 'stream',
    zoneLabelZh: '浅水阳光区',
    zoneLabelEn: 'Sunlit Stream',
    layerZh: '上层',
    layerEn: 'Upper',
    x: 290,
    y: 300,
    minY: 210,
    maxY: 420,
    displaySize: 108,
    hookZh: '孔雀鱼公鱼华丽的大尾巴，其实每天都在“求偶打卡”',
    hookEn: 'Male guppies constantly flare their bright tails to court mates.',
    detailZh: '卵胎生鱼类，母鱼直接生出会游泳的小鱼苗，在水草茂密的浅水区很容易躲开成鱼自然长大。',
    detailEn: 'As livebearers, females give birth to free-swimming fry that shelter naturally inside dense plants.',
    ahaType: 'default',
    ahaCaptionZh: '常活动于温暖、明亮的水草上层空间',
    ahaCaptionEn: 'Typically active in bright upper planted zones.',
  },
  {
    id: 'sp_0013',
    zone: 'stream',
    zoneLabelZh: '浅水阳光区',
    zoneLabelEn: 'Sunlit Stream',
    layerZh: '中下层',
    layerEn: 'Mid-Lower',
    x: 560,
    y: 650,
    minY: 540,
    maxY: 780,
    displaySize: 104,
    hookZh: '它嘴像小吸盘一样，只刮叶背软藻，从不啃健康水草',
    hookEn: 'Its tiny sucker mouth grazes soft algae without damaging healthy plants.',
    detailZh: '新开缸还没有成熟褐藻或生物膜时很容易饿瘦，建议缸体稳定后再请它入驻。',
    detailEn: 'Best added to mature tanks where natural biofilm and soft diatoms are established.',
    ahaType: 'graze',
    ahaCaptionZh: '点击体验它的除藻小演示',
    ahaCaptionEn: 'Tap to watch its algae-grazing demo.',
  },
  {
    id: 'sp_0459',
    zone: 'stream',
    zoneLabelZh: '浅水阳光区',
    zoneLabelEn: 'Sunlit Stream',
    layerZh: '底层',
    layerEn: 'Bottom',
    x: 370,
    y: 975,
    minY: 910,
    maxY: 1030,
    displaySize: 96,
    hookZh: '没有牙齿的小虾，却能靠细小步足把藻丝一点点钳光',
    hookEn: 'Despite having no teeth, these shrimp constantly pick away hair algae and detritus.',
    detailZh: '对铜离子和水温突变很敏感，入缸前一定要慢慢过温过水，并且避开大型或凶猛鱼类。',
    detailEn: 'Sensitive to copper and sudden temperature shifts; drip-acclimate before introducing.',
    ahaType: 'graze',
    ahaCaptionZh: '点击看它清理石头青苔的效率',
    ahaCaptionEn: 'Tap to preview algae cleanup progress.',
  },
  {
    id: 'sp_0428',
    zone: 'stream',
    zoneLabelZh: '浅水阳光区',
    zoneLabelEn: 'Sunlit Stream',
    layerZh: '缸壁/底层',
    layerEn: 'Glass/Bottom',
    x: 615,
    y: 940,
    minY: 880,
    maxY: 1020,
    displaySize: 88,
    hookZh: '它会在缸里生很多白点卵，但在淡水里一辈子都孵不出来',
    hookEn: 'Nerite snails lay tiny white eggs that never hatch in pure freshwater.',
    detailZh: '斑马螺的卵需要微咸（汽水）环境才能孵化，所以在普通淡水草缸里完全不用担心爆螺。',
    detailEn: 'Their eggs require brackish water to hatch, preventing overpopulation in freshwater tanks.',
    ahaType: 'salinity',
    ahaCaptionZh: '切换水质看看为什么淡水缸不会爆缸',
    ahaCaptionEn: 'Toggle water salinity to see why eggs never hatch in freshwater.',
  },
  {
    id: 'sp_0431',
    zone: 'amazon',
    zoneLabelZh: '南美沉木区',
    zoneLabelEn: 'Blackwater Wood',
    layerZh: '中层',
    layerEn: 'Midwater',
    x: 1110,
    y: 520,
    minY: 410,
    maxY: 640,
    displaySize: 102,
    hookZh: '关灯睡觉后，红绿灯的“霓虹灯条”会自己调暗省电',
    hookEn: 'At lights-out, neon tetras dim their iridescent stripes to rest safely.',
    detailZh: '夜间降低反光能减少被捕食者发现的概率；第二天开灯几分钟后又会重新亮起来。',
    detailEn: 'Fading pigment helps them blend in overnight; full color returns minutes after lights turn on.',
    ahaType: 'nightToggle',
    ahaCaptionZh: '拉暗灯光试试——看它进入睡眠模式',
    ahaCaptionEn: 'Dim the light to see its sleep mode.',
  },
  {
    id: 'sp_0432',
    zone: 'amazon',
    zoneLabelZh: '南美沉木区',
    zoneLabelEn: 'Blackwater Wood',
    layerZh: '中层',
    layerEn: 'Midwater',
    x: 1275,
    y: 445,
    minY: 360,
    maxY: 560,
    displaySize: 102,
    hookZh: '和红绿灯长得很像，但红色一路延伸到了整条肚子',
    hookEn: 'Similar to neon tetras, yet the red band runs all the way from nose to tail.',
    detailZh: '在沉木浸出的偏酸弱光黑水环境里，宝莲灯的蓝红色泽会显得格外浓郁。',
    detailEn: 'Cardinal tetras show their deepest colors under gentle light in soft blackwater.',
    ahaType: 'nightToggle',
    ahaCaptionZh: '切换日夜光感受它的色彩对比',
    ahaCaptionEn: 'Toggle day/night light to compare its glow.',
  },
  {
    id: 'sp_0019',
    zone: 'amazon',
    zoneLabelZh: '南美沉木区',
    zoneLabelEn: 'Blackwater Wood',
    layerZh: '中上层',
    layerEn: 'Mid-Upper',
    x: 1410,
    y: 620,
    minY: 450,
    maxY: 740,
    displaySize: 126,
    hookZh: '成体展开背鳍臀鳍，纵向高度可以超过普通人的手掌',
    hookEn: 'Fully grown Altum angelfish can stand taller than an adult hand from fin tip to fin tip.',
    detailZh: '因为身形高大，普通矮缸会让它无法舒展；且比普通神仙鱼更在意偏酸软水的稳定性。',
    detailEn: 'Requires a tall tank and stable soft, acidic water compared to standard angelfish.',
    ahaType: 'tallScale',
    ahaCaptionZh: '直观对比它与红绿灯的身高差',
    ahaCaptionEn: 'Compare its vertical stature against a neon tetra.',
  },
  {
    id: 'sp_0014',
    zone: 'amazon',
    zoneLabelZh: '南美沉木区',
    zoneLabelEn: 'Blackwater Wood',
    layerZh: '底层',
    layerEn: 'Bottom',
    x: 1185,
    y: 975,
    minY: 910,
    maxY: 1030,
    displaySize: 110,
    hookZh: '明明住在水底，却会突然火箭般冲上水面“吞一口气”',
    hookEn: 'Bottom-dwelling corydoras occasionally dart to the surface to gulp air.',
    detailZh: '它能通过肠道壁辅助呼吸氧气，所以偶尔上浮换气是完全正常的健康行为。',
    detailEn: 'They absorb oxygen through their gut lining—occasional surface gulps are completely normal.',
    ahaType: 'gulp',
    ahaCaptionZh: '点击触发它的「肠呼吸」动作',
    ahaCaptionEn: 'Tap to trigger its air-gulping dash.',
  },
  {
    id: 'sp_0187',
    zone: 'reef',
    zoneLabelZh: '深蓝礁岩区',
    zoneLabelEn: 'Coral Reef',
    layerZh: '上层',
    layerEn: 'Upper',
    x: 1850,
    y: 330,
    minY: 220,
    maxY: 460,
    displaySize: 104,
    hookZh: '别看它只有拇指长，守起礁岩地盘来脾气可是相当硬气',
    hookEn: 'Tiny as it is, the blue devil damselfish fiercely guards its rocky turf.',
    detailZh: '海缸里非常皮实明亮的入门鱼，但规划混养时最好最后放它，避免先占满地盘。',
    detailEn: 'Hardy and vivid in marine setups, though best added last to limit territoriality.',
    ahaType: 'default',
    ahaCaptionZh: '高饱和电光蓝在蓝灯下格外醒目',
    ahaCaptionEn: 'Electric blue scales stand out vividly under reef lighting.',
  },
  {
    id: 'sp_0452',
    zone: 'reef',
    zoneLabelZh: '深蓝礁岩区',
    zoneLabelEn: 'Coral Reef',
    layerZh: '中层',
    layerEn: 'Midwater',
    x: 1940,
    y: 635,
    minY: 500,
    maxY: 760,
    displaySize: 108,
    hookZh: '它体表的特殊黏液保护层，让它不怕有毒的海葵触手',
    hookEn: 'A specialized mucus coat lets clownfish shelter safely among stinging anemones.',
    detailZh: '人工繁殖的公子小丑鱼非常耐养，即使在没有海葵的纯鱼海缸里也能安心生活。',
    detailEn: 'Captive-bred ocellaris clownfish thrive comfortably even without an anemone.',
    ahaType: 'default',
    ahaCaptionZh: '招牌的三条白带镶着细黑边',
    ahaCaptionEn: 'Recognizable by three crisp white bars edged in black.',
  },
  {
    id: 'sp_0023',
    zone: 'reef',
    zoneLabelZh: '深蓝礁岩区',
    zoneLabelEn: 'Coral Reef',
    layerZh: '中层',
    layerEn: 'Midwater',
    x: 2140,
    y: 515,
    minY: 400,
    maxY: 660,
    displaySize: 118,
    hookZh: '尾柄处藏着一把锋利小“手术刀”，因此英文名叫 Tang/Surgeonfish',
    hookEn: 'Tangs carry a sharp defensive spine near the tail base—hence "surgeonfish".',
    detailZh: '非常勤快的海缸食藻鱼，但游动空间需求大，不适合拥挤的迷你海缸。',
    detailEn: 'Active reef grazers that need ample horizontal swimming room.',
    ahaType: 'default',
    ahaCaptionZh: '亮黄色体型在礁岩区非常容易被找到',
    ahaCaptionEn: 'Bright yellow silhouette stands out across the reef.',
  },
  {
    id: 'sp_0377',
    zone: 'reef',
    zoneLabelZh: '深蓝礁岩区',
    zoneLabelEn: 'Coral Reef',
    layerZh: '上中层',
    layerEn: 'Upper-Mid',
    x: 2210,
    y: 265,
    minY: 165,
    maxY: 365,
    displaySize: 112,
    hookZh: '身体超过 95% 都是水，没有大脑也没有心脏，却优雅游了上亿年',
    hookEn: 'Over 95% water with no brain or heart, yet thriving in oceans for eons.',
    detailZh: '需要专门的无死角环形水流（水母缸），不能直接放入有造浪泵的普通海缸。',
    detailEn: 'Requires a dedicated circular-flow jellyfish tank free of standard intake pumps.',
    ahaType: 'default',
    ahaCaptionZh: '伞顶四片半月形结构是它的消化/生殖腺',
    ahaCaptionEn: 'The four translucent rings are its signature internal structure.',
  },
  {
    id: 'sp_0195',
    zone: 'reef',
    zoneLabelZh: '深蓝礁岩区',
    zoneLabelEn: 'Coral Reef',
    layerZh: '底层',
    layerEn: 'Bottom',
    x: 2015,
    y: 985,
    minY: 920,
    maxY: 1035,
    displaySize: 104,
    hookZh: '它像一台安静的“翻砂机”，常把身体埋在珊瑚砂里缓慢推进',
    hookEn: 'Sand-sifting starfish glide beneath the coral sand, keeping the substrate stirred.',
    detailZh: '非常依赖成熟的沙床微生物，刚开缸太干净的底砂很难养活它。',
    detailEn: 'Relies on mature sandbed micro-fauna; avoid adding to brand-new sterile sandbeds.',
    ahaType: 'default',
    ahaCaptionZh: '海缸底床生态的安静维护者',
    ahaCaptionEn: 'A quiet caretaker for mature marine sandbeds.',
  },
];

function getSpeciesImg(fish: Fish | undefined): string {
  if (!fish) return '';
  try {
    const src = getSpeciesVisualSources(fish);
    return src.thumbnail || fish.image || '';
  } catch {
    return fish.image || '';
  }
}

export default function Explore() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));

  const fishMap = useMemo(() => {
    const map = new Map<string, Fish>();
    for (const f of fishData) map.set(f.id, f);
    return map;
  }, []);

  const validSpots = useMemo(
    () => EXPLORE_SPOTS.filter(s => fishMap.has(s.id)),
    [fishMap]
  );

  const [isNight, setIsNight] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const [zoneLabel, setZoneLabel] = useState(isEn ? 'Blackwater Wood' : '南美沉木区');
  const [discovered, setDiscovered] = useState<string[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(id => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });
  const [openSpotId, setOpenSpotId] = useState<string | null>(null);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [ahaNightPreview, setAhaNightPreview] = useState(false);
  const [snailWaterMode, setSnailWaterMode] = useState<'fresh' | 'brackish'>('fresh');
  const [algaeLevel, setAlgaeLevel] = useState(100);
  const [gulpTick, setGulpTick] = useState(0);
  const [coords, setCoords] = useState<Record<string, { x: number; y: number; flip: boolean }>>(() => {
    const init: Record<string, { x: number; y: number; flip: boolean }> = {};
    for (const s of EXPLORE_SPOTS) init[s.id] = { x: s.x, y: s.y, flip: false };
    return init;
  });

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const farRef = useRef<HTMLDivElement | null>(null);
  const midRef = useRef<HTMLDivElement | null>(null);
  const foreRef = useRef<HTMLDivElement | null>(null);
  const snowRef = useRef<HTMLDivElement | null>(null);
  const minimapViewRef = useRef<HTMLDivElement | null>(null);
  const nightMaskRef = useRef<HTMLDivElement | null>(null);

  const camRef = useRef({
    x: 680,
    y: 180,
    tx: 680,
    ty: 180,
    vx: 0,
    vy: 0,
    zoom: 1,
    tzoom: 1,
    lastPX: 0,
    lastPY: 0,
    lastMoveTime: 0,
    dragging: false,
    didDrag: false,
    pressedSpotId: null as string | null,
    startPX: 0,
    startPY: 0,
    startCX: 0,
    startCY: 0,
  });

  const clampCamera = (x: number, y: number) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      x: Math.max(0, Math.min(Math.max(0, WORLD_W - vw), x)),
      y: Math.max(0, Math.min(Math.max(0, WORLD_H - vh), y)),
    };
  };

  useEffect(() => {
    const c = clampCamera(1180 - window.innerWidth / 2, 540 - window.innerHeight / 2);
    camRef.current.x = camRef.current.tx = c.x;
    camRef.current.y = camRef.current.ty = c.y;

    let rafId = 0;
    const tick = () => {
      const cam = camRef.current;

      // Apply glide momentum after releasing a drag
      if (!cam.dragging && (Math.abs(cam.vx) > 0.1 || Math.abs(cam.vy) > 0.1)) {
        const next = clampCamera(cam.tx + cam.vx, cam.ty + cam.vy);
        cam.tx = next.x;
        cam.ty = next.y;
        cam.vx *= 0.92;
        cam.vy *= 0.92;
      } else if (!cam.dragging) {
        cam.vx = 0;
        cam.vy = 0;
      }

      const prevX = cam.x;
      const prevY = cam.y;
      cam.x += (cam.tx - cam.x) * 0.11;
      cam.y += (cam.ty - cam.y) * 0.11;

      const speedX = cam.x - prevX;
      const speedY = cam.y - prevY;
      const speed = Math.hypot(speedX, speedY);

      // Subtle dynamic dive zoom: pulling slightly forward while gliding fast creates depth rush
      const glideBoost = Math.min(0.045, speed * 0.0028);
      const targetZoom = cam.tzoom + glideBoost;
      cam.zoom += (targetZoom - cam.zoom) * 0.1;

      const farScale = 0.96 + (cam.zoom - 1) * 0.35;
      const midScale = cam.zoom;
      const foreScale = 1 + (cam.zoom - 1) * 1.6;
      const snowScale = 1 + (cam.zoom - 1) * 2.1;

      // Subtle banking tilt when weaving left/right
      const tilt = Math.max(-1.4, Math.min(1.4, -speedX * 0.045));

      if (farRef.current) {
        farRef.current.style.transform = `translate3d(${-cam.x * 0.28}px, ${-cam.y * 0.25}px, 0) scale(${farScale.toFixed(4)})`;
      }
      if (midRef.current) {
        midRef.current.style.transform = `translate3d(${-cam.x}px, ${-cam.y}px, 0) scale(${midScale.toFixed(4)}) rotate(${(tilt * 0.35).toFixed(3)}deg)`;
      }
      if (foreRef.current) {
        foreRef.current.style.transform = `translate3d(${-cam.x * 1.38}px, ${-cam.y * 1.18}px, 0) scale(${foreScale.toFixed(4)}) rotate(${(tilt * 0.65).toFixed(3)}deg)`;
      }
      if (snowRef.current) {
        snowRef.current.style.transform = `translate3d(${-cam.x * 1.72}px, ${-cam.y * 1.45}px, 0) scale(${snowScale.toFixed(4)})`;
      }

      // Smooth atmospheric biome color shift as you travel between zones
      if (viewportRef.current) {
        const centerX = cam.x + window.innerWidth / 2;
        const progress = Math.max(0, Math.min(1, (centerX - 380) / 1640));
        if (progress < 0.5) {
          const t = progress * 2;
          // Emerald stream -> Warm amber blackwater
          const h1 = Math.round(176 - t * 24);
          const s1 = Math.round(52 - t * 14);
          const l1 = Math.round(24 - t * 5);
          viewportRef.current.style.background = `linear-gradient(180deg, hsl(${h1}, ${s1}%, ${l1}%) 0%, hsl(${h1 + 8}, ${s1 - 4}%, ${Math.max(8, l1 - 9)}%) 45%, #07141C 100%)`;
        } else {
          const t = (progress - 0.5) * 2;
          // Warm blackwater -> Deep sapphire coral reef
          const h1 = Math.round(152 + t * 52);
          const s1 = Math.round(38 + t * 22);
          const l1 = Math.round(19 + t * 4);
          viewportRef.current.style.background = `linear-gradient(180deg, hsl(${h1}, ${s1}%, ${l1}%) 0%, hsl(${h1 + 6}, ${s1 + 4}%, ${Math.max(8, l1 - 9)}%) 48%, #040F1A 100%)`;
        }
      }

      if (minimapViewRef.current) {
        const sx = 132 / WORLD_W;
        const sy = 68 / WORLD_H;
        minimapViewRef.current.style.left = `${cam.x * sx}px`;
        minimapViewRef.current.style.top = `${cam.y * sy}px`;
        minimapViewRef.current.style.width = `${Math.min(132, window.innerWidth * sx)}px`;
        minimapViewRef.current.style.height = `${Math.min(68, window.innerHeight * sy)}px`;
      }

      const centerX = cam.x + window.innerWidth / 2;
      const nextZone = centerX < 800
        ? (isEn ? 'Sunlit Stream' : '浅水阳光区')
        : centerX < 1620
          ? (isEn ? 'Blackwater Wood' : '南美沉木区')
          : (isEn ? 'Coral Reef' : '深蓝礁岩区');
      setZoneLabel(prev => (prev === nextZone ? prev : nextZone));

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const handleKey = (e: KeyboardEvent) => {
      if (openSpotId || isJournalOpen) return;
      const step = 160;
      const cam = camRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a') { cam.tx = clampCamera(cam.tx - step, cam.ty).x; cam.vx = -6; }
      if (e.key === 'ArrowRight' || e.key === 'd') { cam.tx = clampCamera(cam.tx + step, cam.ty).x; cam.vx = 6; }
      if (e.key === 'ArrowUp' || e.key === 'w') { cam.ty = clampCamera(cam.tx, cam.ty - step).y; cam.vy = -5; }
      if (e.key === 'ArrowDown' || e.key === 's') { cam.ty = clampCamera(cam.tx, cam.ty + step).y; cam.vy = 5; }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isEn, openSpotId, isJournalOpen]);

  // Autonomous calm swimming
  useEffect(() => {
    const id = window.setInterval(() => {
      setCoords(prev => {
        const next: typeof prev = { ...prev };
        for (const sp of validSpots) {
          if (sp.id === openSpotId) continue;
          const cur = prev[sp.id] || { x: sp.x, y: sp.y, flip: false };
          const dx = (Math.random() - 0.5) * 150;
          const dy = (Math.random() - 0.5) * 55;
          const nx = Math.max(sp.x - 190, Math.min(sp.x + 190, Math.max(90, Math.min(WORLD_W - 90, cur.x + dx))));
          const ny = Math.max(sp.minY, Math.min(sp.maxY, cur.y + dy));
          next[sp.id] = { x: nx, y: ny, flip: nx < cur.x };
        }
        return next;
      });
    }, 3900);
    return () => window.clearInterval(id);
  }, [validSpots, openSpotId]);

  const openSpotById = (spotId: string) => {
    const spot = validSpots.find(s => s.id === spotId);
    if (!spot) return;
    const next = clampCamera(spot.x - window.innerWidth / 2, spot.y - window.innerHeight / 2);
    camRef.current.tx = next.x;
    camRef.current.ty = next.y;
    camRef.current.vx = 0;
    camRef.current.vy = 0;
    setOpenSpotId(spot.id);
    setAhaNightPreview(isNight);
    setAlgaeLevel(100);
    setSnailWaterMode('fresh');
    if (!discovered.includes(spot.id)) {
      const updated = [...discovered, spot.id];
      setDiscovered(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore quota errors
      }
      const fish = fishMap.get(spot.id);
      if (fish) showToast(isEn ? `Discovered: ${fish.name}` : `✨ 发现新物种：${fish.name}`, 'success');
    }
  };

  const DRAG_THRESHOLD = 10;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('header, [data-hud="true"]')) return;
    const creatureEl = (e.target as HTMLElement).closest('[data-creature-id]') as HTMLElement | null;
    const cam = camRef.current;
    cam.dragging = true;
    cam.didDrag = false;
    cam.pressedSpotId = creatureEl ? creatureEl.dataset.creatureId || null : null;
    cam.startPX = cam.lastPX = e.clientX;
    cam.startPY = cam.lastPY = e.clientY;
    cam.lastMoveTime = performance.now();
    cam.startCX = cam.tx;
    cam.startCY = cam.ty;
    cam.vx = 0;
    cam.vy = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (nightMaskRef.current) {
      nightMaskRef.current.style.setProperty('--mx', `${e.clientX}px`);
      nightMaskRef.current.style.setProperty('--my', `${e.clientY}px`);
    }
    const cam = camRef.current;
    if (!cam.dragging) return;
    const dx = e.clientX - cam.startPX;
    const dy = e.clientY - cam.startPY;
    const dist = Math.hypot(dx, dy);
    if (dist > DRAG_THRESHOLD) {
      cam.didDrag = true;
      if (!hasDragged) setHasDragged(true);
      const next = clampCamera(cam.startCX - dx, cam.startCY - dy);
      const now = performance.now();
      const dt = Math.max(8, now - cam.lastMoveTime);
      cam.vx = ((cam.lastPX - e.clientX) / dt) * 18;
      cam.vy = ((cam.lastPY - e.clientY) / dt) * 18;
      cam.lastPX = e.clientX;
      cam.lastPY = e.clientY;
      cam.lastMoveTime = now;
      cam.tx = next.x;
      cam.ty = next.y;
    }
  };

  const handlePointerUp = () => {
    const cam = camRef.current;
    const clickedId = !cam.didDrag ? cam.pressedSpotId : null;
    cam.dragging = false;
    cam.didDrag = false;
    cam.pressedSpotId = null;
    if (clickedId && !openSpotId && !isJournalOpen) {
      openSpotById(clickedId);
    }
  };

  const handlePointerCancel = () => {
    const cam = camRef.current;
    cam.dragging = false;
    cam.didDrag = false;
    cam.pressedSpotId = null;
    cam.vx = 0;
    cam.vy = 0;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (openSpotId || isJournalOpen) return;
    const cam = camRef.current;
    if (e.ctrlKey || e.metaKey) {
      cam.tzoom = Math.max(0.92, Math.min(1.22, cam.tzoom - e.deltaY * 0.002));
    } else {
      const next = clampCamera(cam.tx + e.deltaX * 1.15, cam.ty + e.deltaY * 1.15);
      cam.tx = next.x;
      cam.ty = next.y;
      cam.vx = e.deltaX * 0.08;
      cam.vy = e.deltaY * 0.08;
    }
    if (!hasDragged) setHasDragged(true);
  };

  const jumpToZone = (zone: 'stream' | 'amazon' | 'reef') => {
    const x = zone === 'stream' ? 420 : zone === 'amazon' ? 1200 : 1980;
    const next = clampCamera(x - window.innerWidth / 2, 540 - window.innerHeight / 2);
    camRef.current.tx = next.x;
    camRef.current.ty = next.y;
    camRef.current.vx = 0;
    camRef.current.vy = 0;
    setHasDragged(true);
  };

  const openSpot = (spot: ExploreSpot) => {
    openSpotById(spot.id);
  };

  const activeSpot = validSpots.find(s => s.id === openSpotId) || null;
  const activeFish = activeSpot ? fishMap.get(activeSpot.id) : undefined;
  const neonFish = fishMap.get('sp_0431');

  const bubbles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        key: i,
        left: `${(i * 89) % 2360}px`,
        top: `${540 + ((i * 73) % 620)}px`,
        size: 4 + (i % 7),
        dur: `${6 + (i % 6)}s`,
        delay: `${-(i % 9)}s`,
      })),
    []
  );

  const marineSnow = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        key: i,
        left: `${(i * 97) % 3000}px`,
        top: `${(i * 131) % 1350}px`,
        size: 3 + (i % 6) * 1.4,
        opacity: 0.16 + (i % 4) * 0.1,
        dur: `${8 + (i % 7) * 1.5}s`,
        delay: `${-(i % 10)}s`,
      })),
    []
  );

  return (
    <div
      ref={viewportRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onWheel={handleWheel}
      className="fixed inset-0 z-40 select-none overflow-hidden text-[#F2F7F8]"
      style={{
        touchAction: 'none',
        cursor: 'grab',
        background: 'linear-gradient(180deg, #1E545A 0%, #153D47 36%, #0D2732 72%, #07141C 100%)',
      }}
    >
      <style>{`
        @keyframes exploreRaySway {
          0% { transform: rotate(-12deg) skewX(-5deg); opacity: 0.48; }
          100% { transform: rotate(8deg) skewX(5deg); opacity: 0.85; }
        }
        @keyframes exploreBubbleRise {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          15% { opacity: 0.65; }
          50% { transform: translateY(-200px) translateX(10px); }
          100% { transform: translateY(-440px) translateX(-8px); opacity: 0; }
        }
        @keyframes explorePing {
          0% { transform: scale(0.75); opacity: 0.85; }
          85%, 100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes exploreSway {
          0% { transform: rotate(-2.2deg); }
          100% { transform: rotate(2.6deg); }
        }
        @keyframes exploreGulp {
          0% { transform: translateY(18px) rotate(0deg); }
          40% { transform: translateY(-46px) rotate(-28deg); }
          55% { transform: translateY(-50px) rotate(0deg); }
          100% { transform: translateY(18px) rotate(18deg); }
        }
      `}</style>

      {/* Far Parallax Layer (0.35x) */}
      <div
        ref={farRef}
        className="pointer-events-none absolute left-0 top-0 z-[1] h-[1250px] w-[2400px] will-change-transform"
      >
        {[160, 520, 980, 1420, 1920].map((left, i) => (
          <div
            key={left}
            className="absolute -top-20 h-[920px] w-[180px]"
            style={{
              left,
              background: 'linear-gradient(180deg, rgba(165,243,252,0.24) 0%, rgba(165,243,252,0.05) 55%, transparent 100%)',
              filter: 'blur(18px)',
              transformOrigin: 'top center',
              opacity: isNight ? 0.14 : 0.7,
              animation: `exploreRaySway ${10 + i}s ease-in-out ${-i * 2}s infinite alternate`,
            }}
          />
        ))}
        <svg viewBox="0 0 2400 1250" width="2400" height="1250" fill="none" className="absolute inset-0 opacity-45">
          <path d="M0 900 Q300 720 620 840 T1240 780 T1880 860 T2400 790 L2400 1250 L0 1250 Z" fill="#0B222C" />
          <path d="M0 1010 Q420 880 860 970 T1660 930 T2400 1000 L2400 1250 L0 1250 Z" fill="#07171F" />
          <text x="190" y="135" fill="#A5F3FC" opacity="0.22" fontSize="22" letterSpacing="6">浅水阳光区 · 溪流草丛</text>
          <text x="1020" y="135" fill="#FCD34D" opacity="0.22" fontSize="22" letterSpacing="6">南美沉木区 · 弱酸黑水</text>
          <text x="1860" y="135" fill="#7DD3FC" opacity="0.24" fontSize="22" letterSpacing="6">深蓝礁岩区 · 热带海湾</text>
        </svg>
      </div>

      {/* Mid Habitat Layer (1.0x) */}
      <div ref={midRef} className="absolute left-0 top-0 z-[4] h-[1250px] w-[2400px] will-change-transform">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-cyan-100/20 to-transparent" />
        <div className="pointer-events-none absolute left-0 top-0 h-full w-[820px] bg-gradient-to-r from-emerald-400/10 via-teal-400/6 to-transparent" />
        <div className="pointer-events-none absolute left-[760px] top-0 h-full w-[900px] bg-gradient-to-r from-transparent via-amber-500/12 to-transparent" />
        <div className="pointer-events-none absolute left-[1560px] top-0 h-full w-[840px] bg-gradient-to-r from-transparent via-sky-500/14 to-blue-600/12" />

        <svg viewBox="0 0 2400 1250" width="2400" height="1250" fill="none" className="pointer-events-none absolute inset-0">
          <path d="M0 1050 Q260 990 540 1040 T1160 1020 T1780 1045 T2400 1005 L2400 1250 L0 1250 Z" fill="#0B1D24" />
          <path d="M0 1120 Q360 1080 760 1110 T1580 1095 T2400 1115 L2400 1250 L0 1250 Z" fill="#061217" />
          <g opacity="0.88">
            <ellipse cx="290" cy="1055" rx="130" ry="48" fill="#1F343A" />
            <ellipse cx="520" cy="1075" rx="95" ry="38" fill="#192B30" />
            <path d="M120 1090 Q95 820 155 580 Q185 820 150 1090 Z" fill="#135A4B" />
            <path d="M170 1090 Q165 760 225 500 Q245 770 205 1090 Z" fill="#1B705C" />
            <path d="M620 1085 Q595 860 650 640 Q675 860 650 1085 Z" fill="#124E41" />
          </g>
          <g opacity="0.92">
            <path d="M880 1110 C960 880 1140 700 1420 620 C1310 730 1160 860 1020 1110 Z" fill="#3B291D" />
            <path d="M1080 760 C1180 610 1320 490 1500 430 C1360 540 1240 660 1150 810 Z" fill="#4A3424" />
            <path d="M1260 690 C1340 600 1460 550 1590 540 C1470 595 1380 645 1310 725 Z" fill="#332318" />
            <ellipse cx="1110" cy="1072" rx="48" ry="11" fill="#4B321F" />
            <ellipse cx="1320" cy="1084" rx="58" ry="13" fill="#3D2818" />
            <ellipse cx="1480" cy="1068" rx="44" ry="10" fill="#523722" />
          </g>
          <g opacity="0.86">
            <path d="M1740 1090 C1720 900 1770 760 1840 780 C1865 690 1940 685 1965 790 C2035 760 2070 890 2040 1090 Z" fill="#8C2F4C" />
            <path d="M2100 1090 C2085 880 2145 720 2225 745 C2255 640 2335 640 2360 760 C2390 790 2400 920 2400 1090 Z" fill="#9A5316" />
            <path d="M1960 1090 Q1980 910 2020 900 Q2050 950 2070 1090 Z" fill="#0E7490" />
            <ellipse cx="1900" cy="1065" rx="140" ry="38" fill="#13384C" />
          </g>
        </svg>

        {/* Bubbles */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {bubbles.map(b => (
            <span
              key={b.key}
              className="absolute rounded-full border border-white/20 bg-white/15"
              style={{
                left: b.left,
                top: b.top,
                width: b.size,
                height: b.size,
                animation: `exploreBubbleRise ${b.dur} linear ${b.delay} infinite`,
              }}
            />
          ))}
        </div>

        {/* Real Species Nodes */}
        {validSpots.map(spot => {
          const fish = fishMap.get(spot.id);
          if (!fish) return null;
          const pos = coords[spot.id] || { x: spot.x, y: spot.y, flip: false };
          const seen = discovered.includes(spot.id);
          const imgSrc = getSpeciesImg(fish);
          const dimmedInNight = isNight && spot.ahaType === 'nightToggle';
          return (
            <button
              key={spot.id}
              type="button"
              data-creature-id={spot.id}
              onClick={e => {
                // Pointer taps are handled cleanly in handlePointerUp; handle keyboard activation (detail === 0)
                if (e.detail !== 0) return;
                openSpot(spot);
              }}
              style={{
                left: pos.x,
                top: pos.y,
                transition: 'left 4.2s ease-in-out, top 3.2s ease-in-out',
              }}
              className="group absolute z-[8] -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-3.5 outline-none"
              aria-label={isEn ? `Observe ${fish.name}` : `观察 ${fish.name}`}
            >
              <span className="pointer-events-none relative flex flex-col items-center transition-transform duration-200 group-hover:scale-110 group-active:scale-105">
                {!seen && (
                  <span
                    className="pointer-events-none absolute inset-[12%] rounded-full border border-cyan-200/55"
                    style={{ animation: 'explorePing 2.8s ease-out infinite' }}
                  />
                )}
                <img
                  src={imgSrc}
                  alt={fish.name}
                  draggable={false}
                  style={{
                    width: spot.displaySize,
                    height: spot.displaySize * 0.72,
                    transform: pos.flip ? 'scaleX(-1)' : 'none',
                    filter: dimmedInNight
                      ? 'brightness(0.55) saturate(0.35)'
                      : 'drop-shadow(0 8px 18px rgba(0,0,0,0.35))',
                    transition: 'transform 0.6s ease, filter 0.7s ease',
                  }}
                  className="pointer-events-none object-contain"
                />
                <span className="mt-1 rounded-full bg-[#06141C]/72 px-2.5 py-0.5 text-[10.5px] font-semibold text-white/92 ring-1 ring-white/15 backdrop-blur-xs">
                  {seen ? fish.name : (isEn ? '✦ Tap to meet' : '✦ 靠近看看')}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Foreground Occlusion Parallax Layer (1.38x; blur only on md+ so mobile stays 60fps) */}
      <div
        ref={foreRef}
        className="pointer-events-none absolute left-0 top-0 z-[12] h-[1250px] w-[3000px] will-change-transform md:blur-[1.8px]"
      >
        <svg viewBox="0 0 3000 1250" width="3000" height="1250" fill="none">
          <g style={{ transformOrigin: '360px 1250px', animation: 'exploreSway 6.5s ease-in-out infinite alternate' }}>
            <path d="M290 1250 Q240 850 325 480 Q375 850 345 1250 Z" fill="#07221E" opacity="0.72" />
            <path d="M365 1250 Q350 790 430 430 Q470 800 415 1250 Z" fill="#0A2E27" opacity="0.6" />
          </g>
          <g style={{ transformOrigin: '960px 0px', animation: 'exploreSway 7.5s ease-in-out infinite alternate' }}>
            <path d="M910 0 Q960 220 915 490 Q950 245 960 0 Z" fill="#23170F" opacity="0.7" />
            <path d="M1000 0 Q1045 250 990 540 Q1025 270 1040 0 Z" fill="#1C120B" opacity="0.62" />
          </g>
          <g style={{ transformOrigin: '1640px 1250px', animation: 'exploreSway 8s ease-in-out infinite alternate' }}>
            <path d="M1580 1250 Q1530 840 1620 490 Q1665 860 1640 1250 Z" fill="#072027" opacity="0.72" />
            <path d="M1670 1250 Q1660 920 1730 610 Q1760 930 1715 1250 Z" fill="#0A2D36" opacity="0.62" />
          </g>
          <g style={{ transformOrigin: '2180px 0px', animation: 'exploreSway 7s ease-in-out infinite alternate' }}>
            <path d="M2140 0 Q2185 180 2145 380 Q2175 190 2180 0 Z" fill="#061D29" opacity="0.66" />
          </g>
          <path d="M2480 1250 C2440 990 2520 820 2620 860 C2660 720 2780 720 2810 890 L3000 1250 Z" fill="#051520" opacity="0.72" />
        </svg>
      </div>

      {/* Near-Lens Marine Snow / Plankton Layer (1.72x — creates strong rushing-through-water depth!) */}
      <div
        ref={snowRef}
        className="pointer-events-none absolute left-0 top-0 z-[14] h-[1350px] w-[3000px] will-change-transform"
      >
        {marineSnow.map(m => (
          <span
            key={m.key}
            className="absolute rounded-full bg-cyan-100 md:blur-[0.8px]"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              opacity: m.opacity,
              animation: `exploreBubbleRise ${m.dur} linear ${m.delay} infinite`,
            }}
          />
        ))}
      </div>

      {/* Night Flashlight Mask */}
      <div
        ref={nightMaskRef}
        className="pointer-events-none fixed inset-0 z-[16] transition-opacity duration-700"
        style={{
          opacity: isNight ? 1 : 0,
          background:
            'radial-gradient(circle 195px at var(--mx, 50vw) var(--my, 50vh), rgba(8,22,30,0.02) 0%, rgba(7,19,27,0.58) 52%, rgba(4,10,16,0.9) 100%)',
        }}
      />

      {/* Minimal Top HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 pb-2 pt-[max(12px,env(safe-area-inset-top))] sm:items-start sm:gap-3 sm:p-5">
        <div className="pointer-events-auto flex min-w-0 items-center gap-1.5 rounded-full bg-[#091A22]/72 px-1.5 py-1.5 ring-1 ring-white/15 backdrop-blur-md sm:gap-2 sm:px-2">
          <button
            type="button"
            onClick={() => navigate('/encyclopedia')}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label={isEn ? 'Back to Atlas' : '返回图鉴'}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 pr-2 leading-tight">
            <div className="flex items-center gap-1 text-[13px] font-bold text-white sm:gap-1.5 sm:text-sm">
              <Compass className="h-3.5 w-3.5 shrink-0 text-[#4FD1C5]" />
              <span className="truncate whitespace-nowrap">{zoneLabel}</span>
            </div>
            <div className="hidden text-[10px] text-white/60 sm:block">
              {isEn ? 'Drag to roam · Tap fish to discover' : '拖拽漫游 · 找寻藏在暗处的物种'}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !isNight;
              setIsNight(next);
              showToast(next ? (isEn ? 'Night mode: touch/drag to shine light' : '已关灯：拖动屏幕用手电找鱼') : (isEn ? 'Daylight restored' : '已恢复日间光照'), 'success');
            }}
            aria-label={isNight ? (isEn ? 'Night' : '夜间手电') : (isEn ? 'Day' : '日间光照')}
            className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full bg-[#091A22]/72 text-xs font-semibold text-white/90 ring-1 ring-white/15 backdrop-blur-md transition hover:bg-[#091A22]/90 sm:h-auto sm:w-auto sm:px-3.5 sm:py-2"
          >
            {isNight ? <Moon className="h-4 w-4 text-amber-300 sm:h-3.5 sm:w-3.5" /> : <Sun className="h-4 w-4 text-amber-200 sm:h-3.5 sm:w-3.5" />}
            <span className="hidden sm:inline">{isNight ? (isEn ? 'Night' : '夜间手电') : (isEn ? 'Day' : '日间光照')}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsJournalOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#10222A] shadow-lg transition hover:bg-[#ECFDF8] sm:h-auto sm:px-3.5 sm:py-2"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0" />
            <span className="whitespace-nowrap">{isEn ? 'Log' : '手记'}</span>
            <span className="rounded-full bg-[#1E3F4B]/12 px-1.5 py-0.5 text-[10px] tabular-nums text-[#1E3F4B]">
              {discovered.length}/{validSpots.length}
            </span>
          </button>
        </div>
      </header>

      {/* Bottom Zone Jump Controls */}
      <div
        data-hud="true"
        className="pointer-events-auto fixed bottom-[max(14px,env(safe-area-inset-bottom))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#091A22]/75 p-1.5 ring-1 ring-white/15 backdrop-blur-md sm:left-4 sm:translate-x-0"
      >
        <button type="button" onClick={() => jumpToZone('stream')} className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-white/90 transition hover:bg-white/15 sm:px-3 sm:py-1 sm:text-[11px]">
          {isEn ? 'Stream' : '草缸溪流'}
        </button>
        <button type="button" onClick={() => jumpToZone('amazon')} className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-white/90 transition hover:bg-white/15 sm:px-3 sm:py-1 sm:text-[11px]">
          {isEn ? 'Blackwater' : '南美黑水'}
        </button>
        <button type="button" onClick={() => jumpToZone('reef')} className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-white/90 transition hover:bg-white/15 sm:px-3 sm:py-1 sm:text-[11px]">
          {isEn ? 'Reef' : '珊瑚礁'}
        </button>
      </div>

      {/* Minimap Radar */}
      <div data-hud="true" className="pointer-events-auto fixed bottom-4 right-4 z-30 hidden sm:block">
        <div
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            const rx = (e.clientX - rect.left) / rect.width;
            const ry = (e.clientY - rect.top) / rect.height;
            const next = clampCamera(rx * WORLD_W - window.innerWidth / 2, ry * WORLD_H - window.innerHeight / 2);
            camRef.current.tx = next.x;
            camRef.current.ty = next.y;
          }}
          className="relative h-[68px] w-[132px] cursor-pointer overflow-hidden rounded-xl border border-white/15 bg-[#061219]/65 backdrop-blur-md"
        >
          {validSpots.map(s => {
            const seen = discovered.includes(s.id);
            return (
              <span
                key={s.id}
                style={{ left: (s.x / WORLD_W) * 132, top: (s.y / WORLD_H) * 68 }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${
                  seen ? 'h-1.5 w-1.5 bg-[#4FD1C5]/80' : 'h-2 w-2 animate-pulse bg-amber-300'
                }`}
              />
            );
          })}
          <div
            ref={minimapViewRef}
            className="pointer-events-none absolute rounded border border-sky-300 bg-sky-300/15"
          />
        </div>
        <div className="mt-1 text-right text-[9.5px] text-white/50">
          {isEn ? 'Pulsing dots: undiscovered' : '闪烁点：未发现物种'}
        </div>
      </div>

      {!hasDragged && (
        <div className="pointer-events-none fixed bottom-[calc(66px+env(safe-area-inset-bottom))] left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/16 px-3.5 py-1.5 text-[11px] font-medium text-white/92 ring-1 ring-white/20 backdrop-blur-md sm:bottom-20 sm:px-4 sm:text-xs">
          <span className="sm:hidden">{isEn ? '← Swipe to explore · Tap fish →' : '← 滑动探索水域 · 轻点看鱼 →'}</span>
          <span className="hidden sm:inline">{isEn ? '← Drag anywhere to explore →' : '← 按住任意处拖动探索水域，往下潜有惊喜 →'}</span>
        </div>
      )}

      {/* Aha Discovery Card */}
      {activeSpot && activeFish && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setOpenSpotId(null)}
        >
          <div
            className="relative max-h-[86dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-[#FAFBFD] pb-[max(12px,env(safe-area-inset-bottom))] text-[#10222A] shadow-2xl sm:rounded-[28px] sm:pb-0"
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpenSpotId(null)}
              className="absolute right-3.5 top-3.5 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#10222A] shadow-sm hover:bg-white"
              aria-label={isEn ? 'Close' : '关闭'}
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className="relative flex flex-col items-center justify-center px-5 pb-5 pt-7 text-center transition-colors duration-500"
              style={{
                background:
                  activeSpot.ahaType === 'nightToggle' && ahaNightPreview
                    ? 'linear-gradient(180deg, #07131A 0%, #030A0E 100%)'
                    : 'linear-gradient(180deg, #174A54 0%, #0D2832 100%)',
              }}
            >
              <div className="text-[10.5px] font-semibold tracking-widest text-[#4FD1C5]">
                {isEn ? `${activeSpot.zoneLabelEn} · ${activeSpot.layerEn}` : `${activeSpot.zoneLabelZh} · ${activeSpot.layerZh}`}
              </div>

              <div
                className="mt-3 flex h-32 items-center justify-center"
                style={{
                  animation: gulpTick > 0 && activeSpot.ahaType === 'gulp' ? 'exploreGulp 1.45s cubic-bezier(0.32,0.72,0.25,1)' : undefined,
                }}
              >
                <img
                  src={getSpeciesImg(activeFish)}
                  alt={activeFish.name}
                  className="max-h-28 w-auto object-contain transition-all duration-700"
                  style={{
                    filter:
                      activeSpot.ahaType === 'nightToggle' && ahaNightPreview
                        ? 'brightness(0.48) saturate(0.28)'
                        : 'drop-shadow(0 10px 22px rgba(0,0,0,0.35))',
                  }}
                />
              </div>

              {activeSpot.ahaType === 'nightToggle' && (
                <button
                  type="button"
                  onClick={() => setAhaNightPreview(v => !v)}
                  className="mt-2 rounded-full bg-white/18 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/28"
                >
                  {ahaNightPreview ? '☀️ 打开鱼缸灯（恢复荧光）' : '🌙 关灯看它睡觉'}
                </button>
              )}

              {activeSpot.ahaType === 'gulp' && (
                <button
                  type="button"
                  onClick={() => setGulpTick(t => t + 1)}
                  className="mt-2 rounded-full bg-white/18 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/28"
                >
                  🫧 触发「冲上水面吞空气」
                </button>
              )}

              {activeSpot.ahaType === 'graze' && (
                <div className="mt-2 flex flex-col items-center gap-2">
                  <div className="h-2 w-40 overflow-hidden rounded-full bg-emerald-400/25">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-all duration-1000"
                      style={{ width: `${algaeLevel}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAlgaeLevel(100);
                      window.setTimeout(() => setAlgaeLevel(8), 60);
                    }}
                    className="rounded-full bg-white/18 px-3.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 hover:bg-white/28"
                  >
                    🌿 看它清理石头青苔
                  </button>
                </div>
              )}

              {activeSpot.ahaType === 'salinity' && (
                <div className="mt-2 flex flex-col items-center gap-2">
                  <div className="inline-flex rounded-full bg-black/30 p-0.5 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setSnailWaterMode('fresh')}
                      className={`rounded-full px-3 py-1 transition ${snailWaterMode === 'fresh' ? 'bg-white text-[#10222A]' : 'text-white/75'}`}
                    >
                      淡水缸
                    </button>
                    <button
                      type="button"
                      onClick={() => setSnailWaterMode('brackish')}
                      className={`rounded-full px-3 py-1 transition ${snailWaterMode === 'brackish' ? 'bg-[#4FD1C5] text-[#10222A]' : 'text-white/75'}`}
                    >
                      汽水（微咸）
                    </button>
                  </div>
                  <div className="text-[11px] text-white/85">
                    {snailWaterMode === 'brackish' ? '✓ 微咸环境下，白点卵才能成功孵化' : '✕ 淡水环境下，卵无法孵化（不会爆缸）'}
                  </div>
                </div>
              )}

              {activeSpot.ahaType === 'tallScale' && neonFish && (
                <div className="mt-2 flex items-end justify-center gap-4 text-[10.5px] text-white/80">
                  <div className="flex flex-col items-center">
                    <img src={getSpeciesImg(neonFish)} alt={neonFish.name} className="h-7 w-auto object-contain" />
                    <span className="mt-1">红绿灯作参照</span>
                  </div>
                  <div className="h-12 w-px bg-white/35" />
                  <span>纵向高度差距极大</span>
                </div>
              )}

              <div className="mt-2 text-[10.5px] text-white/65">
                {isEn ? activeSpot.ahaCaptionEn : activeSpot.ahaCaptionZh}
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-serif text-xl font-bold text-[#10222A]">{activeFish.name}</h3>
                  <p className="text-xs italic text-[#7B929C]">{activeFish.scientificName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/encyclopedia?keyword=${encodeURIComponent(activeFish.name)}`)}
                  className="shrink-0 rounded-full bg-[#1E3F4B] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#10222A]"
                >
                  {isEn ? 'Open Atlas' : '看完整图鉴'}
                </button>
              </div>

              <div className="mt-3 rounded-2xl bg-[#FFF7ED] px-4 py-3 ring-1 ring-amber-200/70">
                <div className="flex items-center gap-1 text-[10.5px] font-bold text-amber-700">
                  <Sparkles className="h-3 w-3" />
                  <span>{isEn ? 'AHA MOMENT' : '你可能不知道'}</span>
                </div>
                <p className="mt-1 font-serif text-[15px] font-bold leading-snug text-[#451A03]">
                  “{isEn ? activeSpot.hookEn : activeSpot.hookZh}”
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#78350F]/85">
                  {isEn ? activeSpot.detailEn : activeSpot.detailZh}
                </p>
              </div>

              <details className="group mt-3 rounded-2xl bg-slate-100/80 px-4 py-2.5 text-xs text-[#415963]">
                <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-[#1E3F4B]">
                  <span>{isEn ? 'Care basics' : '想养它？展开查看基础条件'}</span>
                  <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
                </summary>
                <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-2.5 text-center">
                  <div>
                    <div className="text-[10px] text-[#7B929C]">{isEn ? 'Temp' : '适温'}</div>
                    <div className="mt-0.5 font-bold text-[#10222A]">{activeFish.waterTemperature || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#7B929C]">pH</div>
                    <div className="mt-0.5 font-bold text-[#10222A]">{activeFish.phLevel || '—'}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#7B929C]">{isEn ? 'Level' : '难度'}</div>
                    <div className="mt-0.5 font-bold text-[#10222A]">
                      {isEn
                        ? activeFish.difficulty || '—'
                        : activeFish.difficulty === 'Easy'
                          ? '简单'
                          : activeFish.difficulty === 'Medium'
                            ? '中等'
                            : activeFish.difficulty === 'Hard'
                              ? '较难'
                              : '—'}
                    </div>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </div>
      )}

      {/* Discovery Journal Modal */}
      {isJournalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center"
          onClick={() => setIsJournalOpen(false)}
        >
          <div
            className="flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-[26px] bg-white text-[#10222A] shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-serif text-lg font-bold">{isEn ? 'Discovery Log' : '探索手记'}</h2>
                <p className="mt-0.5 text-[11.5px] text-[#6B828C]">
                  {isEn ? `${discovered.length} / ${validSpots.length} discovered` : `已发现 ${discovered.length} / ${validSpots.length} 种样板间物种`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsJournalOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200"
                aria-label={isEn ? 'Close' : '关闭'}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
              {validSpots.map(sp => {
                const fish = fishMap.get(sp.id);
                if (!fish) return null;
                const seen = discovered.includes(sp.id);
                return (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      setIsJournalOpen(false);
                      openSpot(sp);
                    }}
                    className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-3 text-left transition hover:border-[#2A9D8F]"
                  >
                    <div className="flex h-20 items-center justify-center rounded-xl bg-slate-100">
                      <img
                        src={getSpeciesImg(fish)}
                        alt={fish.name}
                        className={`max-h-14 w-auto object-contain ${seen ? '' : 'opacity-25 grayscale'}`}
                      />
                    </div>
                    <div className="mt-2 text-xs font-bold">{seen ? fish.name : (isEn ? 'Undiscovered' : '未发现物种')}</div>
                    <div className="text-[10px] text-[#7B929C]">{isEn ? sp.zoneLabelEn : sp.zoneLabelZh}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
