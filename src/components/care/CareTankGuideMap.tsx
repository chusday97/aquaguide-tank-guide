import { useEffect, useRef, useState, type SyntheticEvent } from 'react';import { ChevronRight, MessageCircleQuestion, Sparkles, ArrowRight, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CareTopic } from '../../data/careTopicsData';

// Unsigned Care illustrations are intentionally removed from the release bundle.
// Keep the interactive guide functional without restoring withheld artwork.
const handleUnavailableCareIllustration = (event: SyntheticEvent<HTMLImageElement>) => {
  const image = event.currentTarget;
  if (image.getAttribute('src') === '/image-placeholder.svg') {
    image.style.display = 'none';
    return;
  }
  image.src = '/image-placeholder.svg';
};
// Short titles & key action triggers to replace heavy prose walls with visual-first elements
const CARE_SHORT_META: Record<string, { shortZh: string; shortEn: string; actionZh: string; actionEn: string }> = {
  care_01: { shortZh: '新鱼入缸过水', shortEn: 'New Fish Acclimation', actionZh: '先隔温 · 再缓滴定水', actionEn: 'Temp float, gentle drip' },
  care_02: { shortZh: '新水草检疫除螺', shortEn: 'Plant Disinfection', actionZh: '稀释消毒 · 防夹带杂螺', actionEn: 'Dip wash, inspect pests' },
  care_03: { shortZh: '新缸开水培菌', shortEn: 'Tank Cycling', actionZh: '培菌爆氧 · 建立硝化系统', actionEn: 'Seed bacteria, aerate well' },
  care_04: { shortZh: '水质发白浑浊', shortEn: 'Cloudy Water Bloom', actionZh: '立即停食 · 强力爆氧', actionEn: 'Stop feeding, max aeration' },
  care_05: { shortZh: '水温骤降/断电', shortEn: 'Temp Drop Emergency', actionZh: '慢速复温 · 严禁急加热', actionEn: 'Slow warm-up, avoid shock' },
  care_06: { shortZh: '水面油膜浮沫', shortEn: 'Surface Film & Foam', actionZh: '除油膜吸除 · 减少残饵', actionEn: 'Surface skimming, cut food' },
  care_07: { shortZh: '水体发绿 (绿水)', shortEn: 'Green Water Bloom', actionZh: '全缸避光 · 阻截单胞藻', actionEn: 'Total blackout, UV filtration' },
  care_08: { shortZh: '黑毛藻 / 褐藻', shortEn: 'Algae Outbreak', actionZh: '控光减肥 · 针对性清除', actionEn: 'Adjust light, targeted trim' },
  care_09: { shortZh: '鱼群浮头喘气', shortEn: 'Surface Gasping', actionZh: '紧急爆氧 · 排查氨氮峰值', actionEn: 'Emergency aeration, test NH3' },
  care_10: { shortZh: '白点病 (小瓜虫)', shortEn: 'Ich White Spots', actionZh: '缓升温至30°C · 阻断繁殖', actionEn: 'Slow heat to 30°C, targeted care' },
  care_11: { shortZh: '烂尾烂鳍溶鳍', shortEn: 'Fin Rot Infection', actionZh: '抑菌药浴 · 保持水质稳定', actionEn: 'Antibacterial bath, clean water' },
  care_12: { shortZh: '失衡翻肚翻滚', shortEn: 'Swim Bladder Issue', actionZh: '浅水静养 · 停食排空肠道', actionEn: 'Shallow water, fast 2-3 days' },
  care_13: { shortZh: '腹水炸鳞松果', shortEn: 'Dropsy Pineconing', actionZh: '独立隔离 · 专用抗生素', actionEn: 'Isolate now, internal antibiotics' },
  care_14: { shortZh: '蒙眼凸眼白雾', shortEn: 'Cloudy / Pop Eye', actionZh: '换水稳水质 · 抗菌眼浴', actionEn: 'Clean water, antiseptic bath' },
  care_15: { shortZh: '擦身蹭石甩身', shortEn: 'Flashing & Scratching', actionZh: '排查寄生虫与余氯刺激', actionEn: 'Check flukes, chlorine shock' },
  care_16: { shortZh: '母鱼待产保活', shortEn: 'Pregnant Fish Care', actionZh: '单独产房 · 调暗环境光', actionEn: 'Breeding box, dim lighting' },
  care_17: { shortZh: '幼鱼开口喂食', shortEn: 'Fry Feeding', actionZh: '活体丰年虾 · 少食多餐', actionEn: 'Baby brine shrimp, small meals' },
  care_18: { shortZh: '打架追咬争斗', shortEn: 'Fish Fighting', actionZh: '增设遮蔽 · 紧急物理隔离', actionEn: 'Add hiding spots, isolate' },
  care_19: { shortZh: '清洗滤材滤棉', shortEn: 'Filter Maintenance', actionZh: '原缸水轻揉 · 保护硝化菌', actionEn: 'Rinse in tank water gently' },
  care_20: { shortZh: '长假出行托养', shortEn: 'Vacation Tank Prep', actionZh: '节前换水 · 切忌过量喂食', actionEn: 'Pre-trip change, do not overfeed' },
  care_21: { shortZh: '例行吸污换水', shortEn: 'Routine Water Change', actionZh: '每周换1/4 · 彻底抽底砂', actionEn: 'Weekly 20-25%, siphon waste' },
  care_22: { shortZh: '夹尾缩鳍趴缸', shortEn: 'Clamped Fins / Sitting', actionZh: '查水温水质 · 忌过度惊扰', actionEn: 'Check temp/pH, avoid stress' },
  care_23: { shortZh: '水霉白毛棉絮', shortEn: 'Cotton Wool Fungus', actionZh: '抑真菌隔离 · 保持洁净', actionEn: 'Antifungal bath, clean water' },
  care_24: { shortZh: '拖白便透明便', shortEn: 'Internal Parasite / Poop', actionZh: '排查肠炎内寄 · 改善饲料', actionEn: 'Internal parasite or diet fix' },
  care_25: { shortZh: '惊缸乱撞跳缸', shortEn: 'Panic & Jumping', actionZh: '加盖遮光 · 减少外界震动', actionEn: 'Add tank lid, reduce shock' },
  care_26: { shortZh: '烂鳃急促呼吸', shortEn: 'Bacterial Gill Rot', actionZh: '紧急大氧 · 杀菌药浴', actionEn: 'Heavy aeration, gill treatment' },
  care_27: { shortZh: '眼球突出充血', shortEn: 'Popeye Swelling', actionZh: '改善水质 · 独立隔离药浴', actionEn: 'Improve water, antiseptic bath' },
  care_28: { shortZh: '左右摇摆S游', shortEn: 'The Shimmies', actionZh: '回升适温 · 补充微量矿物', actionEn: 'Restore temp, electrolyte check' },
  care_29: { shortZh: '打转翻滚失衡', shortEn: 'Whirling Disease', actionZh: '水流减缓 · 防撞伤缸体', actionEn: 'Reduce current, safe isolation' },
  care_30: { shortZh: '头朝下悬停异常', shortEn: 'Head-Down Hovering', actionZh: '排查肠胃气胀与强水流', actionEn: 'Check digestive gas, water flow' },
  care_31: { shortZh: '针尾幼鱼萎靡', shortEn: 'Needle Tail in Fry', actionZh: '微盐微调 · 严防新水刺激', actionEn: 'Gentle mineral buffer, clean water' },
  care_32: { shortZh: '刀片背严重消瘦', shortEn: 'Wasting Disease', actionZh: '高营养易消化 · 驱内寄', actionEn: 'High nutrition, deworming' },
  care_33: { shortZh: '母鱼难产急促', shortEn: 'Dystocia & Delivery', actionZh: '静水温和 · 彻底避外界干扰', actionEn: 'Calm water, minimal intrusion' },
  care_34: { shortZh: '脊柱弯曲畸形', shortEn: 'Spine Deformity', actionZh: '温和缓流 · 专属低位喂食', actionEn: 'Gentle flow, accessible feeding' },
};

