import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Building2,
  ClipboardList,
  Pencil,
  Plus,
  Search,
  Trash2,
  UsersRound,
  Utensils,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  days,
  formatDate,
  level,
  money,
  progress,
  uid,
  type Course,
  type Dish,
  type Employee,
  type Question,
} from './model';
import { useStore } from './store';
import { Avatar, DishPhoto, Empty, Heading, Meter, SectionHead } from './ui';

function useManager() {
  const store = useStore();
  const scope = store.prefs.restaurant;
  const employees = store.db.employees.filter(
    (e) => scope === 'all' || e.restaurant === scope,
  );
  const attempts = store.db.attempts.filter((a) =>
    employees.some((e) => e.id === a.employee),
  );
  return { ...store, scope, employees, attempts };
}
function average(values: number[]) {
  return values.length
    ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
    : 0;
}
function Stats({ values }: { values: [string, number | string][] }) {
  return (
    <div className="stats panel">
      {values.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}
export function ManagerHome() {
  const { db, employees, attempts, scope } = useManager();
  const [period, setPeriod] = useState(7);
  const active = employees.filter((e) => e.active);
  const tasks = active.flatMap((e) =>
    db.courses
      .filter((c) => c.published && e.assignments.includes(c.id))
      .map((c) => (progress(c, e) === 100 ? 100 : 0)),
  );
  const chart = Array.from({ length: period }, (_, i) => {
    const date = days(i - period + 1);
    return {
      date: date.slice(8) + '.' + date.slice(5, 7),
      count: db.activity.filter(
        (a) =>
          a.date.startsWith(date) && employees.some((e) => e.id === a.employee),
      ).length,
    };
  });
  const needs = active
    .map((e) => ({
      person: e,
      score: average(
        attempts.filter((a) => a.employee === e.id).map((a) => a.score),
      ),
    }))
    .filter(({ score }) => score < 80)
    .slice(0, 5);
  const activity = db.activity
    .filter((a) => employees.some((e) => e.id === a.employee))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  return (
    <>
      <Heading
        title="Панель управляющего"
        description={
          scope === 'all'
            ? 'Показатели обучения по сети'
            : `Показатели обучения · ${db.restaurants.find((r) => r.id === scope)?.name ?? ''}`
        }
        action={
          <Link className="button primary" to="/сотрудники?добавить=1">
            <Plus size={18} />
            Сотрудник
          </Link>
        }
      />
      <Stats
        values={[
          ['Активные сотрудники', active.length],
          [
            'Средний балл',
            attempts.length ? average(attempts.map((a) => a.score)) + '%' : '—',
          ],
          ['Курсы завершены', average(tasks) + '%'],
          ['Аттестации сданы', attempts.filter((a) => a.passed).length],
        ]}
      />
      <div className="analytics-grid">
        <section className="panel chart-panel">
          <div className="section-head">
            <div>
              <h2>Динамика обучения</h2>
              <p>Учебные действия по дням</p>
            </div>
            <select
              aria-label="Период графика"
              value={period}
              onChange={(e) => setPeriod(Number(e.target.value))}
            >
              <option value={7}>7 дней</option>
              <option value={14}>14 дней</option>
            </select>
          </div>
          <div
            className="chart"
            role="img"
            aria-label={
              'Действия по дням: ' +
              chart.map((a) => `${a.date} — ${a.count}`).join(', ')
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chart}
                margin={{ top: 12, right: 12, bottom: 0, left: -20 }}
              >
                <CartesianGrid
                  strokeDasharray="3 5"
                  vertical={false}
                  stroke="var(--line)"
                />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--muted)', fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--muted)', fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value) => [value, 'Действия']}
                  contentStyle={{
                    background: 'var(--surface)',
                    borderColor: 'var(--line)',
                    color: 'var(--ink)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="var(--accent)"
                  fill="var(--tint)"
                  dot={{ r: 3, fill: 'var(--accent)' }}
                  strokeWidth={2.5}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <div className="team-rail">
          <section className="panel attention">
            <SectionHead title="Нужна поддержка" />
            {needs.length ? (
              needs.map(({ person, score }) => (
                <Link
                  className="record"
                  key={person.id}
                  to={'/сотрудники?сотрудник=' + person.id}
                >
                  <div className="inline">
                    <Avatar name={person.name} />
                    <div>
                      <strong>{person.name}</strong>
                      <small>{person.position}</small>
                    </div>
                  </div>
                  <span className="pill neutral">
                    {score ? score + '%' : 'Нет попыток'}
                  </span>
                </Link>
              ))
            ) : (
              <Empty>
                Нет сотрудников с низким средним баллом или без попыток.
              </Empty>
            )}
          </section>
          <section className="spaced">
            <SectionHead title="Последние действия" />
            <div className="panel list">
              {activity.length ? (
                activity.map((a) => (
                  <div className="record" key={a.id}>
                    <div>
                      <strong>
                        {db.employees.find((e) => e.id === a.employee)?.name}
                      </strong>
                      <small>{a.text}</small>
                    </div>
                    <small>{formatDate(a.date)}</small>
                  </div>
                ))
              ) : (
                <Empty>Учебные действия появятся после первых занятий.</Empty>
              )}
            </div>
          </section>
        </div>
        <section className="team-progress">
          <SectionHead
            title="Прогресс команды"
            to="/сотрудники"
            label="Сотрудники"
          />
          {active.map((e) => {
            const assigned = db.courses.filter(
              (c) => c.published && e.assignments.includes(c.id),
            );
            const percent = average(assigned.map((c) => progress(c, e)));
            return (
              <Link
                className="team-member"
                key={e.id}
                to={'/сотрудники?сотрудник=' + e.id}
              >
                <Avatar name={e.name} />
                <span>{e.name}</span>
                <Meter value={percent} label={e.name} />
                <strong>{percent}%</strong>
              </Link>
            );
          })}
          {!active.length && <Empty>Нет активных сотрудников</Empty>}
        </section>
      </div>
    </>
  );
}
function Editor({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="panel editor"
      onCancel={close}
    >
      <div className="section-head">
        <h2>{title}</h2>
        <button
          className="icon-btn"
          type="button"
          aria-label="Закрыть редактор"
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
function SearchField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <label className="search">
      <Search size={18} />
      <input
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
function useEditorQuery() {
  const [params, setParams] = useSearchParams();
  return { params, setParams };
}
export function Employees() {
  const { db, employees, scope, update, settings } = useManager();
  const { params, setParams } = useEditorQuery();
  const [term, setTerm] = useState('');
  const [status, setStatus] = useState('');
  const opener =
    params.get('сотрудник') ?? (params.has('добавить') ? 'new' : '');
  const current = db.employees.find((e) => e.id === opener);
  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(term.trim().toLowerCase()) &&
      (!status || e.active === (status === 'active')),
  );
  const blank: Employee = {
    id: '',
    name: '',
    position: 'Официант',
    restaurant: scope === 'all' ? db.restaurants[0].id : scope,
    joined: days(),
    active: true,
    assignments: [],
    completed: [],
    favorites: [],
    studied: [],
    xp: 0,
    days: [],
  };
  return (
    <>
      <Heading
        title="Сотрудники"
        description="Команда, назначения и индивидуальный прогресс."
        action={
          <button
            className="button primary"
            onClick={() => setParams({ добавить: '1' })}
          >
            <Plus size={18} />
            Добавить сотрудника
          </button>
        }
      />
      {(current || opener === 'new') && (
        <EmployeeEditor
          key={opener}
          original={current ?? blank}
          close={() => setParams({})}
          save={(employee) => {
            const saved = update((data) => ({
              ...data,
              employees: current
                ? data.employees.map((e) =>
                    e.id === employee.id ? employee : e,
                  )
                : [...data.employees, { ...employee, id: uid() }],
            }));
            if (saved && scope !== 'all' && scope !== employee.restaurant)
              settings({ restaurant: employee.restaurant });
            return saved;
          }}
        />
      )}
      <div className="toolbar">
        <SearchField value={term} onChange={setTerm} label="Поиск по имени" />
        <select
          aria-label="Статус сотрудника"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Все статусы</option>
          <option value="active">Активные</option>
          <option value="inactive">Деактивированные</option>
        </select>
      </div>
      <div className="panel data-table">
        <div className="table-head employee-row">
          <span>Сотрудник</span>
          <span>Ресторан</span>
          <span>Прогресс</span>
          <span>Статус</span>
          <span>Действие</span>
        </div>
        {filtered.length ? (
          filtered.map((e) => (
            <div className="employee-row table-row" key={e.id}>
              <div className="inline">
                <Avatar name={e.name} />
                <div>
                  <strong>{e.name}</strong>
                  <small>{e.position}</small>
                </div>
              </div>
              <span>
                {db.restaurants.find((r) => r.id === e.restaurant)?.name}
              </span>
              <span>
                <small className="compact-label">Прогресс</small>
                {average(
                  db.courses
                    .filter((c) => e.assignments.includes(c.id))
                    .map((c) => progress(c, e)),
                )}
                %
              </span>
              <span className={'pill ' + (e.active ? '' : 'neutral')}>
                {e.active ? 'Активен' : 'Неактивен'}
              </span>
              <button
                className="icon-btn"
                aria-label={'Редактировать: ' + e.name}
                onClick={() => setParams({ сотрудник: e.id })}
              >
                <Pencil size={17} />
              </button>
            </div>
          ))
        ) : (
          <Empty>Сотрудники по этим параметрам не найдены.</Empty>
        )}
      </div>
    </>
  );
}
function EmployeeEditor({
  original,
  save,
  close,
}: {
  original: Employee;
  save: (e: Employee) => boolean;
  close: () => void;
}) {
  const { db } = useStore();
  const [draft, setDraft] = useState(original);
  const set = <K extends keyof Employee>(key: K, value: Employee[K]) =>
    setDraft({ ...draft, [key]: value });
  return (
    <Editor
      title={original.id ? 'Карточка сотрудника' : 'Новый сотрудник'}
      close={close}
    >
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.name.trim()) return;
          if (
            save({
              ...draft,
              name: draft.name.trim(),
              position: draft.position.trim(),
            })
          )
            close();
        }}
      >
        <div className="form-grid">
          <label>
            Имя и фамилия
            <input
              required
              maxLength={70}
              value={draft.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </label>
          <label>
            Должность
            <input
              required
              value={draft.position}
              onChange={(e) => set('position', e.target.value)}
            />
          </label>
          <label>
            Ресторан
            <select
              value={draft.restaurant}
              onChange={(e) => set('restaurant', e.target.value)}
            >
              {db.restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Дата начала работы
            <input
              required
              type="date"
              value={draft.joined}
              onChange={(e) => set('joined', e.target.value)}
            />
          </label>
        </div>
        <fieldset>
          <legend>Назначенные модули</legend>
          <div className="check-grid">
            {db.courses.map((c) => (
              <label key={c.id} className="inline">
                <input
                  type="checkbox"
                  checked={draft.assignments.includes(c.id)}
                  onChange={(e) =>
                    set(
                      'assignments',
                      e.target.checked
                        ? [...draft.assignments, c.id]
                        : draft.assignments.filter((id) => id !== c.id),
                    )
                  }
                />
                {c.title}
                {c.published ? '' : ' (скрыт)'}
              </label>
            ))}
          </div>
        </fieldset>
        {original.id && (
          <details>
            <summary>Прогресс и результаты тестов</summary>
            <p>
              {level(original.xp)} · {original.xp} XP
            </p>
            {db.courses
              .filter((c) => original.assignments.includes(c.id))
              .map((c) => (
                <div className="record" key={c.id}>
                  <span>{c.title}</span>
                  <span className="pill">{progress(c, original)}%</span>
                </div>
              ))}
            {db.attempts
              .filter((a) => a.employee === original.id)
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((a) => (
                <div className="record" key={a.id}>
                  <span>
                    {a.title} <small>{formatDate(a.date)}</small>
                  </span>
                  <strong>{a.score}%</strong>
                </div>
              ))}
          </details>
        )}
        <label className="inline">
          <input
            type="checkbox"
            checked={draft.active}
            onChange={(e) => set('active', e.target.checked)}
          />
          Сотрудник активен
        </label>
        <div className="actions">
          <button className="button primary" type="submit">
            Сохранить сотрудника
          </button>
          <button type="button" className="button secondary" onClick={close}>
            Отмена
          </button>
        </div>
      </form>
    </Editor>
  );
}
export function ManagerMenu() {
  const { db, scope, update, settings } = useManager();
  const [current, setCurrent] = useState('');
  const [term, setTerm] = useState('');
  const [category, setCategory] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [manageCategories, setManageCategories] = useState(false);
  const [categoryEdit, setCategoryEdit] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const blank: Dish = {
    id: '',
    restaurant: scope === 'all' ? db.restaurants[0].id : scope,
    category: db.categories[0],
    name: '',
    description: '',
    ingredients: '',
    allergens: '',
    weight: '',
    price: 0,
    serving: '',
    pitch: '',
    pairing: '',
    photo: '',
    image: 0,
    hidden: false,
  };
  const item = db.dishes.find((d) => d.id === current);
  const filtered = db.dishes.filter(
    (d) =>
      (scope === 'all' || d.restaurant === scope) &&
      (!category || d.category === category) &&
      d.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  function saveCategory(e: FormEvent) {
    e.preventDefault();
    const name = newCategory.trim();
    if (!name || name === categoryEdit) return;
    if (db.categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      setCategoryError('Такая категория уже существует.');
      return;
    }
    update((data) => ({
      ...data,
      categories: categoryEdit
        ? data.categories.map((c) => (c === categoryEdit ? name : c))
        : [...data.categories, name],
      dishes: categoryEdit
        ? data.dishes.map((d) =>
            d.category === categoryEdit ? { ...d, category: name } : d,
          )
        : data.dishes,
    }));
    if (category === categoryEdit) setCategory('');
    setCategoryEdit('');
    setNewCategory('');
    setCategoryError('');
  }
  return (
    <>
      <Heading
        title="Управление меню"
        description="Блюда, состав, цены и доступность в каждом ресторане."
        action={
          <button className="button primary" onClick={() => setCurrent('new')}>
            <Plus size={18} />
            Добавить блюдо
          </button>
        }
      />
      {(item || current === 'new') && (
        <DishEditor
          key={current}
          original={item ?? blank}
          close={() => setCurrent('')}
          save={(d) => {
            const saved = update((data) => ({
              ...data,
              dishes: item
                ? data.dishes.map((x) => (x.id === d.id ? d : x))
                : [{ ...d, id: uid() }, ...data.dishes],
            }));
            if (saved && scope !== 'all' && scope !== d.restaurant)
              settings({ restaurant: d.restaurant });
            return saved;
          }}
        />
      )}
      <div className="toolbar">
        <SearchField value={term} onChange={setTerm} label="Поиск по меню" />
        <select
          aria-label="Категория"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Все категории</option>
          {db.categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button
          className="button secondary"
          aria-expanded={manageCategories}
          onClick={() => setManageCategories(!manageCategories)}
        >
          Категории
        </button>
      </div>
      {manageCategories && (
        <Editor title="Категории меню" close={() => setManageCategories(false)}>
          <div className="chips">
            {db.categories.map((c) => (
              <button
                key={c}
                aria-pressed={categoryEdit === c}
                onClick={() => {
                  setCategoryEdit(c);
                  setNewCategory(c);
                  setCategoryError('');
                }}
              >
                {c}
              </button>
            ))}
          </div>
          <form className="toolbar category-form" onSubmit={saveCategory}>
            <label>
              {categoryEdit ? 'Новое название' : 'Новая категория'}
              <input
                required
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              />
            </label>
            <button className="button primary">
              {categoryEdit ? 'Переименовать' : 'Добавить'}
            </button>
            {categoryEdit && (
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setCategoryEdit('');
                  setNewCategory('');
                  setCategoryError('');
                }}
              >
                Новая категория
              </button>
            )}
            {categoryEdit && (
              <button
                type="button"
                className="button danger"
                onClick={() => {
                  if (
                    db.dishes.some((d) => d.category === categoryEdit) ||
                    db.categories.length === 1
                  ) {
                    setCategoryError(
                      'Перенесите блюда в другую категорию перед удалением.',
                    );
                    return;
                  }
                  if (
                    !window.confirm('Удалить категорию «' + categoryEdit + '»?')
                  )
                    return;
                  if (
                    update((data) => ({
                      ...data,
                      categories: data.categories.filter(
                        (c) => c !== categoryEdit,
                      ),
                    }))
                  ) {
                    if (category === categoryEdit) setCategory('');
                    setCategoryEdit('');
                    setNewCategory('');
                    setCategoryError('');
                  }
                }}
              >
                Удалить категорию
              </button>
            )}
          </form>
          {categoryError && <p role="alert">{categoryError}</p>}
        </Editor>
      )}
      <div className="panel data-table">
        <div className="table-head menu-row">
          <span>Блюдо</span>
          <span>Категория</span>
          <span>Цена</span>
          <span>Статус</span>
          <span>Действие</span>
        </div>
        {filtered.length ? (
          filtered.map((d) => (
            <div className="table-row menu-row" key={d.id}>
              <div className="inline">
                <div className="thumb">
                  <DishPhoto dish={d} />
                </div>
                <div>
                  <strong>{d.name}</strong>
                  <small>
                    {db.restaurants.find((r) => r.id === d.restaurant)?.name}
                  </small>
                </div>
              </div>
              <span>{d.category}</span>
              <span>{money(d.price)}</span>
              <span className={'pill ' + (d.hidden ? 'neutral' : '')}>
                {d.hidden ? 'Скрыто' : 'В меню'}
              </span>
              <button
                className="icon-btn"
                aria-label={'Редактировать: ' + d.name}
                onClick={() => setCurrent(d.id)}
              >
                <Pencil size={17} />
              </button>
            </div>
          ))
        ) : (
          <Empty>Блюда по этим параметрам не найдены.</Empty>
        )}
      </div>
    </>
  );
}
function DishEditor({
  original,
  save,
  close,
}: {
  original: Dish;
  save: (d: Dish) => boolean;
  close: () => void;
}) {
  const { db } = useStore();
  const [draft, setDraft] = useState(original);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = <K extends keyof Dish>(key: K, value: Dish[K]) =>
    setDraft((old) => ({ ...old, [key]: value }));
  return (
    <Editor
      title={original.id ? 'Редактирование блюда' : 'Новое блюдо'}
      close={close}
    >
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!draft.name.trim()) return;
          if (save({ ...draft, name: draft.name.trim() })) close();
        }}
      >
        <div className="form-grid">
          <label>
            Название
            <input
              required
              maxLength={90}
              value={draft.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </label>
          <label>
            Ресторан
            <select
              value={draft.restaurant}
              onChange={(e) => set('restaurant', e.target.value)}
            >
              {db.restaurants.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Категория
            <select
              value={draft.category}
              onChange={(e) => set('category', e.target.value)}
            >
              {db.categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Цена, ₽
            <input
              type="number"
              min="0"
              max="999999"
              required
              value={draft.price}
              onChange={(e) => set('price', Number(e.target.value))}
            />
          </label>
          <label>
            Вес или объём
            <input
              required
              value={draft.weight}
              onChange={(e) => set('weight', e.target.value)}
            />
          </label>
          <label>
            Аллергены
            <input
              required
              value={draft.allergens}
              onChange={(e) => set('allergens', e.target.value)}
            />
          </label>
          {(
            [
              ['description', 'Описание'],
              ['ingredients', 'Состав'],
              ['serving', 'Подача'],
              ['pitch', 'Рекомендация гостю'],
              ['pairing', 'Сочетание'],
            ] as const
          ).map(([field, label]) => (
            <label key={field}>
              {label}
              <textarea
                required
                value={draft[field]}
                onChange={(e) => set(field, e.target.value)}
              />
            </label>
          ))}
          <label>
            Фотография
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (
                  file.size > 650_000 ||
                  !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
                ) {
                  setError('Выберите PNG, JPEG или WebP до 650 КБ.');
                  return;
                }
                setLoading(true);
                setError('');
                const reader = new FileReader();
                reader.onload = () => {
                  set('photo', String(reader.result));
                  setLoading(false);
                };
                reader.onerror = () => {
                  setError('Не удалось прочитать файл.');
                  setLoading(false);
                };
                reader.readAsDataURL(file);
              }}
            />
            {draft.photo && <small>Фото загружено</small>}
          </label>
        </div>
        {error && <p role="alert">{error}</p>}
        <label className="inline">
          <input
            type="checkbox"
            checked={draft.hidden}
            onChange={(e) => set('hidden', e.target.checked)}
          />
          Скрыть из меню официанта
        </label>
        <div className="actions">
          <button className="button primary" disabled={loading} type="submit">
            Сохранить блюдо
          </button>
          <button className="button secondary" type="button" onClick={close}>
            Отмена
          </button>
        </div>
      </form>
    </Editor>
  );
}

