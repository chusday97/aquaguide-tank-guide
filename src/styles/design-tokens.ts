/**
 * AquaGuide 全站设计系统令牌 (Design Tokens) - 风格三：水层景深画卷 · 透明去底悬浮态
 * 供 4 大核心子页面 (Aquarium / Encyclopedia / CareEncyclopedia / CollectionHub) 统一消费
 */

export const DESIGN_TOKENS = {
  // 容器网格与安全距离规范
  container: {
    maxWidth: 'max-w-6xl',
    padding: 'px-3 sm:px-6 md:px-8',
    bottomSpacing: 'pb-28 sm:pb-32',
    topSpacing: 'pt-1 sm:pt-2 md:pt-4',
  },

  // 顶栏排版规范
  header: {
    desktop: {
      title: 'font-serif text-[28px] sm:text-[34px] md:text-[38px] font-bold tracking-tight text-slate-900 leading-tight',
      subtitle: 'mt-1.5 text-[13px] md:text-[14px] font-medium leading-relaxed text-slate-600',
    },
    mobile: {
      bar: 'sticky top-0 z-40 flex items-center justify-between gap-2 bg-bg/95 backdrop-blur-md py-1.5 mb-2 w-full',
      iconContainer: 'flex h-6.5 w-6.5 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-800',
      title: 'font-serif text-[16px] sm:text-[18px] font-bold text-slate-900 tracking-tight whitespace-nowrap',
      badge: 'font-mono rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700 border border-slate-200/80',
    },
  },

  // 风格三核心色彩与表面
  style3: {
    lakeSlate: '#1E3F4B',
    lakeSlateHover: '#162F38',
    lakeTeal: '#2A5B6C',
    depthCanvasBg: 'bg-gradient-to-b from-[#F4F7F8] via-[#EBF1F3] to-[#EDEAE2]',
    floatingPlate: 'bg-white/85 backdrop-blur-md border border-white/95 shadow-[0_12px_36px_rgba(22,34,40,0.06)] rounded-[24px]',
    frostedCard: 'bg-white/90 backdrop-blur-sm border border-slate-200/70 shadow-[0_4px_16px_rgba(22,34,40,0.04)]',
    pillActive: 'bg-[#1E3F4B] text-white shadow-xs',
    pillInactive: 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900 border border-slate-200/60',
  },

  // 交互热区与动效阈值
  interaction: {
    scrollStickyThreshold: 180,
    minTouchTarget: 'min-h-[36px] min-w-[36px]',
  },
} as const;
