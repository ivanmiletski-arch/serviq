import { useLayoutEffect, useRef, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChefHat,
  ListFilter,
  ClipboardList,
  Clock,
  Flame,
  Heart,
  Medal,
  Search,
  Star,
  Trophy,
  Utensils,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  days,
  formatDate,
  learn,
  level,
  money,
  progress,
  streak,
  uid,
  type Course,
} from './model';
import { useStore } from './store';
import {
  Avatar,
  Back,
  DishPhoto,
  Empty,
  Heading,
  ListLink,
  Meter,
  SectionHead,
} from './ui';

const courseIcons = [
  BookOpen,
  Utensils,
  ClipboardList,
  ChefHat,
  ListFilter,
  Star,
  Trophy,
  Award,
  CheckCircle2,
];
function courseIcon(course: Course) {
  const Icon =
    courseIcons[Number(course.id.slice(1)) % courseIcons.length] ?? BookOpen;
  return <Icon size={20} />;
}
function useWaiter() {
  const store = useStore();
  const employee = store.db.employees[0];
  const courses = store.db.courses.filter(
    (c) => c.published && employee.assignments.includes(c.id),
  );
  return { ...store, employee, courses };
}
export function WaiterHome() {
  const { db, employee, courses } = useWaiter();
  const completed = courses.filter((c) => progress(c, employee) === 100).length;
  const total = courses.flatMap((c) => c.lessons);
  const overall = total.length
    ? Math.round(
        (total.filter((l) => employee.completed.includes(l.id)).length /
          total.length) *
          100,
      )
    : 0;
  const current = courses.find((c) => progress(c, employee) < 100);
  const upcoming = courses.find(
    (c) =>
      c.questions.length > 0 &&
      !db.attempts.some(
        (a) => a.employee === employee.id && a.course === c.id && a.passed,
      ),
  );
  const pending = courses.filter((c) => progress(c, employee) < 100);
  const lesson = current?.lessons.find(
    (l) => !employee.completed.includes(l.id),
  );
  const deadline = db.nextAssessment ?? days(3);
  const studied = total.filter((l) => employee.completed.includes(l.id)).length;
  return (
    <>
      <div className="greeting">
        <Heading
          title={`Здравствуйте, ${employee.name.split(' ')[0]}!`}
          action={
            <Link className="button secondary" to="/рейтинг">
              <Trophy size={17} />
              Рейтинг команды
            </Link>
          }
        />
      </div>
      <div className="shift">
        <section className="hero-dashboard">
          <div className="hero-copy">
            <h2>{current?.title ?? 'План обучения завершён'}</h2>
            {lesson ? (
              <p>
                {lesson.title}{' '}
                <span>
                  <Clock size={15} />
                  {lesson.minutes} мин
                </span>
              </p>
            ) : (
              <p>Закрепите знания на аттестации</p>
            )}
            <Link
              className="button hero-button"
              to={current ? '/обучение/' + current.id : '/аттестации'}
            >
              {current ? 'Продолжить урок' : 'К аттестациям'}
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
        <section className="plan">
          <div className="section-head">
            <h2>Прогресс обучения</h2>
            <strong>{overall}%</strong>
          </div>
          <Meter value={overall} />
          <p>
            Уроки {studied} из {total.length}{' '}
            <span>
              Модули {completed} из {courses.length}
            </span>
          </p>
          <div className="level">
            <Award size={20} />
            {level(employee.xp)}
            <strong>{employee.xp} XP</strong>
          </div>
        </section>
        <section className="deadline">
          <SectionHead title="Ближайшая аттестация" />
          {upcoming ? (
            <Link to={'/аттестации/' + upcoming.id}>
              <time dateTime={deadline}>
                {Number(deadline.slice(8))}
                <small>
                  {new Date(deadline + 'T12:00:00')
                    .toLocaleDateString('ru-RU', { month: 'short' })
                    .replace('.', '')}
                </small>
              </time>
              <span>
                <strong>{upcoming.title}</strong>
                <small>Проходной балл {upcoming.threshold}%</small>
              </span>
              <ArrowRight size={18} />
            </Link>
          ) : (
            <Empty>Все назначенные аттестации пройдены.</Empty>
          )}
        </section>
        <section className="queue">
          <SectionHead title="Задания" to="/обучение" label="Все модули" />
          {pending.length ? (
            pending.slice(0, 3).map((c) => (
              <ListLink
                key={c.id}
                to={'/обучение/' + c.id}
                title={c.title}
                sub={
                  c.lessons.find((l) => !employee.completed.includes(l.id))
                    ?.title ?? c.description
                }
                icon={courseIcon(c)}
                extra={
                  <span className="lesson-count">
                    {
                      c.lessons.filter((l) => employee.completed.includes(l.id))
                        .length
                    }{' '}
                    / {c.lessons.length}
                  </span>
                }
              />
            ))
          ) : (
            <Empty>Новых заданий пока нет.</Empty>
          )}
        </section>
        <section className="milestones">
          <SectionHead title="Достижения" to="/профиль" label="Профиль" />
          <div className="inline">
            <Medal size={24} />
            <div>
              <strong>{completed ? 'Уверенный старт' : 'Первый шаг'}</strong>
              <small>
                {completed
                  ? 'Завершён первый модуль'
                  : 'Завершите первый модуль'}
              </small>
            </div>
          </div>
          <div className="inline">
            <Flame size={22} />
            Серия обучения <strong>{streak(employee)} дн.</strong>
          </div>
        </section>
      </div>
    </>
  );
}

