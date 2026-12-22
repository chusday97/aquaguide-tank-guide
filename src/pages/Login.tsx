import { useEffect, useState, type FormEvent } from 'react';
import { Cloud, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { authService } from '../services/auth/auth.service';
import { resolveRepositoryMode, type RepositoryMode } from '../services/repository/repository-provider';

export default function Login() {
  return import.meta.env.DEV ? <DevelopmentAccountLogin /> : <DeferredAccountLogin />;
}

function DeferredAccountLogin() {
  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  return (
    <div className="workspace--standalone flex min-h-[100dvh] items-center justify-center bg-[#dfe8e5] px-4 py-8 text-ink">
      <main className="w-full max-w-[460px] rounded-[30px] border border-white/80 bg-white p-6 shadow-[0_24px_70px_rgba(27,77,62,0.14)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-emerald-800 text-white"><Cloud className="h-6 w-6" /></span>
        <h1 className="mt-3 text-[24px] font-black">{isEn ? 'Cloud sync is not available yet' : '云端同步暂未开放'}</h1>
        <p className="mt-2 text-sm font-semibold leading-6 text-ink/55">
          {isEn ? 'You can use My Tank without an account. Your existing device records stay on this browser. They are not automatically uploaded or deleted.' : '无需登录即可使用我的鱼缸。已有本机记录继续保留在当前浏览器，不会自动上传或删除。'}
        </p>
        <button type="button" onClick={() => navigate('/aquarium', { replace: true })} className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-emerald-800 px-4 text-sm font-black text-white">
          <ChevronLeft className="h-4 w-4" />{isEn ? 'Back to my tank' : '返回我的鱼缸'}
        </button>
      </main>
    </div>
  );
}

function DevelopmentAccountLogin() {  const navigate = useNavigate();
  const { i18n } = useTranslation();
  const isEn = Boolean(i18n.language?.startsWith('en'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [account, setAccount] = useState<{ id: string; email?: string } | null>(null);
  const [mode, setMode] = useState<RepositoryMode | null>(null);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!supabase) return;
    void supabase.auth.getSession().then(async ({ data, error: sessionError }) => {
      if (sessionError) throw sessionError;
      const sessionUser = data.session?.user;
      const repositoryMode = sessionUser ? await resolveRepositoryMode() : null;
      if (active) {
        setAccount(sessionUser ? { id: sessionUser.id, email: sessionUser.email } : null);
        setMode(repositoryMode);
      }
    }).catch(() => {
      if (active) setError(isEn ? 'Account status could not be checked. Please try again.' : '暂时无法确认账号状态，请刷新重试。');
    }).finally(() => {
      if (active) setChecking(false);
    });
    return () => { active = false; };
  }, [isEn]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || checking || !isSupabaseConfigured) return;
    setBusy(true);
    setError('');
    try {
      const result = await authService.signInWithEmailPassword(email.trim(), password);
      if (result.ok === false) {
        setError(result.reason === 'invalid_credentials'
          ? (isEn ? 'Email or password is incorrect, or the email is not confirmed.' : '邮箱或密码不正确，或邮箱尚未确认。')
          : (isEn ? 'Sign-in could not be completed. Please try again.' : '暂时无法登录，请重试。'));
        return;
      }
      setPassword('');
      // Reopen the workspace with a fresh account session and no previous-account UI cache.
      window.location.replace('/aquarium');
    } catch {
      setError(isEn ? 'Sign-in could not be completed. Please try again.' : '暂时无法登录，请重试。');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await authService.signOut();
      window.location.replace('/login');
    } catch {
      setError(isEn ? 'Sign-out failed. Please try again.' : '退出登录失败，请重试。');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="workspace--standalone flex min-h-[100dvh] items-center justify-center bg-[#dfe8e5] px-4 py-8 text-ink">
      <main className="w-full max-w-[460px] rounded-[30px] border border-white/80 bg-white p-6 shadow-[0_24px_70px_rgba(27,77,62,0.14)]">
        <span className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-emerald-800 text-white"><Cloud className="h-6 w-6" /></span>
        <h1 className="mt-3 text-[24px] font-black">{isEn ? 'AquaGuide account' : 'AquaGuide 账号'}</h1>
        <p className="mt-2 text-sm font-semibold leading-6 text-ink/55">
          {isEn ? 'Sign in with an existing account. Existing device records stay on this device and are never uploaded automatically.' : '使用已有账号登录。本机已有资料继续保留，不会自动上传或覆盖云端记录。'}
        </p>
        {!isSupabaseConfigured && <p role="status" className="mt-4 rounded-xl bg-slate-100 p-3 text-sm">{isEn ? 'Sign-in is not configured in this environment.' : '当前环境暂未配置登录服务。'}</p>}
        {checking ? <p role="status" className="mt-4 text-sm">{isEn ? 'Checking account…' : '正在确认账号…'}</p>
          : account ? (
            <div className="mt-5 space-y-3">
              <p className="break-all text-sm font-bold">{account.email || (isEn ? 'Signed in' : '已登录')}</p>
              <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">{mode === 'cloud'
                ? (isEn ? 'Cloud account selected. Saved data is verified in My Tank.' : '已选择云端账号，实际保存状态请在我的鱼缸中查看。')
                : (isEn ? 'Existing device data stays local. Migration is not automatic.' : '本机已有资料继续本机保存，暂不自动迁移。')}</p>
              <button type="button" onClick={handleLogout} disabled={busy} className="min-h-11 w-full rounded-full border border-slate-200 px-4 text-sm font-black disabled:opacity-50">{busy ? (isEn ? 'Signing out…' : '正在退出…') : (isEn ? 'Sign out' : '退出登录')}</button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-5 space-y-3">
              <label className="block text-sm font-bold">{isEn ? 'Email' : '邮箱'}<input type="email" name="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} disabled={busy || !isSupabaseConfigured} className="mt-1 block min-h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" /></label>
              <label className="block text-sm font-bold">{isEn ? 'Password' : '密码'}<input type="password" name="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} disabled={busy || !isSupabaseConfigured} className="mt-1 block min-h-11 w-full rounded-xl border border-slate-200 px-3 font-normal" /></label>
              <button type="submit" disabled={busy || !isSupabaseConfigured} className="min-h-11 w-full rounded-full bg-emerald-800 px-4 text-sm font-black text-white disabled:opacity-50">{busy ? (isEn ? 'Signing in…' : '正在登录…') : (isEn ? 'Sign in' : '登录')}</button>
            </form>
          )}
        {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button type="button" onClick={() => navigate('/aquarium', { replace: true })} disabled={busy} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-emerald-200 px-4 text-sm font-black text-emerald-800 disabled:opacity-50">
          <ChevronLeft className="h-4 w-4" />{isEn ? 'Back to my tank' : '返回我的鱼缸'}
        </button>
      </main>
    </div>
  );
}