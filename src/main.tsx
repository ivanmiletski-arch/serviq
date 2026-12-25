import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ClipboardList,
  House,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  Sun,
  UserRound,
  UsersRound,
  Utensils,
  BriefcaseBusiness,
  Menu,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Provider, useStore } from './store';
import { Avatar, Logo } from './ui';
import {
  WaiterHome,
  MenuPage,
  DishPage,
  Learning,
  CoursePage,
  Quiz,
  Profile,
  Assessments,
  Leaderboard,
} from './waiter';

const ManagerHome = lazy(() =>
  import('./manager').then((module) => ({ default: module.ManagerHome })),
);
const Employees = lazy(() =>
  import('./manager').then((module) => ({ default: module.Employees })),
);
const ManagerMenu = lazy(() =>
  import('./manager').then((module) => ({ default: module.ManagerMenu })),
);
const Builder = lazy(() =>
  import('./manager').then((module) => ({ default: module.Builder })),
);
const Restaurants = lazy(() =>
  import('./manager').then((module) => ({ default: module.Restaurants })),
);
import './style.css';

const waiterLinks = [
  ['/обзор', 'Главная', House],
  ['/меню', 'Меню', Utensils],
  ['/обучение', 'Обучение', BookOpen],
  ['/аттестации', 'Тесты', ClipboardList],
  ['/профиль', 'Профиль', UserRound],
] as const;
const managerLinks = [
  ['/управление', 'Обзор', LayoutDashboard],
  ['/сотрудники', 'Сотрудники', UsersRound],
  ['/управление-меню', 'Меню', Utensils],
  ['/конструктор', 'Курсы', BookOpen],
  ['/рестораны', 'Рестораны', Building2],
] as const;
function ThemeSwitch() {
  const { prefs, settings } = useStore();
  return (
    <button
      className="icon-btn"
      type="button"
      aria-label={
        prefs.theme === 'light'
          ? 'Включить тёмную тему'
          : 'Включить светлую тему'
      }
      onClick={() =>
        settings({ theme: prefs.theme === 'light' ? 'dark' : 'light' })
      }
    >
      {prefs.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}
function Welcome() {
  const { prefs, settings } = useStore();
  const navigate = useNavigate();
  return (
    <main className="welcome">
      <div className="welcome-top">
        <Logo />
        <ThemeSwitch />
      </div>
      <div
        className="welcome-photo"
        role="img"
        aria-label="Сервировка стола в ресторане"
      />
      <div className="welcome-panel">
        <form
          className="welcome-form"
          onSubmit={(event) => event.preventDefault()}
        >
          <h1>Войдите в Restovant</h1>
          <p>
            Выберите роль для знакомства с платформой обучения ресторанной
            команды.
          </p>
          <button
            type="button"
            className="role-action primary"
            onClick={() => {
              settings({ role: 'waiter', restaurant: 'r0' });
              navigate('/обзор');
            }}
          >
            <Utensils size={21} />
            <span>Войти как официант</span>
            <ArrowRight size={18} />
          </button>
          <button
            type="button"
            className="role-action"
            onClick={() => {
              settings({ role: 'manager' });
              navigate('/управление');
            }}
          >
            <BriefcaseBusiness size={21} />
            <span>Войти как управляющий</span>
            <ArrowRight size={18} />
          </button>
          {prefs.role && (
            <Link
              className="text-link continue"
              to={prefs.role === 'manager' ? '/управление' : '/обзор'}
            >
              Вернуться в пространство <ArrowRight size={15} />
            </Link>
          )}
          <small>Пароль не нужен. Изменения сохраняются в этом браузере.</small>
        </form>
        <footer className="welcome-footer">Демонстрационная версия</footer>
      </div>
    </main>
  );
}
function Shell({ manager = false }: { manager?: boolean }) {
  const { db, prefs, settings } = useStore();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const route = pathname.split('/')[1];
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, []);
  const links = manager ? managerLinks : waiterLinks;
  const employee = db.employees[0];
  const person = manager ? 'Елена Смирнова' : employee.name;
  if (prefs.role !== (manager ? 'manager' : 'waiter'))
    return (
      <Navigate
        to={
          prefs.role === 'manager'
            ? '/управление'
            : prefs.role === 'waiter'
              ? '/обзор'
              : '/'
        }
        replace
      />
    );
  const changeRole = () => {
    const role = manager ? 'waiter' : 'manager';
    settings({ role, restaurant: manager ? 'r0' : prefs.restaurant });
    navigate(manager ? '/обзор' : '/управление');
  };
  const restaurant = db.restaurants.find(
    (r) => r.id === (manager ? prefs.restaurant : db.employees[0].restaurant),
  );
  return (
    <div
      className={manager ? 'workspace manager' : 'workspace waiter'}
      data-page={route}
    >
      <a className="skip" href="#content">
        К содержанию
      </a>
      <aside className={'sidebar' + (open ? ' is-open' : '')}>
        <Link
          to={links[0][0]}
          className="sidebar-brand"
          onClick={() => setOpen(false)}
        >
          <Logo />
        </Link>
        <div className="workspace-id">
          <Building2 size={17} />
          <div>
            <strong>{restaurant?.name ?? 'Вся сеть'}</strong>
            <small>{manager ? 'Управление' : 'Пространство обучения'}</small>
          </div>
        </div>
        <nav aria-label="Основная навигация">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}>
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button
            onClick={() => {
              setOpen(false);
              changeRole();
            }}
          >
            <Settings size={18} />
            {manager ? 'Режим официанта' : 'Режим управляющего'}
          </button>
          <button
            onClick={() => {
              settings({ role: null });
              navigate('/');
            }}
          >
            <LogOut size={18} />
            Выйти
          </button>
          <div className="sidebar-person">
            <Avatar name={person} photo={!manager} />
            <div>
              <strong>{person}</strong>
              <small>{manager ? 'Управляющая' : employee.position}</small>
            </div>
          </div>
        </div>
      </aside>
      {open && (
        <button
          className="scrim"
          onClick={() => setOpen(false)}
          aria-label="Закрыть навигацию"
        />
      )}
      <div className="workarea">
        <header className="topbar">
          <div className="top-start">
            <button
              className="icon-btn mobile-toggle"
              aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link
              className="mobile-logo"
              to={links[0][0]}
              aria-label="Restovant — главная"
            >
              <Logo />
            </Link>
            {manager ? (
              <span className="desktop-context">Управление сетью</span>
            ) : (
              <nav className="desk-links" aria-label="Разделы">
                {links.map(([to, label]) => (
                  <NavLink key={to} to={to}>
                    {label}
                  </NavLink>
                ))}
              </nav>
            )}
          </div>
          <div className="top-actions">
            {manager && (
              <select
                aria-label="Ресторан"
                value={prefs.restaurant}
                onChange={(e) => settings({ restaurant: e.target.value })}
              >
                <option value="all">Вся сеть</option>
                {db.restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            )}
            <span className="demo-label top-demo">Демо</span>
            <ThemeSwitch />
            {!manager && (
              <>
                <Link
                  className="profile-link"
                  to="/профиль"
                  aria-label="Мой профиль"
                >
                  <Avatar name={person} photo />
                </Link>
                <button
                  type="button"
                  className="switch-role"
                  onClick={changeRole}
                >
                  Режим управляющего
                </button>
              </>
            )}
          </div>
        </header>
        <main id="content" key={pathname} className="content">
          {!manager && !employee.active ? (
            <div className="panel detail-copy">
              <h1>Профиль деактивирован</h1>
              <p>
                Управляющий может снова активировать профиль в разделе
                «Сотрудники».
              </p>
              <button className="button primary" onClick={changeRole}>
                Режим управляющего
              </button>
            </div>
          ) : (
            <Suspense fallback={<p role="status">Открываем раздел…</p>}>
              <Outlet />
            </Suspense>
          )}
        </main>
      </div>
      <nav className="bottom-nav" aria-label="Мобильная навигация">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to}>
            <Icon size={20} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route element={<Shell />}>
        <Route path="/обзор" element={<WaiterHome />} />
        <Route path="/меню" element={<MenuPage />} />
        <Route path="/меню/:id" element={<DishPage />} />
        <Route path="/обучение" element={<Learning />} />
        <Route path="/обучение/:id" element={<CoursePage />} />
        <Route path="/аттестации" element={<Assessments />} />
        <Route path="/аттестации/:id" element={<Quiz />} />
        <Route path="/профиль" element={<Profile />} />
        <Route path="/рейтинг" element={<Leaderboard />} />
      </Route>
      <Route element={<Shell manager />}>
        <Route path="/управление" element={<ManagerHome />} />
        <Route path="/сотрудники" element={<Employees />} />
        <Route path="/управление-меню" element={<ManagerMenu />} />
        <Route path="/конструктор" element={<Builder />} />
        <Route path="/рестораны" element={<Restaurants />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Provider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
    </MotionConfig>
  </StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch((error) => {
      console.warn('Restovant: не удалось подготовить офлайн-режим.', error);
    });
  }, { once: true });
}
