import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { hydratePublishedContentCatalog } from './data/runtimeContentCatalog';
import { hydrateReviewedCompatibilityEvidence } from './data/runtimeCompatibilityEvidence';
import { getLocalAdminSafetySnapshot, getLocalAdminStartupRecoveryGuidance, hydrateLocalAdminFileStores, restoreLocalAdminBackup } from './services/admin/local-file-persistence';
import { AquaGuideApiError } from './services/api/api-client';
import './services/navigation/history-navigation-guard.service';
import './index.css';
import './styles/aquarium-stage-layout-v4.css';
import './styles/immersive-detail-layout-v5.css';
import { configureSessionAnalyticsDelivery, setSessionAnalyticsSink, initializeSessionAnalytics } from './services/analytics/session-events.service';
import { getSafeAnalyticsReadinessSummary, resolveAnalyticsRuntimeConfig } from './services/analytics/analytics-readiness.service';

const isSyntheticTest = typeof window !== 'undefined' && window.location.search.includes('synthetic_test=1');
const analyticsConfig = resolveAnalyticsRuntimeConfig({
  projectKey: import.meta.env.VITE_POSTHOG_KEY,
  host: import.meta.env.VITE_POSTHOG_HOST,
  syntheticTest: isSyntheticTest,
});

if (import.meta.env.PROD && !isSyntheticTest && analyticsConfig.readiness.status !== 'ready') {
  console.warn('[analytics-readiness]', getSafeAnalyticsReadinessSummary(analyticsConfig));
}

// Queue the existing allowlisted events during startup, then load telemetry
// after the application is ready. Never block catalog/authority reads.
const initialAnalyticsParams = new URLSearchParams(window.location.search);
configureSessionAnalyticsDelivery(analyticsConfig.enabled);
const startDeferredAnalytics = () => {
  if (!analyticsConfig.enabled) return;
  const load = () => {
    void import('posthog-js').then(({ default: posthog }) => {
      posthog.init(analyticsConfig.key, {
        api_host: analyticsConfig.host,
        autocapture: false,
        capture_pageview: false,
        loaded: (ph) => {
          if (initialAnalyticsParams.get('synthetic_test') === '1') {
            ph.register({
              is_synthetic: true,
              traffic_type: 'synthetic',
              test_run_id: initialAnalyticsParams.get('test_run_id') || 'local_test',
              persona_id: initialAnalyticsParams.get('persona_id') || 'unknown',
              scenario_id: initialAnalyticsParams.get('scenario_id') || 'unknown',
              test_version: initialAnalyticsParams.get('test_version') || '1.0.0',
            });
          }
          setSessionAnalyticsSink(({ name, properties, occurredAt }) =>
            ph.capture(name, properties, { timestamp: new Date(occurredAt) }));
        },
      });
    }).catch(() => configureSessionAnalyticsDelivery(false));
  };
  if (typeof window.requestIdleCallback === 'function') {
    window.requestIdleCallback(load, { timeout: 2000 });
  } else {
    window.setTimeout(load, 1000);
  }
};

initializeSessionAnalytics();

const startApplication = async () => {
  await hydrateLocalAdminFileStores();
  await Promise.all([hydratePublishedContentCatalog(), hydrateReviewedCompatibilityEvidence()]);
  const { default: App } = await import('./App.tsx');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  startDeferredAnalytics();
};

void startApplication().catch(async error => {
  const root = document.getElementById('root');
  if (!root) return;
  const message = error instanceof Error ? error.message : 'Local Admin 启动失败。';
  const guidance = getLocalAdminStartupRecoveryGuidance(error);
  const safe = (value: string) => value.replace(/[<>&"']/g, '');
  const integrityFailure = error instanceof AquaGuideApiError && error.code === 'INTEGRITY_FAILED';
  const safety = integrityFailure ? await getLocalAdminSafetySnapshot().catch(() => null) : null;
  const latestHealthyBackup = safety?.backups[0] ?? null;
  const recoveryAction = integrityFailure
    ? latestHealthyBackup
      ? '<button type="button" data-testid="local-admin-restore-latest" style="margin-top:12px;padding:10px 14px;border:1px solid #222;border-radius:8px;background:#fff;cursor:pointer">恢复最近健康备份</button><p data-testid="local-admin-restore-status" style="line-height:1.6;color:#666"></p>'
      : '<p style="line-height:1.7;color:#666">没有找到可用的健康 backup；请先人工检查 Local File root，问题解决前不要继续写入。</p>'
    : '';
  root.innerHTML = `<main style="max-width:720px;margin:80px auto;padding:24px;font-family:system-ui,sans-serif"><h1 style="font-size:24px;margin:0 0 12px">Local Admin 未启动</h1><p style="line-height:1.7">${safe(message)}</p><p style="line-height:1.7;color:#666">Durable Local File Mode 已 fail-closed；不会自动退回为看似已保存的 browser-only 模式。</p><p style="line-height:1.7"><strong>处理：</strong>${safe(guidance)}</p>${recoveryAction}</main>`;
  if (latestHealthyBackup) {
    const button = root.querySelector<HTMLButtonElement>('[data-testid="local-admin-restore-latest"]');
    const status = root.querySelector<HTMLElement>('[data-testid="local-admin-restore-status"]');
    button?.addEventListener('click', async () => {
      button.disabled = true;
      if (status) status.textContent = `正在恢复 ${latestHealthyBackup.id}…`;
      try {
        await restoreLocalAdminBackup(latestHealthyBackup.id);
        if (status) status.textContent = '健康 backup 已恢复，正在重新加载…';
        window.location.reload();
      } catch (restoreError) {
        button.disabled = false;
        if (status) status.textContent = restoreError instanceof Error ? restoreError.message : '恢复失败，请检查 Local Admin 日志。';
      }
    });
  }
  console.error('[local-admin-startup]', error);
});