const newCourse: Course = {
  id: '',
  title: '',
  description: '',
  threshold: 80,
  published: false,
  lessons: [],
  questions: [],
};
const freshQuestion = (): Question => ({
  id: uid(),
  kind: 'single',
  prompt: '',
  options: ['', '', ''],
  answers: [],
  explanation: '',
});
export function Builder() {
  const { db, update } = useStore();
  const [current, setCurrent] = useState('');
  const course = db.courses.find((c) => c.id === current);
  return (
    <>
      <Heading
        title="Конструктор обучения"
        description="Уроки, тесты, публикация и назначения."
        action={
          <button className="button primary" onClick={() => setCurrent('new')}>
            <Plus size={18} />
            Создать курс
          </button>
        }
      />
      {(course || current === 'new') && (
        <CourseEditor
          key={current}
          original={course ?? newCourse}
          close={() => setCurrent('')}
          save={(draft, assigned) => {
            const id = draft.id || uid();
            return update((data) => ({
              ...data,
              courses: course
                ? data.courses.map((c) => (c.id === id ? { ...draft, id } : c))
                : [...data.courses, { ...draft, id }],
              employees: data.employees.map((e) => ({
                ...e,
                assignments: assigned.includes(e.id)
                  ? Array.from(new Set([...e.assignments, id]))
                  : e.assignments.filter((c) => c !== id),
              })),
            }));
          }}
        />
      )}
      <div className="panel list">
        {db.courses.map((c) => (
          <div className="record" key={c.id}>
            <div className="inline">
              <span className="tile">
                <BookOpen size={19} />
              </span>
              <div>
                <strong>{c.title}</strong>
                <small>
                  {c.lessons.length} уроков, {c.questions.length} вопросов
                </small>
              </div>
            </div>
            <div className="inline">
              <span className={'pill ' + (c.published ? '' : 'neutral')}>
                {c.published ? 'Опубликован' : 'Скрыт'}
              </span>
              <button
                className="icon-btn"
                aria-label={'Редактировать: ' + c.title}
                onClick={() => setCurrent(c.id)}
              >
                <Pencil size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
function CourseEditor({
  original,
  save,
  close,
}: {
  original: Course;
  save: (c: Course, e: string[]) => boolean;
  close: () => void;
}) {
  const { db } = useStore();
  const [draft, setDraft] = useState(original);
  const [assigned, setAssigned] = useState(() =>
    db.employees
      .filter((e) => e.assignments.includes(original.id))
      .map((e) => e.id),
  );
  const [error, setError] = useState('');
  const set = <K extends keyof Course>(key: K, value: Course[K]) =>
    setDraft((old) => ({ ...old, [key]: value }));
  function editQuestion(id: string, change: Partial<Question>) {
    set(
      'questions',
      draft.questions.map((q) => (q.id === id ? { ...q, ...change } : q)),
    );
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return;
    if (draft.published && !draft.lessons.length) {
      setError('Добавьте хотя бы один урок перед публикацией.');
      return;
    }
    if (
      draft.questions.some(
        (q) => !q.answers.length || q.options.some((s) => !s.trim()),
      )
    ) {
      setError(
        'Заполните варианты и отметьте правильный ответ в каждом вопросе.',
      );
      return;
    }
    if (save({ ...draft, title: draft.title.trim() }, assigned)) close();
  }
  return (
    <Editor
      title={original.id ? 'Редактирование курса' : 'Новый курс'}
      close={close}
    >
      <form className="form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            Название
            <input
              required
              value={draft.title}
              onChange={(e) => set('title', e.target.value)}
            />
          </label>
          <label>
            Проходной балл, %
            <input
              required
              type="number"
              min="1"
              max="100"
              value={draft.threshold}
              onChange={(e) => set('threshold', Number(e.target.value))}
            />
          </label>
        </div>
        <label>
          Описание
          <textarea
            required
            value={draft.description}
            onChange={(e) => set('description', e.target.value)}
          />
        </label>
        <section className="builder-section">
          <SectionHead title="Уроки" />
          {draft.lessons.map((l, i) => (
            <fieldset className="builder-fields" key={l.id}>
              <legend>Урок {i + 1}</legend>
              <div className="form-grid">
                {(
                  [
                    ['title', 'Название'],
                    ['body', 'Материал'],
                    ['example', 'Практический пример'],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field}>
                    {label}
                    <textarea
                      required
                      value={l[field]}
                      onChange={(e) =>
                        set(
                          'lessons',
                          draft.lessons.map((x) =>
                            x.id === l.id
                              ? { ...x, [field]: e.target.value }
                              : x,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                <label>
                  Время, мин
                  <input
                    type="number"
                    min="1"
                    required
                    value={l.minutes}
                    onChange={(e) =>
                      set(
                        'lessons',
                        draft.lessons.map((x) =>
                          x.id === l.id
                            ? { ...x, minutes: Number(e.target.value) }
                            : x,
                        ),
                      )
                    }
                  />
                </label>
              </div>
              <button
                className="button danger"
                type="button"
                onClick={() =>
                  set(
                    'lessons',
                    draft.lessons.filter((x) => x.id !== l.id),
                  )
                }
              >
                <Trash2 size={16} />
                Удалить урок
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              set('lessons', [
                ...draft.lessons,
                { id: uid(), title: '', body: '', example: '', minutes: 5 },
              ])
            }
          >
            <Plus size={17} />
            Добавить урок
          </button>
        </section>
        <section className="builder-section">
          <SectionHead title="Вопросы аттестации" />
          {draft.questions.map((q, i) => (
            <fieldset className="builder-fields" key={q.id}>
              <legend>Вопрос {i + 1}</legend>
              <div className="form-grid">
                <label>
                  Вопрос
                  <input
                    required
                    value={q.prompt}
                    onChange={(e) =>
                      editQuestion(q.id, { prompt: e.target.value })
                    }
                  />
                </label>
                <label>
                  Тип
                  <select
                    value={q.kind}
                    onChange={(e) =>
                      editQuestion(q.id, {
                        kind: e.target.value as Question['kind'],
                        answers: [],
                      })
                    }
                  >
                    <option value="single">Один ответ</option>
                    <option value="multiple">Несколько ответов</option>
                    <option value="scenario">Ситуационная задача</option>
                  </select>
                </label>
              </div>
              {q.options.map((option, j) => (
                <div className="option-edit" key={j}>
                  <label>
                    Вариант {j + 1}
                    <input
                      required
                      value={option}
                      onChange={(e) =>
                        editQuestion(q.id, {
                          options: q.options.map((x, k) =>
                            k === j ? e.target.value : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label className="inline">
                    <input
                      type={q.kind === 'multiple' ? 'checkbox' : 'radio'}
                      name={q.id}
                      checked={q.answers.includes(j)}
                      onChange={() =>
                        editQuestion(q.id, {
                          answers:
                            q.kind === 'multiple'
                              ? q.answers.includes(j)
                                ? q.answers.filter((x) => x !== j)
                                : [...q.answers, j]
                              : [j],
                        })
                      }
                    />
                    Правильный
                  </label>
                </div>
              ))}
              <label>
                Объяснение
                <textarea
                  required
                  value={q.explanation}
                  onChange={(e) =>
                    editQuestion(q.id, { explanation: e.target.value })
                  }
                />
              </label>
              <button
                className="button danger"
                type="button"
                onClick={() =>
                  set(
                    'questions',
                    draft.questions.filter((x) => x.id !== q.id),
                  )
                }
              >
                <Trash2 size={16} />
                Удалить вопрос
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            className="button secondary"
            onClick={() =>
              set('questions', [...draft.questions, freshQuestion()])
            }
          >
            <Plus size={17} />
            Добавить вопрос
          </button>
        </section>
        <details>
          <summary>Назначить сотрудникам ({assigned.length})</summary>
          <div className="check-grid">
            {db.employees.map((e) => (
              <label className="inline" key={e.id}>
                <input
                  type="checkbox"
                  checked={assigned.includes(e.id)}
                  onChange={(event) =>
                    setAssigned(
                      event.target.checked
                        ? [...assigned, e.id]
                        : assigned.filter((id) => id !== e.id),
                    )
                  }
                />
                {e.name}
              </label>
            ))}
          </div>
        </details>
        <label className="inline">
          <input
            type="checkbox"
            checked={draft.published}
            onChange={(e) => set('published', e.target.checked)}
          />
          Опубликовать курс
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button className="button primary" type="submit">
            Сохранить курс
          </button>
          <button className="button secondary" type="button" onClick={close}>
            Отмена
          </button>
        </div>
      </form>
    </Editor>
  );
}
export function Restaurants() {
  const { db, settings, reset } = useStore();
  return (
    <>
      <Heading
        title="Рестораны"
        description="Выберите заведение или сравните показатели всей сети."
        action={
          <Link
            className="button secondary"
            to="/управление"
            onClick={() => settings({ restaurant: 'all' })}
          >
            Сводка по сети
            <ArrowRight size={17} />
          </Link>
        }
      />
      <div className="panel list">
        {db.restaurants.map((r) => {
          const people = db.employees.filter(
            (e) => e.restaurant === r.id && e.active,
          );
          const scores = db.attempts.filter((a) =>
            people.some((e) => e.id === a.employee),
          );
          return (
            <div className="restaurant-row" key={r.id}>
              <div className="inline">
                <span className="tile">
                  <Building2 size={21} />
                </span>
                <div>
                  <h2>{r.name}</h2>
                  <p>{r.address}</p>
                </div>
              </div>
              <span className="inline">
                <UsersRound size={17} />
                {people.length} в команде
              </span>
              <span className="inline">
                <Utensils size={17} />
                {
                  db.dishes.filter((d) => d.restaurant === r.id && !d.hidden)
                    .length
                }{' '}
                блюд
              </span>
              <div>
                <span className="inline">
                  <ClipboardList size={17} />
                  {scores.length
                    ? average(scores.map((a) => a.score)) + '% средний балл'
                    : 'Нет результатов'}
                </span>
                <Meter value={average(scores.map((a) => a.score))} />
              </div>
              <Link
                className="button secondary"
                to="/управление"
                onClick={() => settings({ restaurant: r.id })}
              >
                Открыть <ArrowRight size={16} />
              </Link>
            </div>
          );
        })}
      </div>
      <div className="spaced">
        <button
          className="button danger"
          onClick={() => {
            if (window.confirm('Сбросить изменения во всех ресторанах?'))
              reset();
          }}
        >
          Сбросить демо-данные
        </button>
      </div>
    </>
  );
}
