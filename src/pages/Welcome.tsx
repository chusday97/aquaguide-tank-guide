import { ArrowRight, BookOpen, Droplets } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useWorkspaceNavigation } from '../components/layout/WorkspaceNavigationProvider';
import { chooseOnboardingGoal, skipOnboarding } from '../services/onboarding/onboarding.service';
import { taskRoutes } from '../services/navigation/task-routes';

export default function WelcomePage() {
  const { t } = useTranslation();
  const { navigateToRoute } = useWorkspaceNavigation();

  const choose = (goal: 'build_tank' | 'browse_species') => {
    chooseOnboardingGoal(goal);
    navigateToRoute(goal === 'build_tank'
      ? taskRoutes.aquarium.create('onboarding')
      : '/encyclopedia?difficulty=Easy&source=onboarding');
  };

  return (
    <main className="workspace--standalone min-h-[100dvh] bg-gradient-to-b from-[#F0F6F8] via-[#E3EDF1] to-[#D8E6EC] px-4 py-8 text-slate-900 md:flex md:items-center md:py-12">
      <div className="mx-auto w-full max-w-5xl">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#1E3F4B]/60">AquaGuide</p>
          <h1 className="mt-2.5 font-serif text-3xl font-bold tracking-tight text-slate-900 md:text-5xl">{t('onboarding.welcomeTitle')}</h1>
          <p className="mt-3 text-[14.5px] font-medium leading-relaxed text-slate-600 md:text-base">{t('onboarding.welcomeSubtitle')}</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <button type="button" onClick={() => choose('build_tank')} className="group min-h-[220px] rounded-[32px] bg-[#1E3F4B] p-7 text-left text-white shadow-[0_20px_50px_rgba(30,63,75,0.18)] border border-[#1E3F4B]/80 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1E3F4B]/40 md:p-8 hover:bg-[#2A5B6C] transition-all cursor-pointer">
            <span className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-white/12 text-white"><Droplets className="h-6 w-6 stroke-[1.85]" /></span>
            <h2 className="mt-6 text-xl font-bold tracking-tight">{t('onboarding.buildTitle')}</h2>
            <p className="mt-2 text-[13.5px] font-medium leading-relaxed text-slate-200">{t('onboarding.buildSubtitle')}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-white group-hover:translate-x-1 transition-transform">{t('onboarding.start')}<ArrowRight className="h-4 w-4" /></span>
          </button>
          <button type="button" onClick={() => choose('browse_species')} className="group min-h-[220px] rounded-[32px] border border-white/80 bg-white/80 backdrop-blur-md p-7 text-left shadow-[0_12px_40px_-8px_rgba(30,63,75,0.06)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-300 md:p-8 hover:border-white transition-all cursor-pointer">
            <span className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[#EFF6F8] text-[#1E3F4B]"><BookOpen className="h-6 w-6 stroke-[1.85]" /></span>
            <h2 className="mt-6 text-xl font-bold tracking-tight text-slate-900">{t('onboarding.browseTitle')}</h2>
            <p className="mt-2 text-[13.5px] font-medium leading-relaxed text-slate-500">{t('onboarding.browseSubtitle')}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900 group-hover:translate-x-1 transition-transform">{t('onboarding.start')}<ArrowRight className="h-4 w-4" /></span>
          </button>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button type="button" onClick={() => { skipOnboarding(); navigateToRoute('/aquarium'); }} className="min-h-11 rounded-2xl px-4 text-xs font-bold text-slate-500 hover:bg-white/80 hover:text-slate-800 transition-colors cursor-pointer">{t('onboarding.skip')}</button>
        </div>
      </div>
    </main>
  );
}
