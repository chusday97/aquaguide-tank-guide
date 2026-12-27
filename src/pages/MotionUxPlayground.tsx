import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';

/* ============================================================================
   1. Motion Primitives — SlidingNumber (digit-by-digit spring roll)
   ============================================================================ */
function SlidingDigit({ digit }: { digit: string }) {
  const num = Number(digit);
  if (Number.isNaN(num)) {
    return <span className="inline-block">{digit}</span>;
  }
  return (
    <span className="relative inline-flex h-[1.15em] w-[0.64em] overflow-hidden align-baseline">
      <motion.span
        animate={{ y: `${-num * 10}%` }}
        transition={{ type: 'spring', stiffness: 280, damping: 26, mass: 0.7 }}
        className="flex flex-col leading-[1.15em]"
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="flex h-[1.15em] items-center justify-center">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

function SlidingNumber({ value, className = '' }: { value: string; className?: string }) {
  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      {value.split('').map((ch, i) => (
        <SlidingDigit key={`${i}-${ch === '.' ? 'dot' : 'd'}`} digit={ch} />
      ))}
    </span>
  );
}

/* ============================================================================
   2. Cult UI — FamilyDrawer (fluid height-morphing + blur crossfade)
   ============================================================================ */
function FamilyDrawerDemo() {
  const [view, setView] = useState<'size' | 'params' | 'equip'>('size');
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | 'auto'>('auto');

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setHeight(entry.contentRect.height);
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);

  return (
    <div className="flex flex-col justify-between rounded-[26px] bg-gradient-to-b from-white via-[#FAFDFE] to-[#F2F7FA] p-6 ring-1 ring-[#162A33]/[0.07] shadow-[0_24px_56px_-24px_rgba(22,42,51,0.16)]">
      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="font-serif text-[16px] font-semibold text-[#162A33]">1. Cult UI · Family Drawer</h3>
          <span className="text-[11px] text-[#0369A1]">液态高度自适应</span>
        </div>
        <p className="mt-1 text-[11.5px] text-[#7A9197]">点击下方 3 个标签，观察外框高度像液体一样丝滑伸缩，内部柔和去模糊过渡。</p>

        {/* Tabs */}
        <div className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#162A33]/[0.05] p-1">
          {[
            { id: 'size', label: '尺寸（短）' },
            { id: 'params', label: '水质参数（中）' },
            { id: 'equip', label: '设备清单（高）' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id as any)}
              className={`relative !h-7 !min-h-0 rounded-full px-3 text-[11.5px] transition-colors cursor-pointer ${
                view === t.id ? 'font-medium text-white' : 'text-[#536A74] hover:text-[#162A33]'
              }`}
            >
              {view === t.id && (
                <motion.span
                  layoutId="lab-family-tab"
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#162A33]"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Morphing height container */}
        <motion.div
          animate={{ height }}
          transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          className="mt-4 overflow-hidden rounded-[20px] bg-white ring-1 ring-[#162A33]/[0.06] shadow-xs"
        >
          <div ref={contentRef} className="p-4">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={view}
                initial={{ opacity: 0, filter: 'blur(4px)', y: 6 }}
                animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                exit={{ opacity: 0, filter: 'blur(4px)', y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {view === 'size' && (
                  <div className="flex items-baseline justify-between py-1">
                    <span className="text-[12.5px] text-[#536A74]">60 × 30 × 35 cm</span>
                    <span className="text-[24px] font-extralight text-[#162A33]">54 L</span>
                  </div>
                )}
                {view === 'params' && (
                  <div className="space-y-2.5 text-[12px] text-[#536A74]">
                    <div className="flex justify-between border-b border-[#162A33]/[0.06] pb-2">
                      <span>水体类型</span>
                      <span className="font-medium text-[#162A33]">淡水 · 热带鱼</span>
                    </div>
                    <div className="flex justify-between border-b border-[#162A33]/[0.06] pb-2">
                      <span>目标水温</span>
                      <span className="font-medium text-[#162A33]">25.0 °C</span>
                    </div>
                    <div className="flex justify-between">
                      <span>酸碱度 pH</span>
                      <span className="font-medium text-[#162A33]">7.0 · 中性</span>
                    </div>
                  </div>
                )}
                {view === 'equip' && (
                  <div className="space-y-2.5 text-[12px] text-[#536A74]">
                    {['壁挂瀑布过滤 · 运转中', '100W 变频加热棒 · 25°C', '全光谱水草灯 · 定时 8h', '静音气泵 · 夜间低噪', '底砂 · 溪流细沙'].map((item) => (
                      <div key={item} className="flex items-center gap-2 border-b border-[#162A33]/[0.05] pb-2 last:border-0 last:pb-0">
                        <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                        <span className="text-[#162A33]">{item}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

/* ============================================================================
   3. Motion Primitives — SlidingNumber Demo
   ============================================================================ */
function SlidingNumberDemo() {
  const [liters, setLiters] = useState(54);
  const [temp, setTemp] = useState(25.1);

  return (
    <div className="flex flex-col justify-between rounded-[26px] bg-gradient-to-b from-white via-[#FAFDFE] to-[#F2F7FA] p-6 ring-1 ring-[#162A33]/[0.07] shadow-[0_24px_56px_-24px_rgba(22,42,51,0.16)]">
      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="font-serif text-[16px] font-semibold text-[#162A33]">2. Motion Primitives · Sliding Number</h3>
          <span className="text-[11px] text-[#0369A1]">机械表盘滚动数字</span>
        </div>
        <p className="mt-1 text-[11.5px] text-[#7A9197]">点下方预设或 − / +，看数字像精密仪表一样逐位弹簧翻滚。</p>

        <div className="mt-6 flex items-baseline justify-between border-b border-[#162A33]/[0.07] pb-5">
          <div>
            <div className="text-[10.5px] text-[#92A6B0]">估算实际水量</div>
            <div className="mt-1 flex items-baseline gap-1 text-[40px] font-extralight leading-none text-[#162A33]">
              <SlidingNumber value={String(liters)} />
              <span className="text-[15px] text-[#92A6B0]">L</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[20, 34, 54, 90, 128].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setLiters(v)}
                className={`!h-7 !min-h-0 rounded-full px-2.5 text-[11.5px] tabular-nums transition-colors cursor-pointer ${
                  liters === v ? 'bg-[#162A33] text-white' : 'text-[#536A74] hover:bg-[#162A33]/[0.06]'
                }`}
              >
                {v}L
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <div>
            <div className="text-[10.5px] text-[#92A6B0]">实测水温</div>
            <div className="mt-1 flex items-baseline gap-1 text-[34px] font-extralight leading-none text-[#162A33]">
              <SlidingNumber value={temp.toFixed(1)} />
              <span className="text-[14px] text-[#92A6B0]">°C</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setTemp((t) => Math.max(18, Math.round((t - 0.5) * 10) / 10))}
              className="!h-9 !w-9 !min-h-0 rounded-full bg-white text-[16px] text-[#162A33] ring-1 ring-[#162A33]/10 hover:bg-[#162A33] hover:text-white active:scale-90 transition-all cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setTemp((t) => Math.min(32, Math.round((t + 0.5) * 10) / 10))}
              className="!h-9 !w-9 !min-h-0 rounded-full bg-white text-[16px] text-[#162A33] ring-1 ring-[#162A33]/10 hover:bg-[#162A33] hover:text-white active:scale-90 transition-all cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   4. React Bits — Elastic Slider + Magnetic Button
   ============================================================================ */
function MagneticButton({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18 });
  const sy = useSpring(y, { stiffness: 260, damping: 18 });

  return (
    <motion.button
      ref={ref}
      type="button"
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((e.clientX - (rect.left + rect.width / 2)) * 0.28);
        y.set((e.clientY - (rect.top + rect.height / 2)) * 0.28);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.94 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

function ElasticAndMagneticDemo() {
  const [val, setVal] = useState(25);
  const trackRef = useRef<HTMLDivElement>(null);
  const overflow = useMotionValue(0);
  const springOverflow = useSpring(overflow, { stiffness: 360, damping: 22 });
  const scaleX = useTransform(springOverflow, [-40, 0, 40], [1.06, 1, 1.06]);
  const translateX = useTransform(springOverflow, [-40, 0, 40], [-8, 0, 8]);
  const dragging = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return;
    const raw = (clientX - rect.left) / rect.width;
    if (raw < 0) {
      overflow.set(Math.max(-40, (clientX - rect.left) * 0.35));
      setVal(18);
    } else if (raw > 1) {
      overflow.set(Math.min(40, (clientX - rect.right) * 0.35));
      setVal(32);
    } else {
      overflow.set(0);
      setVal(Math.round((18 + raw * 14) * 2) / 2);
    }
  };

  return (
    <div className="flex flex-col justify-between rounded-[26px] bg-gradient-to-b from-white via-[#FAFDFE] to-[#F2F7FA] p-6 ring-1 ring-[#162A33]/[0.07] shadow-[0_24px_56px_-24px_rgba(22,42,51,0.16)]">
      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="font-serif text-[16px] font-semibold text-[#162A33]">3. React Bits · Elastic Slider & Magnetic</h3>
          <span className="text-[11px] text-[#0369A1]">橡皮筋滑尺 + 磁吸跟手</span>
        </div>
        <p className="mt-1 text-[11.5px] text-[#7A9197]">按住滑条往左右尽头拉，感受橡皮筋阻尼拉伸；鼠标悬停下方按钮感受磁吸跟手。</p>

        {/* Elastic Slider */}
        <div className="mt-7 select-none">
          <div className="mb-3 flex items-baseline justify-between">
            <span className="text-[11px] text-[#92A6B0]">拖动调节水温（拉过两端会弹性拉伸）</span>
            <span className="text-[20px] font-light text-[#162A33] tabular-nums">{val.toFixed(1)} °C</span>
          </div>
          <motion.div
            ref={trackRef}
            style={{ scaleX, x: translateX }}
            onPointerDown={(e) => {
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!dragging.current) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              dragging.current = false;
              overflow.set(0);
            }}
            className="relative flex h-9 cursor-ew-resize items-center rounded-full bg-[#162A33]/[0.06] px-1.5"
          >
            <div
              className="h-6 rounded-full bg-gradient-to-r from-[#7DD3FC] to-[#162A33] transition-[width] duration-75"
              style={{ width: `${Math.max(8, ((val - 18) / 14) * 100)}%` }}
            />
          </motion.div>
        </div>

        {/* Magnetic Buttons */}
        <div className="mt-8 flex items-center gap-4">
          <MagneticButton className="!h-10 !min-h-0 rounded-full bg-[#162A33] px-5 text-[12.5px] font-medium text-white shadow-[0_12px_24px_-10px_rgba(22,42,51,0.5)] cursor-pointer">
            磁吸主按钮 · 悬停试试
          </MagneticButton>
          <MagneticButton className="!h-10 !min-h-0 rounded-full bg-white px-5 text-[12.5px] font-medium text-[#162A33] ring-1 ring-[#162A33]/12 shadow-xs cursor-pointer">
            换水打卡
          </MagneticButton>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   5. Motion Primitives Animated Background + React Bits Staggered List
   ============================================================================ */
const SAMPLE_SETS = {
  small: [
    { id: '1', name: '红绿灯', sub: '20–26°C · 群游', badge: '温和' },
    { id: '2', name: '白子红白孔雀', sub: '22–28°C · 上层', badge: '易养' },
    { id: '3', name: '熊猫鼠鱼', sub: '22–26°C · 底层', badge: '除残饵' },
    { id: '4', name: '黑壳虾', sub: '18–26°C · 除藻', badge: '工具生物' },
  ],
  algae: [
    { id: '5', name: '小精灵鱼', sub: '22–26°C · 啃褐藻', badge: '温和' },
    { id: '6', name: '大和藻虾', sub: '18–26°C · 除丝藻', badge: '高效' },
    { id: '7', name: '斑马螺', sub: '20–28°C · 刮缸壁', badge: '不爆缸' },
    { id: '8', name: '黑线飞狐', sub: '22–26°C · 除黑毛藻', badge: '活跃' },
  ],
};

function AnimatedHoverAndStaggerDemo() {
  const [tab, setTab] = useState<'small' | 'algae'>('small');
  const [hovered, setHovered] = useState<string | null>(null);
  const items = SAMPLE_SETS[tab];

  return (
    <div className="flex flex-col justify-between rounded-[26px] bg-gradient-to-b from-white via-[#FAFDFE] to-[#F2F7FA] p-6 ring-1 ring-[#162A33]/[0.07] shadow-[0_24px_56px_-24px_rgba(22,42,51,0.16)]">
      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="font-serif text-[16px] font-semibold text-[#162A33]">4. 共享悬停光晕 + 错落涟漪入场</h3>
          <span className="text-[11px] text-[#0369A1]">图鉴 / 百科卡片手感</span>
        </div>
        <p className="mt-1 text-[11.5px] text-[#7A9197]">鼠标在 4 张卡片间移动看共享光晕丝滑游走；点切换筛选看卡片错落浮现。</p>

        <div className="mt-4 flex items-center gap-4 border-b border-[#162A33]/[0.07] pb-2 text-[12px]">
          <button
            type="button"
            onClick={() => setTab('small')}
            className={`!h-auto !min-h-0 pb-1 cursor-pointer ${tab === 'small' ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]' : 'text-[#92A6B0]'}`}
          >
            小缸新手鱼
          </button>
          <button
            type="button"
            onClick={() => setTab('algae')}
            className={`!h-auto !min-h-0 pb-1 cursor-pointer ${tab === 'algae' ? 'border-b-[1.5px] border-[#0EA5E9] font-medium text-[#162A33]' : 'text-[#92A6B0]'}`}
          >
            除藻工具生物
          </button>
        </div>

        <div
          className="mt-4 grid grid-cols-2 gap-2.5"
          onMouseLeave={() => setHovered(null)}
        >
          {items.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
              onMouseEnter={() => setHovered(item.id)}
              className="relative rounded-[16px] p-3.5 cursor-pointer"
            >
              {hovered === item.id && (
                <motion.span
                  layoutId="lab-hover-glow"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-[16px] bg-sky-50/90 ring-1 ring-sky-200/80"
                />
              )}
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-medium text-[#162A33]">{item.name}</span>
                  <span className="text-[10px] text-[#0369A1]">{item.badge}</span>
                </div>
                <div className="mt-1 text-[11px] text-[#7A9197]">{item.sub}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function MotionUxPlayground() {
  return (
    <div className="min-h-dvh bg-gradient-to-br from-[#EDF3F6] to-[#E2ECF1] px-5 py-8 md:px-10">
      <div className="mx-auto max-w-[1040px]">
        <div className="mb-7 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="font-serif text-[22px] font-bold tracking-wide text-[#162A33]">
              AquaGuide 动效手感实验室
            </h1>
            <p className="mt-1 text-[12.5px] text-[#536A74]">
              亲手点、拖、悬停体验这 4 种标志性微交互——挑出你觉得真正“高级好用”的，再正式装进产品。
            </p>
          </div>
          <a
            href="/aquarium"
            className="inline-flex h-8 items-center rounded-full bg-[#162A33] px-4 text-[12px] font-medium text-white hover:bg-[#102128]"
          >
            ← 返回我的鱼缸
          </a>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <FamilyDrawerDemo />
          <SlidingNumberDemo />
          <ElasticAndMagneticDemo />
          <AnimatedHoverAndStaggerDemo />
        </div>
      </div>
    </div>
  );
}