export const careTankAreas = [
  {
    id: 'filter',
    zh: '壁挂滤材清洗',
    en: 'Filter Maintenance',
    pinLabelZh: '⚙️ 壁挂滤材清洗',
    pinLabelEn: '⚙️ Filter Maintenance',
    hintZh: '水流变小、滤材脏污、断电停机',
    hintEn: 'Weak flow, dirty media, power outage',
    dotColor: '#0284c7', // sky
    pinStyle: { top: '22px', left: '12px' },
    defaultPromptZh: '鱼缸壁挂过滤器出水变小，滤材应该怎么清洗才不会破坏硝化系统？',
    defaultPromptEn: 'How to clean filter media without destroying beneficial bacteria?',
    topicIds: ['care_19', 'care_05'],
  },
  {
    id: 'water_surface',
    zh: '水面油膜与水流冲刷',
    en: 'Surface Film & Flow',
    pinLabelZh: '💧 水面油膜与水流冲刷',
    pinLabelEn: '💧 Surface Film & Flow',
    hintZh: '表面油膜、白泡沫、浮头缺氧',
    hintEn: 'Oil slick, foam bubbles, surface gasping',
    dotColor: '#2563eb', // blue
    pinStyle: { top: '16px', right: '12px' },
    defaultPromptZh: '鱼缸水面有一层反光的油膜和很多消不散的泡沫，是什么原因？怎么去除？',
    defaultPromptEn: 'Why is there an oily film and persistent foam on the aquarium surface?',
    topicIds: ['care_06', 'care_09'],
  },
  {
    id: 'water_body',
    zh: '水体白浊 / 硝化失衡',
    en: 'Cloudy Water & Balance',
    pinLabelZh: '★ 水体白浊 / 硝化失衡',
    pinLabelEn: '★ Cloudy Water & Balance',
    hintZh: '雾状白浊、绿藻水、水体腥臭',
    hintEn: 'Cloudy bloom, green water, fishy odor',
    dotColor: '#d97706', // amber
    pinStyle: { top: '145px', left: '24px' },
    defaultPromptZh: '新开缸水体发白雾蒙蒙的，是硝化系统崩溃了吗？应该换水还是静养？',
    defaultPromptEn: 'Aquarium water turned cloudy and milky white. Has the cycle crashed?',
    topicIds: ['care_04', 'care_07', 'care_08'],
  },
  {
    id: 'livestock',
    zh: '鱼只白点 / 蹭缸 / 体表病症',
    en: 'Fish Health & White Spot',
    pinLabelZh: '🐟 鱼只白点 / 蹭缸',
    pinLabelEn: '🐟 Fish Health & White Spot',
    hintZh: '白点病、蹭缸甩身、夹尾缩鳍、烂鳍、腹水炸鳞、打斗伤',
    hintEn: 'Ich spots, flashing, clamped fins, fin rot, dropsy, fighting',
    dotColor: '#e11d48', // rose
    pinStyle: { top: '190px', right: '10px' },
    defaultPromptZh: '观赏鱼身上出现一粒粒小白点，而且频繁在沉木上蹭身体，该怎么下药治疗？',
    defaultPromptEn: 'My fish has small white dots and is flashing against decorations. How to treat Ich?',
    topicIds: ['care_10', 'care_15', 'care_22', 'care_11', 'care_13', 'care_18'],
  },
  {
    id: 'plants',
    zh: '水草发黄 / 藻类滋生',
    en: 'Plant Health & Algae',
    pinLabelZh: '🌿 水草发黄 / 藻类',
    pinLabelEn: '🌿 Plant Health & Algae',
    hintZh: '黄叶溶叶、黑毛藻、丝藻、缺肥、绿水',
    hintEn: 'Melting leaves, black beard algae, CO2 issue, green bloom',
    dotColor: '#16a34a', // emerald
    pinStyle: { top: '255px', right: '24px' },
    defaultPromptZh: '水草老叶发黄透明溶叶，叶边缘长黑毛藻，该怎么补充光照和肥料？',
    defaultPromptEn: 'Aquarium plant leaves turning yellow and growing black algae. How to fix?',
    topicIds: ['care_02', 'care_08', 'care_07', 'care_03'],
  },
  {
    id: 'substrate',
    zh: '底床水草泥 / 残饵沉积',
    en: 'Substrate & Waste',
    pinLabelZh: '🌱 底床水草泥 / 残饵沉积',
    pinLabelEn: '🌱 Substrate & Waste',
    hintZh: '残饵沉积、底床发黑、抽砂洗底',
    hintEn: 'Detritus buildup, anaerobic gas, gravel siphon',
    dotColor: '#78716c', // stone
    pinStyle: { bottom: '28px', left: '120px' },
    defaultPromptZh: '底砂缝隙里堆积了很多鱼粪和吃不完的残饵，每次换水该怎么用抽水管清理？',
    defaultPromptEn: 'How to properly gravel vacuum waste and uneaten food from the bottom?',
    topicIds: ['care_21', 'care_04'],
  },
] as const;

