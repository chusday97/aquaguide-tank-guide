export type PrimaryHubKey = 'aquarium' | 'compatibility' | 'encyclopedia' | 'care' | 'collection' | 'diagnosis';

export interface PrimaryHubInfo {
  key: PrimaryHubKey;
  path: string;
  label: { zh: string; en: string };
}

export const PRIMARY_HUBS: Record<PrimaryHubKey, PrimaryHubInfo> = {
  aquarium: { key: 'aquarium', path: '/', label: { zh: '鱼缸总览', en: 'Aquarium' } },
  compatibility: { key: 'compatibility', path: '/compatibility', label: { zh: '混养测算', en: 'Compatibility' } },
  encyclopedia: { key: 'encyclopedia', path: '/encyclopedia', label: { zh: '物种图鉴', en: 'Encyclopedia' } },
  care: { key: 'care', path: '/care', label: { zh: '养护指南', en: 'Care Guidance' } },
  collection: { key: 'collection', path: '/collection', label: { zh: '我的水族册', en: 'Collection' } },
  diagnosis: { key: 'diagnosis', path: '/diagnosis', label: { zh: '鱼病自诊', en: 'Diagnosis' } },
};

export function resolvePrimaryHub(pathname: string): PrimaryHubInfo {
  if (pathname.startsWith('/compatibility')) return PRIMARY_HUBS.compatibility;
  if (pathname.startsWith('/encyclopedia')) return PRIMARY_HUBS.encyclopedia;
  if (pathname.startsWith('/care')) return PRIMARY_HUBS.care;
  if (pathname.startsWith('/collection')) return PRIMARY_HUBS.collection;
  if (pathname.startsWith('/diagnosis')) return PRIMARY_HUBS.diagnosis;
  return PRIMARY_HUBS.aquarium;
}

export function isPrimaryHubPath(pathname: string): boolean {
  return pathname === '/aquarium' || Object.values(PRIMARY_HUBS).some(hub => hub.path === pathname);
}

export interface NavigationEntry {
  pathname: string;
  search: string;
  fullPath: string;
  title?: string;
  timestamp: number;
}

const STORAGE_KEY = 'aquaguide_nav_stack_v1';

export class NavigationStack {
  private stack: NavigationEntry[] = [];
  private maxDepth: number = 30;

  constructor(initialEntries?: NavigationEntry[]) {
    if (initialEntries && initialEntries.length > 0) {
      this.stack = [...initialEntries];
    }
  }

  /**
   * 记录一次页面导航访问 (自动去环、防死循环、同页面参数更新)
   */
  public record(pathname: string, search: string = '', title?: string): void {
    const fullPath = `${pathname}${search}`;
    const now = Date.now();

    if (this.stack.length === 0) {
      this.stack.push({ pathname, search, fullPath, title, timestamp: now });
      return;
    }

    const currentTop = this.stack[this.stack.length - 1];
    // A successful settings-save resumes an existing comparison, not a new
    // forward task. Remove the temporary editor from the custom Back stack.
    if (pathname === '/compatibility' && this.stack.length >= 2) {
      const params = new URLSearchParams(search);
      const editor = new URLSearchParams(currentTop.search);
      const prior = this.stack[this.stack.length - 2];
      const priorTank = new URLSearchParams(prior.search).get('tank');
      if (params.get('source') === 'tank-settings-return'
          && currentTop.pathname === '/aquarium'
          && editor.get('returnTo') === fullPath
          && editor.get('tank') === params.get('tank')
          && prior.pathname === '/compatibility'
          && priorTank === params.get('tank')) {
        this.stack.pop();
        this.stack[this.stack.length - 1] = { pathname, search, fullPath, title, timestamp: now };
        return;
      }
    }


    // 1. 完全相同路径，忽略重复压栈
    if (currentTop.fullPath === fullPath) {
      return;
    }

    // 2. 连续往返识别 (Ping-Pong Navigation): 例如从 A -> B，用户点击返回或进入 A，自动安全回退
    if (this.stack.length >= 2 && this.stack[this.stack.length - 2].fullPath === fullPath) {
      this.stack.pop();
      return;
    }

    // 3. 同一板块内连续深入 (Entity / Sub-view Navigation):
    // 若 pathname 相同，但核心实体/任务参数 (species, topic, item, tank, problem, mode) 变化，说明是连续进入的下级实体，必须正常压栈
    const hasMeaningfulParamChange = () => {
      const prevParams = new URLSearchParams(currentTop.search);
      const nextParams = new URLSearchParams(search);
      const keyParams = ['species', 'topic', 'item', 'tank', 'problem', 'mode', 'action', 'source'];
      return keyParams.some(key => prevParams.get(key) !== nextParams.get(key));
    };

    if (currentTop.pathname === pathname && !hasMeaningfulParamChange()) {
      // 纯粹的同实体无语义参数微调，原地更新栈顶
      this.stack[this.stack.length - 1] = { pathname, search, fullPath, title, timestamp: now };
      return;
    }

    // 4. 连续压栈记录 (保留完整钻取历史)
    this.stack.push({ pathname, search, fullPath, title, timestamp: now });
    if (this.stack.length > this.maxDepth) {
      this.stack.shift();
    }
  }

  /**
   * 计算安全返回目标与归属主干
   */
  public resolveBackTarget(currentPathname: string, currentSearch: string = ''): {
    backPath: string;
    primaryHub: PrimaryHubInfo;
    previousHub: PrimaryHubInfo | null;
    hasHistory: boolean;
    canGoBack: boolean;
    isPrimaryHub: boolean;
  } {
    const hub = resolvePrimaryHub(currentPathname);
    const isPrimary = isPrimaryHubPath(currentPathname) && currentSearch === '';

    // 若栈深小于等于 1（如外部直接打开或刚进应用）
    if (this.stack.length <= 1) {
      const fallback = currentPathname === hub.path ? '/' : hub.path;
      return {
        backPath: fallback,
        primaryHub: hub,
        previousHub: null,
        hasHistory: false,
        canGoBack: currentPathname !== '/',
        isPrimaryHub: isPrimary,
      };
    }

    // 获取上一跳（去环后的有效上一项）
    const previousEntry = this.stack[this.stack.length - 2];
    return {
      backPath: previousEntry.fullPath,
      primaryHub: hub,
      previousHub: resolvePrimaryHub(previousEntry.pathname),
      hasHistory: true,
      canGoBack: true,
      isPrimaryHub: isPrimary,
    };
  }

  /**
   * 执行后退（出栈并返回目标路径）
   */
  public pop(): string | null {
    if (this.stack.length <= 1) return null;
    this.stack.pop();
    const target = this.stack[this.stack.length - 1];
    return target.fullPath;
  }

  public getEntries(): NavigationEntry[] {
    return [...this.stack];
  }

  public clear(): void {
    this.stack = [];
  }
}

// ─── 全局单例与轻量 Session 恢复 ───
const loadFromStorage = (): NavigationEntry[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveToStorage = (entries: NavigationEntry[]) => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore quota errors
  }
};

export const navigationStack = new NavigationStack(loadFromStorage());

export function recordNavigation(pathname: string, search: string = '', title?: string): void {
  navigationStack.record(pathname, search, title);
  saveToStorage(navigationStack.getEntries());
}

export function getNavigationBackTarget(pathname: string, search: string = '') {
  return navigationStack.resolveBackTarget(pathname, search);
}

export function popNavigation(): string | null {
  const target = navigationStack.pop();
  saveToStorage(navigationStack.getEntries());
  return target;
}