export function MenuPage() {
  const { db, employee } = useWaiter();
  const [params, setParams] = useSearchParams();
  const term = params.get('поиск') ?? '',
    category = params.get('категория') ?? '',
    filter = params.get('фильтр') ?? '';
  const selectedTab = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const tab = selectedTab.current;
    const strip = tab?.parentElement;
    if (!tab || !strip) return;
    const bounds = strip.getBoundingClientRect();
    const item = tab.getBoundingClientRect();
    if (item.left < bounds.left || item.right > bounds.right) {
      strip.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
    }
  }, [category]);
  function change(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const dishes = db.dishes.filter(
    (d) =>
      d.restaurant === employee.restaurant &&
      !d.hidden &&
      (!category || d.category === category) &&
      (!filter ||
        (filter === 'избранное'
          ? employee.favorites.includes(d.id)
          : employee.studied.includes(d.id))) &&
      [d.name, d.ingredients]
        .join(' ')
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
  );
  return (
    <>
      <Heading title="Меню ресторана" />
      <div className="toolbar">
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Поиск по меню"
            value={term}
            onChange={(e) => change('поиск', e.target.value)}
            placeholder="Поиск по меню"
          />
        </label>
        <select
          aria-label="Фильтр блюд"
          value={filter}
          onChange={(e) => change('фильтр', e.target.value)}
        >
          <option value="">Все блюда</option>
          <option value="избранное">Избранное</option>
          <option value="изучено">Изученные</option>
        </select>
      </div>
      <div className="category-strip">
        <div className="catalog-tabs" role="group" aria-label="Категории блюд">
          {['', ...db.categories].map((c) => (
            <button
              key={c}
              aria-pressed={c === category}
              ref={c === category ? selectedTab : null}
              onClick={() => change('категория', c)}
            >
              {c || 'Все'}
            </button>
          ))}
        </div>
        <label className="category-picker">
          <ListFilter size={20} />
          <select
            aria-label="Выбрать категорию"
            value={category}
            onChange={(event) => change('категория', event.target.value)}
          >
            <option value="">Все категории</option>
            {db.categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="result-count">Позиций в подборке: {dishes.length}</p>
      {dishes.length ? (
        <div className="dish-grid">
          {dishes.map((d) => (
            <Link className="dish-card" key={d.id} to={d.id}>
              <DishPhoto dish={d} />
              <div className="dish-card-copy">
                <div>
                  <h2>{d.name}</h2>
                  <p>{d.weight}</p>
                </div>
                <strong>{money(d.price)}</strong>
              </div>
              {(employee.studied.includes(d.id) ||
                employee.favorites.includes(d.id)) && (
                <div className="dish-flags">
                  {employee.favorites.includes(d.id) && (
                    <Heart size={16} aria-label="Избранное" />
                  )}
                  {employee.studied.includes(d.id) && (
                    <CheckCircle2 size={16} aria-label="Изучено" />
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <Empty>По заданным фильтрам блюда не найдены.</Empty>
      )}
    </>
  );
}
export function DishPage() {
  const { id } = useParams();
  const { db, employee, update } = useWaiter();
  const dish = db.dishes.find(
    (d) => d.id === id && !d.hidden && d.restaurant === employee.restaurant,
  );
  if (!dish)
    return (
      <>
        <Back to="/меню">Меню</Back>
        <Empty>Блюдо недоступно.</Empty>
      </>
    );
  const selected = employee.favorites.includes(dish.id),
    studied = employee.studied.includes(dish.id);
  function toggle(field: 'favorites' | 'studied', dishId: string) {
    update((data) => ({
      ...data,
      employees: data.employees.map((e) => {
        if (e.id !== employee.id) return e;
        const contains = e[field].includes(dishId);
        if (field === 'studied' && contains) return e;
        return {
          ...(field === 'studied' ? learn(e, 15) : e),
          [field]: contains
            ? e[field].filter((x) => x !== dishId)
            : [...e[field], dishId],
        };
      }),
      activity:
        field === 'studied' && !studied
          ? [
              {
                id: uid(),
                employee: employee.id,
                text: 'Изучено блюдо «' + dish?.name + '»',
                date: new Date().toISOString(),
              },
              ...data.activity,
            ]
          : data.activity,
    }));
  }
  return (
    <>
      <Back to="/меню">Меню</Back>

      <div className="detail-grid">
        <div className="detail-photo">
          <DishPhoto dish={dish} />
        </div>
        <section className="panel detail-copy">
          <Heading title={dish.name} description={dish.category} />
          <div className="detail-price">
            {money(dish.price)} <small>{dish.weight}</small>
          </div>
          <p>{dish.description}</p>
          <dl>
            {[
              ['Состав', dish.ingredients],
              ['Аллергены', dish.allergens],
              ['Подача', dish.serving],
              ['Как рекомендовать', dish.pitch],
              ['Сочетание', dish.pairing],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="actions">
            <button
              className="button primary"
              disabled={studied}
              onClick={() => toggle('studied', dish.id)}
            >
              <Check size={17} />
              {studied ? 'Изучено' : 'Отметить изученным'}
            </button>
            <button
              className="button secondary"
              aria-pressed={selected}
              onClick={() => toggle('favorites', dish.id)}
            >
              <Heart size={17} />
              {selected ? 'В избранном' : 'В избранное'}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
export function Learning() {
  const { courses, employee } = useWaiter();
  return (
    <>
      <Heading
        title="Обучение"
        description={`Завершено модулей: ${courses.filter((c) => progress(c, employee) === 100).length} из ${courses.length}`}
      />
      <div className="curriculum">
        {courses.length ? (
          courses.map((c, index) => {
            const percent = progress(c, employee);
            const next =
              c === courses.find((item) => progress(item, employee) < 100);
            return (
              <Link
                key={c.id}
                to={c.id}
                className="stage"
                aria-current={next ? 'step' : undefined}
              >
                <span className="stage-number">
                  {percent === 100 ? <Check size={18} /> : index + 1}
                </span>
                <div>
                  <h2>{c.title}</h2>
                  <p>{c.description}</p>
                </div>
                <div className="stage-status">
                  {next
                    ? 'Продолжить'
                    : percent === 100
                      ? 'Завершено'
                      : percent + '%'}
                  <Meter value={percent} />
                </div>
                <ArrowRight size={17} />
              </Link>
            );
          })
        ) : (
          <Empty>Управляющий пока не назначил модули.</Empty>
        )}
      </div>
    </>
  );
}
export function CoursePage() {
  const { id } = useParams();
  const { courses, employee, update } = useWaiter();
  const course = courses.find((c) => c.id === id);
  const [params, setParams] = useSearchParams();
  if (!course)
    return (
      <>
        <Back to="/обучение">Все модули</Back>
        <Empty>Модуль недоступен.</Empty>
      </>
    );
  const lesson =
    course.lessons.find((l) => l.id === params.get('урок')) ??
    course.lessons.find((l) => !employee.completed.includes(l.id)) ??
    course.lessons[0];
  const done = lesson && employee.completed.includes(lesson.id);
  return (
    <>
      <Back to="/обучение">Все модули</Back>
      <Heading title={course.title} description={course.description} />
      <div className="detail-grid lesson-grid">
        <aside className="panel lesson-nav">
          <h2>Уроки курса</h2>
          <Meter value={progress(course, employee)} />
          {course.lessons.map((l) => (
            <button
              key={l.id}
              aria-current={l.id === lesson?.id ? 'step' : undefined}
              onClick={() => setParams({ урок: l.id })}
            >
              {employee.completed.includes(l.id) ? (
                <CheckCircle2 size={18} />
              ) : (
                <BookOpen size={18} />
              )}
              <span>
                {l.title}
                <small>{l.minutes} мин</small>
              </span>
            </button>
          ))}
        </aside>
        <article className="panel detail-copy">
          {lesson ? (
            <>
              <span className="muted inline">
                <Clock size={16} />
                {lesson.minutes} мин
              </span>
              <h2>{lesson.title}</h2>
              {lesson.body
                .split(/\n+/)
                .filter(Boolean)
                .map((part, i) => (
                  <p key={i}>{part}</p>
                ))}
              <h3>Ситуация в зале</h3>
              <p className="example">{lesson.example}</p>
              <div className="actions">
                <button
                  className="button primary"
                  disabled={done}
                  onClick={() => {
                    update((data) => ({
                      ...data,
                      employees: data.employees.map((e) =>
                        e.id === employee.id && !e.completed.includes(lesson.id)
                          ? {
                              ...learn(e, 30),
                              completed: [...e.completed, lesson.id],
                            }
                          : e,
                      ),
                      activity: [
                        {
                          id: uid(),
                          employee: employee.id,
                          text: 'Завершён урок «' + lesson.title + '»',
                          date: new Date().toISOString(),
                        },
                        ...data.activity,
                      ],
                    }));
                    setParams({ урок: lesson.id });
                  }}
                >
                  <Check size={17} />
                  {done ? 'Урок завершён' : 'Завершить урок'}
                </button>
                {done &&
                  course.lessons.some(
                    (l) => !employee.completed.includes(l.id),
                  ) && (
                    <button
                      className="button secondary"
                      onClick={() => setParams({})}
                    >
                      Следующий урок
                      <ArrowRight size={16} />
                    </button>
                  )}
              </div>
            </>
          ) : (
            <Empty>В курсе пока нет уроков.</Empty>
          )}
          {course.questions.length > 0 && (
            <Link
              className="text-link lesson-test"
              to={'/аттестации/' + course.id}
            >
              Перейти к аттестации <ArrowRight size={16} />
            </Link>
          )}
        </article>
      </div>
    </>
  );
}
export function Assessments() {
  const { courses, db, employee } = useWaiter();
  const attempts = db.attempts
    .filter((a) => a.employee === employee.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <Heading
        title="Аттестации"
        description="Проверьте знания и отследите результаты."
      />
      <div className="panel list">
        {courses
          .filter((c) => c.questions.length)
          .map((c) => (
            <ListLink
              key={c.id}
              to={c.id}
              icon={<ClipboardList size={20} />}
              title={c.title}
              sub={`${c.questions.length} вопросов, порог ${c.threshold}%`}
              extra={
                attempts.some((a) => a.course === c.id && a.passed) ? (
                  <span className="pill">Пройдено</span>
                ) : null
              }
            />
          ))}
      </div>
      <section className="spaced">
        <SectionHead title="История попыток" />
        <div className="panel list">
          {attempts.length ? (
            attempts.map((a) => (
              <div className="record" key={a.id}>
                <div>
                  <strong>{a.title}</strong>
                  <small>{formatDate(a.date)}</small>
                </div>
                <span className={'pill ' + (a.passed ? '' : 'neutral')}>
                  {a.score}% · {a.passed ? 'зачёт' : 'повторить'}
                </span>
              </div>
            ))
          ) : (
            <Empty>История появится после первой попытки.</Empty>
          )}
        </div>
      </section>
    </>
  );
}
export function Quiz() {
  const { id } = useParams();
  const { courses } = useWaiter();
  const course = courses.find((c) => c.id === id && c.questions.length);
  return course ? (
    <QuizRun key={course.id} course={course} />
  ) : (
    <>
      <Back to="/аттестации">Аттестации</Back>
      <Empty>Тест недоступен.</Empty>
    </>
  );
}
function QuizRun({ course }: { course: Course }) {
  const { employee, update } = useWaiter();
  const [answers, setAnswers] = useState<number[][]>([]);
  const [chosen, setChosen] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const question = course.questions[answers.length];
  const correct = (actual: number[], expected: number[]) =>
    actual.length === expected.length &&
    expected.every((i) => actual.includes(i));
  const score = Math.round(
    (answers.reduce(
      (sum, a, i) => sum + Number(correct(a, course.questions[i].answers)),
      0,
    ) *
      100) /
      course.questions.length,
  );
  const passed = score >= course.threshold;
  function next() {
    if (!chosen.length || submitted) return;
    const updated = [...answers, chosen];
    if (updated.length !== course.questions.length) {
      setAnswers(updated);
      setChosen([]);
      return;
    }
    const result = Math.round(
      (updated.reduce(
        (sum, a, i) => sum + Number(correct(a, course.questions[i].answers)),
        0,
      ) *
        100) /
        course.questions.length,
    );
    const success = result >= course.threshold;
    const attempt = {
      id: uid(),
      employee: employee.id,
      course: course.id,
      title: course.title,
      score: result,
      passed: success,
      date: new Date().toISOString(),
    };
    const saved = update((data) => ({
      ...data,
      attempts: [...data.attempts, attempt],
      activity: [
        {
          id: uid(),
          employee: employee.id,
          text: `Аттестация «${course.title}» — ${result}%`,
          date: attempt.date,
        },
        ...data.activity,
      ],
      employees: data.employees.map((e) =>
        e.id === employee.id
          ? learn(
              e,
              success &&
                !data.attempts.some(
                  (a) =>
                    a.employee === e.id && a.course === course.id && a.passed,
                )
                ? 60
                : 0,
            )
          : e,
      ),
    }));
    if (saved) {
      setAnswers(updated);
      setChosen([]);
      setSubmitted(true);
    }
  }
  return (
    <>
      <Back to="/аттестации">Аттестации</Back>
      <Heading
        title={course.title}
        description={`Проходной балл: ${course.threshold}%`}
      />
      {!submitted && question ? (
        <motion.section
          key={question.id}
          initial={{ opacity: 0.6, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16 }}
          className="panel quiz"
        >
          <div className="quiz-meta">
            <span>
              Вопрос {answers.length + 1} из {course.questions.length}
            </span>
            <span>
              {question.kind === 'multiple'
                ? 'Несколько ответов'
                : question.kind === 'scenario'
                  ? 'Ситуация в зале'
                  : 'Один ответ'}
            </span>
          </div>
          <Meter
            value={((answers.length + 1) / course.questions.length) * 100}
          />
          <fieldset>
            <legend>{question.prompt}</legend>
            {question.options.map((option, i) => (
              <label className="answer" key={i}>
                <input
                  type={question.kind === 'multiple' ? 'checkbox' : 'radio'}
                  name={question.id}
                  checked={chosen.includes(i)}
                  onChange={() =>
                    setChosen(
                      question.kind === 'multiple'
                        ? chosen.includes(i)
                          ? chosen.filter((x) => x !== i)
                          : [...chosen, i]
                        : [i],
                    )
                  }
                />
                {option}
              </label>
            ))}
          </fieldset>
          <button
            className="button primary"
            disabled={!chosen.length}
            onClick={next}
          >
            {answers.length + 1 === course.questions.length
              ? 'Отправить тест'
              : 'Следующий вопрос'}{' '}
            <ArrowRight size={17} />
          </button>
        </motion.section>
      ) : (
        <section className="panel quiz">
          <div className="score" role="status">
            {score}%
          </div>
          <h2>{passed ? 'Аттестация пройдена' : 'Нужно повторить материал'}</h2>
          <p>Разбор ответов</p>
          <div className="review-list">
            {course.questions.map((q, i) => (
              <div
                key={q.id}
                className={correct(answers[i], q.answers) ? 'right' : 'wrong'}
              >
                <strong>
                  {correct(answers[i], q.answers) ? 'Верно. ' : 'Ошибка. '}
                  {q.prompt}
                </strong>
                <p>
                  Правильный ответ:{' '}
                  {q.answers.map((j) => q.options[j]).join(', ')}.
                </p>
                <p>{q.explanation}</p>
              </div>
            ))}
          </div>
          <button
            className="button primary"
            onClick={() => {
              setAnswers([]);
              setChosen([]);
              setSubmitted(false);
            }}
          >
            Пройти ещё раз
          </button>
        </section>
      )}
    </>
  );
}
export function Profile() {
  const { db, employee, prefs, settings, reset } = useWaiter();
  const navigate = useNavigate();
  const attempts = db.attempts.filter((a) => a.employee === employee.id);
  const earned = [
    employee.completed.length > 0 ? 'Первый урок' : null,
    employee.studied.length >= 3 ? 'Знаток меню' : null,
    attempts.some((a) => a.score === 100) ? 'Без ошибок' : null,
  ].filter(Boolean);
  return (
    <>
      <Heading
        title="Мой профиль"
        description="Ваши результаты и настройки приложения."
      />
      <div className="detail-grid">
        <section className="panel detail-copy">
          <div className="profile-id">
            <Avatar name={employee.name} photo />
            <div>
              <h2>{employee.name}</h2>
              <p>{employee.position}</p>
            </div>
          </div>
          <dl>
            <div>
              <dt>В команде с</dt>
              <dd>{formatDate(employee.joined)}</dd>
            </div>
            <div>
              <dt>Уровень</dt>
              <dd>
                {level(employee.xp)} · {employee.xp} XP
              </dd>
            </div>
            <div>
              <dt>Серия обучения</dt>
              <dd>{streak(employee)} дн. подряд</dd>
            </div>
          </dl>
          <SectionHead title="Достижения" />
          <div className="chips">
            {earned.map((a) => (
              <span className="pill inline" key={a}>
                <Award size={16} />
                {a}
              </span>
            ))}
          </div>
          <Link className="text-link lesson-test" to="/рейтинг">
            Рейтинг команды <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel detail-copy">
          <h2>Настройки</h2>
          <label>
            Тема
            <select
              value={prefs.theme}
              onChange={(e) =>
                settings({
                  theme: e.target.value === 'dark' ? 'dark' : 'light',
                })
              }
            >
              <option value="light">Светлая</option>
              <option value="dark">Тёмная</option>
            </select>
          </label>
          <div className="actions">
            <button
              className="button secondary"
              onClick={() => {
                settings({ role: 'manager' });
                navigate('/управление');
              }}
            >
              Режим управляющего
            </button>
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
        </section>
      </div>
      <section className="spaced">
        <SectionHead
          title="История обучения"
          to="/аттестации"
          label="Аттестации"
        />
        <div className="panel list">
          {db.courses
            .flatMap((c) => c.lessons)
            .filter((l) => employee.completed.includes(l.id))
            .map((l) => (
              <div className="record" key={l.id}>
                <strong>{l.title}</strong>
                <span className="pill">Завершено</span>
              </div>
            ))}
          {db.activity
            .filter((a) => a.employee === employee.id)
            .sort((a, b) => b.date.localeCompare(a.date))
            .slice(0, 8)
            .map((a) => (
              <div className="record" key={a.id}>
                <strong>{a.text}</strong>
                <small>{formatDate(a.date)}</small>
              </div>
            ))}
        </div>
      </section>
    </>
  );
}
export function Leaderboard() {
  const { db, employee } = useWaiter();
  const ranking = db.employees
    .filter((e) => e.active && e.restaurant === employee.restaurant)
    .sort((a, b) => b.xp - a.xp);
  return (
    <>
      <Back to="/обзор">Обзор</Back>
      <Heading
        title="Рейтинг команды"
        description={`Накопленный опыт на ${formatDate(days())}`}
      />
      <div className="panel list">
        {ranking.map((e, i) => (
          <div className="record" key={e.id}>
            <div className="inline">
              <span className="rank">{i + 1}</span>
              <Avatar name={e.name} />
              <div>
                <strong>
                  {e.name}
                  {e.id === employee.id ? ' (вы)' : ''}
                </strong>
                <small>{level(e.xp)}</small>
              </div>
            </div>
            <strong>{e.xp} XP</strong>
          </div>
        ))}
      </div>
    </>
  );
}
