import { useEffect, useRef, useState } from 'react';
import { LogOut, Menu, Info, Settings, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumbs from './Breadcrumbs';
import ThemeToggle from '../common/ThemeToggle';
import useAuth from '../../hooks/useAuth';
import { ROUTES } from '../../constants/routes';
import { initials } from '../../utils/formatters';
import { t } from '../../i18n';
import LanguageSwitcher from './LanguageSwitcher';

function DataEntryNotice() {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="px-4 py-2 border-b border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100 sm:px-6"
      role="note"
    >
      <div className="flex items-start gap-2.5">
        <Info size={16} className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="flex-1 min-w-0">
          <p
            className={`text-xs font-medium leading-relaxed sm:text-[13px] ${expanded ? '' : 'line-clamp-1 sm:line-clamp-none'
              }`}
          >
            يجب إدخال البيانات باللغة العربية، وهي اللغة المفضّلة. يُسمح بالإدخال باللغة الإنجليزية عند الضرورة، لكنه غير مستحب. ويُمنع منعًا باتًا الإدخال باللغة الهندية.
          </p>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-0.5 text-xs font-semibold underline underline-offset-2 sm:hidden"
          >
            {expanded ? 'عرض أقل' : 'اقرأ المزيد'}
          </button>
        </div>
      </div>
    </div>
  );
}

function MobileSettingsMenu({ admin, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('touchstart', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('touchstart', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative sm:hidden">
      <button
        type="button"
        className="w-10 h-10 icon-btn"
        aria-label={t('Settings')}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
      >
        <Settings size={20} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute z-50 mt-2 border shadow-lg end-0 w-64 rounded-xl border-slate-200 bg-card p-2"
        >
          <Link
            to={ROUTES.PROFILE}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-2 py-2 transition rounded-lg hover:bg-slate-100"
          >
            {admin.avatar && admin.avatar.url ? (
              <img src={admin.avatar.url} alt="" className="object-cover rounded-full h-9 w-9" />
            ) : (
              <div className="flex items-center justify-center text-sm font-semibold rounded-full h-9 w-9 bg-brand-100 text-brand-700">
                {initials(admin.name)}
              </div>
            )}
            <div className="min-w-0 text-start">
              <p className="text-sm font-semibold truncate text-slate-800">{admin.name}</p>
              <p className="text-xs text-slate-500">
                {t(admin.role === 'super_admin' ? 'Super admin' : 'Admin')}
              </p>
            </div>
            <User size={16} className="ms-auto text-slate-400" />
          </Link>

          <div className="my-2 border-t border-slate-200" />

          <div className="flex items-center justify-between gap-3 px-2 py-1">
            <span className="text-sm text-slate-600">{t('Theme')}</span>
            <ThemeToggle />
          </div>

          <div className="flex items-center justify-between gap-3 px-2 py-1">
            <span className="text-sm text-slate-600">{t('Language')}</span>
            <LanguageSwitcher />
          </div>

          <div className="my-2 border-t border-slate-200" />

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="flex items-center w-full gap-3 px-2 py-2 text-sm font-medium text-red-700 transition rounded-lg hover:bg-red-50"
          >
            <LogOut size={18} className="rtl:-scale-x-100" />
            {t('Log out')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function Topbar({ onMenu }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="shrink-0">
      <DataEntryNotice />
      <header className="flex items-center justify-between h-16 gap-3 px-4 border-b shrink-0 border-slate-200 bg-card sm:px-6">
        <div className="flex items-center min-w-0 gap-3">
          <button
            type="button"
            className="w-10 h-10 icon-btn lg:hidden"
            aria-label={t('Open menu')}
            onClick={onMenu}
          >
            <Menu size={20} />
          </button>
          <Breadcrumbs />
        </div>

        <div className="flex items-center gap-2 shrink-0 sm:gap-3">
          <div className="items-center hidden gap-2 sm:flex sm:gap-3">
            <ThemeToggle />
            <Link
              to={ROUTES.PROFILE}
              className="flex items-center gap-3 px-2 py-1 transition rounded-xl hover:bg-slate-100"
            >
              <div className="text-start">
                <p className="text-sm font-semibold text-slate-800">{admin.name}</p>
                <p className="text-xs text-slate-500">
                  {t(admin.role === 'super_admin' ? 'Super admin' : 'Admin')}
                </p>
              </div>
              {admin.avatar && admin.avatar.url ? (
                <img src={admin.avatar.url} alt="" className="object-cover rounded-full h-9 w-9" />
              ) : (
                <div className="flex items-center justify-center text-sm font-semibold rounded-full h-9 w-9 bg-brand-100 text-brand-700">
                  {initials(admin.name)}
                </div>
              )}
            </Link>
            <button
              type="button"
              className="w-10 h-10 icon-btn"
              title={t('Log out')}
              aria-label={t('Log out')}
              onClick={handleLogout}
            >
              <LogOut size={18} className="text-red-700 rtl:-scale-x-100" />
            </button>
            <LanguageSwitcher />
          </div>

          <MobileSettingsMenu admin={admin} onLogout={handleLogout} />
        </div>
      </header>
    </div>
  );
}