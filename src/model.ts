export type Role = 'waiter' | 'manager';
export type Question = {
  id: string;
  kind: 'single' | 'multiple' | 'scenario';
  prompt: string;
  options: string[];
  answers: number[];
  explanation: string;
};
export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  body: string;
  example: string;
};
export type Course = {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  questions: Question[];
  threshold: number;
  published: boolean;
};
export type Dish = {
  id: string;
  restaurant: string;
  category: string;
  name: string;
  description: string;
  ingredients: string;
  allergens: string;
  weight: string;
  price: number;
  serving: string;
  pitch: string;
  pairing: string;
  photo: string;
  image: number;
  hidden: boolean;
};
export type Employee = {
  id: string;
  restaurant: string;
  name: string;
  position: string;
  joined: string;
  active: boolean;
  assignments: string[];
  completed: string[];
  favorites: string[];
  studied: string[];
  xp: number;
  days: string[];
};
export type Attempt = {
  id: string;
  employee: string;
  course: string;
  title: string;
  score: number;
  passed: boolean;
  date: string;
};
export type Activity = {
  id: string;
  employee: string;
  text: string;
  date: string;
};
export type Database = {
  nextAssessment?: string;
  restaurants: { id: string; name: string; address: string }[];
  categories: string[];
  dishes: Dish[];
  employees: Employee[];
  courses: Course[];
  attempts: Attempt[];
  activity: Activity[];
};
export const uid = () => crypto.randomUUID();
export const days = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};
export const formatDate = (date: string) =>
  new Date(date.length === 10 ? date + 'T12:00:00' : date).toLocaleDateString(
    'ru-RU',
    { day: 'numeric', month: 'long', year: 'numeric' },
  );
export const money = (value: number) => value.toLocaleString('ru-RU') + ' ₽';
export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');
export const learn = (e: Employee, xp: number): Employee => ({
  ...e,
  xp: e.xp + xp,
  days: Array.from(new Set([...e.days, days()])),
});
export const progress = (course: Course, employee: Employee) =>
  course.lessons.length
    ? Math.round(
        (course.lessons.filter((l) => employee.completed.includes(l.id))
          .length /
          course.lessons.length) *
          100,
      )
    : 0;
export const level = (xp: number) =>
  xp >= 600
    ? 'Наставник'
    : xp >= 300
      ? 'Профессионал'
      : xp >= 100
        ? 'Практик'
        : 'Стажёр';
export function streak(employee: Employee) {
  let offset = employee.days.includes(days()) ? 0 : -1;
  let count = 0;
  while (employee.days.includes(days(offset--))) count++;
  return count;
}