export type CareTankAreaId = (typeof careTankAreas)[number]['id'];

type Props = {
  isEn: boolean;
  topics: readonly CareTopic[];
  currentFishIds: readonly string[];
  onOpenTopic: (topicId: string, sourceId: string) => void;
  selectedAreaId?: string;
  onSelectArea?: (areaId: CareTankAreaId) => void;
  onOpenQa?: (prompt: string) => void;
};

export function CareTankGuideMap({
  isEn,
  topics,
  onOpenTopic,
  selectedAreaId,
  onSelectArea,
  onOpenQa,
}: Props) {
  const [internalActiveArea, setInternalActiveArea] = useState<CareTankAreaId>('water_body');
  const activeId = (selectedAreaId as CareTankAreaId) || internalActiveArea;
  const activeZone = careTankAreas.find(a => a.id === activeId) ?? careTankAreas[2];

  // Animation Refs
  const rip1Ref = useRef<SVGEllipseElement>(null);
  const rip2Ref = useRef<SVGEllipseElement>(null);
  const rip3Ref = useRef<SVGEllipseElement>(null);
  const rip4Ref = useRef<SVGEllipseElement>(null);
  const tetraRef = useRef<SVGGElement>(null);
  const cichlidRef = useRef<SVGGElement>(null);
  const coryRef = useRef<SVGGElement>(null);
  const b1Ref = useRef<SVGCircleElement>(null);
  const b2Ref = useRef<SVGCircleElement>(null);
  const b3Ref = useRef<SVGCircleElement>(null);
  const b4Ref = useRef<SVGCircleElement>(null);
  const leafRef = useRef<SVGPathElement>(null);

  // Serene, Meditative Living Simulation Loop (Ambient Floating, NOT Ping-Pong Running)
  useEffect(() => {
    let frameId: number;
    let t = 0;

    const animate = () => {
      t += 0.04; // Gentle, slow tranquil clock

      // 1. Concentric water ripples slowly expanding on 3/4 surface
      const ripples = [rip1Ref, rip2Ref, rip3Ref, rip4Ref];
      ripples.forEach((ref, index) => {
        if (!ref.current) return;
        const phase = (t * 0.2 + index * 0.25) % 1;
        const rx = 10 + phase * 65;
        const ry = 4 + phase * 22;
        const opacity = Math.max(0, 0.85 * (1 - phase));
        ref.current.setAttribute('rx', rx.toFixed(1));
        ref.current.setAttribute('ry', ry.toFixed(1));
        ref.current.setAttribute('opacity', opacity.toFixed(2));
      });

      // 2. Neon Tetra Fish: Calm midwater hovering with ambient buoyancy drift (NO rapid flipping!)
      if (tetraRef.current) {
        const tetraY = 175 + Math.sin(t * 0.8) * 3.5; // gentle ±3.5px vertical buoyancy
        const tetraX = 230 + Math.cos(t * 0.4) * 6;   // gentle ±6px horizontal slow drift
        tetraRef.current.setAttribute(
          'transform',
          `translate(${tetraX.toFixed(1)}, ${tetraY.toFixed(1)})`
        );
      }

      // 3. Orange Dwarf Cichlid: Peaceful patrolling near plants (NO flipping!)
      if (cichlidRef.current) {
        const cichlidY = 135 + Math.sin(t * 0.7 + 1.2) * 2.8;
        const cichlidX = 150 + Math.cos(t * 0.35) * 5;
        cichlidRef.current.setAttribute(
          'transform',
          `translate(${cichlidX.toFixed(1)}, ${cichlidY.toFixed(1)}) scale(0.95)`
        );
      }

      // 4. Panda Cory: Resting comfortably on substrate gravel (subtle micro-breath)
      if (coryRef.current) {
        const coryY = 275 + Math.sin(t * 1.1) * 1.2;
        const coryX = 250 + Math.sin(t * 0.25) * 2;
        coryRef.current.setAttribute(
          'transform',
          `translate(${coryX.toFixed(1)}, ${coryY.toFixed(1)}) scale(0.9)`
        );
      }

      // 5. Rising micro-bubbles from aerator
      const bubbles = [b1Ref, b2Ref, b3Ref, b4Ref];
      bubbles.forEach((ref, idx) => {
        if (!ref.current) return;
        const origY = 270 - idx * 45;
        let currY = (origY - t * 22) % 200;
        if (currY < 85) currY += 200;
        ref.current.setAttribute('cy', currY.toFixed(1));
      });

      // 6. Aquatic plant leaf gently swaying in current
      if (leafRef.current) {
        const leafSway = Math.sin(t * 0.6) * 4;
        leafRef.current.setAttribute(
          'd',
          `M85 270 Q ${90 + leafSway} 155, ${70 + leafSway * 1.2} 85 Q 83 145, 91 270`
        );
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const handleSelect = (id: CareTankAreaId) => {
    setInternalActiveArea(id);
    onSelectArea?.(id);
  };

  const matchingGuides = activeZone.topicIds
    .map(id => topics.find(t => t.id === id))
    .filter((t): t is CareTopic => Boolean(t));

  return (
    <div
      data-care-guide-map
      className="relative flex flex-col rounded-[20px] border border-neutral-200/90 bg-white p-3.5 shadow-sm"
      aria-label={isEn ? 'Interactive Japanese Watercolor Aquarium' : '日系手绘生态透视鱼缸'}
    >
      {/* Title Bar */}
      <div className="flex items-center justify-between pb-2.5 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-bold text-neutral-900">
            {isEn ? 'Aquarium Eco-Simulator' : '生态透视鱼缸'}
          </span>
          <span className="text-[11px] text-neutral-400">·</span>
          <span className="text-[11px] text-neutral-500 font-medium">
            {isEn ? 'Physical Diagnostic Pins' : '实体部件定位诊断'}
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2A5B6C] animate-pulse" />
          <span>{isEn ? 'Ambient' : '活体水景运转中'}</span>
        </div>
      </div>

      {/* 3/4 Isometric Aquarium Canvas Stage */}
      <div className="care-tank-stage-container relative mt-2.5 h-[270px] sm:h-[340px] w-full select-none overflow-hidden rounded-[14px] border border-neutral-200/80 bg-[#FAF9F6] flex items-center justify-center">
        {/* Subtle Washi Texture Pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(#d6d3c4 0.75px, transparent 0.75px)',
            backgroundSize: '12px 12px',
          }}
        />

        {/* Centered Isometric Stage Wrapper (Scales down cleanly on 358px mobile container so no right/left pins are clipped) */}
        <div className="care-tank-stage-wrapper relative mx-auto h-[340px] w-[430px] shrink-0 origin-center scale-[0.78] sm:scale-100">
          {/* Hand-drawn Watercolor Glass Tank Base */}
          <img
            src="/care-guides-handdrawn/care_tank_isometric_base.png"
            onError={handleUnavailableCareIllustration}            alt="3/4 Isometric Watercolor Aquarium"
            className="pointer-events-none absolute left-[45px] top-[15px] h-auto w-[340px]"
            loading="eager"
          />

          {/* Dynamic Serene 60FPS SVG Layer */}
          <svg
            className="pointer-events-none absolute left-[45px] top-[15px] z-10 h-[320px] w-[340px]"
            viewBox="0 0 420 395"
          >
            {/* Waterfall Shimmering Stream */}
            <g opacity="0.8">
              <path d="M78 40 L78 95" stroke="#38bdf8" strokeWidth="2.0" strokeLinecap="round" strokeDasharray="3 2" />
              <path d="M83 44 L83 92" stroke="#bae6fd" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M74 48 L74 90" stroke="#7dd3fc" strokeWidth="1.2" strokeLinecap="round" />
            </g>

            {/* Swaying Aquatic Plant Leaf */}
            <path
              ref={leafRef}
              d="M85 270 Q 90 155, 70 85 Q 83 145, 91 270"
              fill="#16a34a"
              opacity="0.75"
            />

            {/* Concentric Surface Ripples on 3/4 Ellipse */}
            <g transform="translate(180, 92)">
              <ellipse ref={rip1Ref} cx="0" cy="0" rx="10" ry="4" fill="none" stroke="#0284c7" strokeWidth="1.2" />
              <ellipse ref={rip2Ref} cx="0" cy="0" rx="25" ry="9" fill="none" stroke="#38bdf8" strokeWidth="1.0" />
              <ellipse ref={rip3Ref} cx="0" cy="0" rx="42" ry="15" fill="none" stroke="#7dd3fc" strokeWidth="0.8" />
              <ellipse ref={rip4Ref} cx="0" cy="0" rx="60" ry="21" fill="none" stroke="#bae6fd" strokeWidth="0.6" />
            </g>

            {/* Rising Aerator Micro-bubbles */}
            <g fill="#e0f2fe" opacity="0.85">
              <circle ref={b1Ref} cx="120" cy="235" r="2.0" />
              <circle ref={b2Ref} cx="123" cy="200" r="2.5" />
              <circle ref={b3Ref} cx="118" cy="165" r="1.6" />
              <circle ref={b4Ref} cx="121" cy="130" r="2.2" />
            </g>

            {/* Neon Tetra Fish (Hovering peacefully in Midwater) */}
            <g ref={tetraRef} transform="translate(230, 175)" stroke="#1e293b" strokeWidth="0.6">
              <path d="M0 10 C8 3, 28 4, 40 10 C28 16, 8 16, 0 10 Z" fill="#2563eb" />
              <path d="M8 12 C18 12, 28 11, 40 10 C28 14, 18 14, 8 12 Z" fill="#ef4444" />
              <path d="M38 10 L48 4 L44 10 L50 16 Z" fill="rgba(255,255,255,0.85)" />
              <circle cx="6" cy="9" r="1.2" fill="#ffffff" />
            </g>

            {/* Orange Dwarf Cichlid Fish (Peacefully near plants) */}
            <g ref={cichlidRef} transform="translate(145, 125)" stroke="#2b1a0e" strokeWidth="0.7">
              <path d="M0 12 C12 2, 38 2, 50 12 C38 22, 12 20, 0 12 Z" fill="#ea580c" />
              <path d="M14 6 Q 18 12, 14 18" stroke="#ffffff" strokeWidth="1" />
              <path d="M24 5 Q 28 12, 24 19" stroke="#ffffff" strokeWidth="1" />
              <path d="M10 4 L 16 -1 L 22 0 L 28 -1 L 34 2 L 40 6 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="0.6" />
              <path d="M48 12 L58 4 L53 12 L60 20 Z" fill="rgba(234,88,12,0.85)" />
              <circle cx="7" cy="10" r="1.5" fill="#ffffff" />
              <circle cx="7" cy="10" r="0.8" fill="#000000" />
            </g>

            {/* Panda Cory Catfish (Resting on Substrate Bottom) */}
            <g ref={coryRef} transform="translate(250, 275)" stroke="#1a202c" strokeWidth="0.7">
              <path d="M0 10 C6 3, 26 4, 36 10 C28 16, 6 15, 0 10 Z" fill="#fdfbf7" />
              <circle cx="8" cy="8" r="3.5" fill="#1e293b" />
              <circle cx="8" cy="8" r="1" fill="#ffffff" />
              <path d="M20 5 C25 5, 28 7, 26 11 Z" fill="#1e293b" />
              <path d="M2 11 Q -3 15, -6 14" stroke="#1e293b" strokeWidth="0.8" fill="none" />
              <path d="M34 10 L44 4 L40 10 L45 16 Z" fill="rgba(253,251,247,0.9)" />
            </g>
          </svg>

          {/* Minimalist Japanese Callout Pins (Clean White Pill with Neutral / Slate Tone) */}
          {careTankAreas.map(zone => {
            const isSelected = activeId === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                data-care-pin={zone.id}
                onClick={() => handleSelect(zone.id)}
                style={zone.pinStyle}
                className={`group absolute z-30 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1E3F4B] text-white border border-[#1E3F4B] shadow-md scale-105'
                    : 'bg-white/95 text-neutral-800 border border-neutral-200/90 shadow-sm hover:border-neutral-400 hover:bg-white'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: isSelected ? '#ffffff' : zone.dotColor }}
                />
                <span className="whitespace-nowrap tracking-tight">
                  {isEn ? zone.pinLabelEn : zone.pinLabelZh}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Area Diagnostics & Fast Actions */}
      <div className="mt-3 rounded-[16px] border border-neutral-200/90 bg-neutral-50/80 p-3 shadow-2xs">
        {/* Header: Area Title & Count */}
        <div className="flex items-center justify-between gap-2 border-b border-neutral-200/70 pb-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: activeZone.dotColor }}
            />
            <h3 className="text-[13px] font-bold text-neutral-900 tracking-tight">
              {isEn ? activeZone.en : activeZone.zh}
            </h3>
            <span className="rounded-full bg-neutral-200/70 px-1.5 py-0.5 text-[10px] font-medium text-neutral-600 tabular-nums">
              {matchingGuides.length} {isEn ? 'guides' : '篇相关'}
            </span>
          </div>
        </div>

        {/* 方案 3: 焦点画廊 / 完整海报画廊 (896:1200 原生比例零裁切，横滑浏览) */}
        <div className="mt-3 flex flex-col gap-3">
          {/* AI 智能快诊条 */}
          {onOpenQa && (
            <div className="rounded-[16px] border border-sky-200/80 bg-gradient-to-r from-sky-50 via-cyan-50/60 to-blue-50 p-2.5 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-500 text-white shadow-xs text-xs font-bold">
                    ✨
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12px] font-bold text-sky-950">
                        {isEn ? 'Aqua AI Diagnostic' : 'Aqua AI 智能快诊'}
                      </span>
                      <span className="rounded bg-sky-200/70 px-1 py-0.2 text-[9px] font-bold text-sky-800">
                        {isEn ? 'Instant' : '秒级诊断'}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-sky-700/90 truncate mt-0.5">
                      {isEn ? 'Input abnormal symptoms or odor to simulate root cause' : '输入异状或气味，5秒推演硝化与水体失衡原因'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenQa(isEn ? activeZone.defaultPromptEn : activeZone.defaultPromptZh)}
                  className="shrink-0 rounded-full bg-[#1E3F4B] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs hover:bg-[#2A5766] active:scale-95 transition-all cursor-pointer"
                >
                  {isEn ? 'Ask AI →' : '立即问诊 →'}
                </button>
              </div>
            </div>
          )}

          {/* 横向无损大画廊 (零裁切原生画幅海报流，单手丝滑横滑查看) */}
          <div className="mt-0.5">
            <div className="flex items-center justify-between mb-2 px-0.5">
              <span className="text-[12px] font-bold text-slate-800">
                {isEn ? 'Full-size Visual Care Posters' : '完整海报画廊 (零裁切)'}
              </span>
              <span className="text-[10.5px] text-slate-400 font-medium">
                {isEn ? `Scroll horizontally (${matchingGuides.length})` : `横滑查看 (${matchingGuides.length} 篇)`}
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 pt-1 -mx-0.5 px-0.5 snap-x">
              {matchingGuides.map(guide => {
                const meta = CARE_SHORT_META[guide.id];
                const title = isEn ? (meta?.shortEn || guide.titleEn || guide.title) : (meta?.shortZh || guide.title);
                const keyAction = isEn ? (meta?.actionEn || 'Prompt diagnosis') : (meta?.actionZh || '对症处置');
                const urgency = guide.urgency || '尽快处理';
                const isHighPriority = urgency === '高优先级';
                const isUrgent = urgency === '尽快处理';

                return (
                  <button
                    key={guide.id}
                    type="button"
                    onClick={() => onOpenTopic(guide.id, `care-isometric-${guide.id}`)}
                    className="w-40 sm:w-48 shrink-0 flex flex-col overflow-hidden rounded-[18px] border border-slate-200/90 bg-white text-left shadow-2xs snap-start hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
                  >
                    {/* 严格按 896:1200 真实封面比例完整展示，零裁切 */}
                    <div className="relative w-full aspect-[896/1200] overflow-hidden bg-slate-50">
                      <img
                        src={guide.imageUrl}
                        onError={handleUnavailableCareIllustration}                        alt={title}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-102"
                        loading="lazy"
                      />
                      <div className="absolute top-2 left-2 rounded-full bg-black/60 backdrop-blur-md border border-white/20 px-2 py-0.5 text-[9px] font-bold text-amber-300 shadow-xs">
                        {isHighPriority ? '● P0 致命' : isUrgent ? '● P1 尽快' : '● P2 护理'}
                      </div>
                    </div>

                    {/* 底部精炼信息 */}
                    <div className="p-2.5 flex flex-col flex-1 justify-between bg-white border-t border-slate-100">
                      <div>
                        <h4 className="text-[12.5px] font-bold text-slate-900 leading-snug line-clamp-1 group-hover:text-[#1E3F4B]">
                          {title}
                        </h4>
                        <div className="mt-1 inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-100/70 truncate max-w-full">
                          {isEn ? keyAction : `对策：${keyAction}`}
                        </div>
                      </div>
                      <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <span>3 步急救操作</span>
                        <span className="text-[#1E3F4B] font-bold group-hover:translate-x-0.5 transition-transform">
                          详情 →
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
