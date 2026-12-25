import { dishPhotoIndex } from './seed';
import { useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { initials, type Dish } from './model';

export function Logo() {
  return (
    <span className="logo">
      <img width="42" height="42" src="/icon.svg" alt="" />
      <span>Restovant</span>
    </span>
  );
}
export function Avatar({
  name,
  photo = false,
}: {
  name: string;
  photo?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="avatar" aria-hidden="true">
      {photo && !failed ? (
        <img src="/portrait.webp" alt="" onError={() => setFailed(true)} />
      ) : (
        initials(name)
      )}
    </span>
  );
}
export function Meter({
  value,
  label = 'Прогресс',
}: {
  value: number;
  label?: string;
}) {
  return (
    <span
      className="meter"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ transform: 'scaleX(' + value / 100 + ')' }} />
    </span>
  );
}
export function Heading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="heading">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function SectionHead({
  title,
  to,
  label = 'Смотреть все',
}: {
  title: string;
  to?: string;
  label?: string;
}) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {to && (
        <Link className="text-link" to={to}>
          {label}
          <ArrowUpRight size={15} />
        </Link>
      )}
    </div>
  );
}
export function Back({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link className="back" to={to}>
      <ArrowLeft size={17} />
      {children}
    </Link>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
export function ListLink({
  to,
  icon,
  title,
  sub,
  extra,
}: {
  to: string;
  icon: ReactNode;
  title: string;
  sub: string;
  extra?: ReactNode;
}) {
  return (
    <Link to={to} className="list-link">
      <span className="tile">{icon}</span>
      <span className="list-title">
        <strong>{title}</strong>
        <small>{sub}</small>
      </span>
      {extra}
      <ChevronRight size={17} className="chevron" />
    </Link>
  );
}

export function DishPhoto({ dish }: { dish: Dish }) {
  if (dish.photo)
    return (
      <img
        className="dish-photo"
        src={dish.photo}
        alt={dish.name}
        loading="lazy"
      />
    );
  const index = dishPhotoIndex(dish.id);
  const position = (index ?? dish.image) % 9;
  return (
    <div
      className="dish-photo food-sprite"
      role="img"
      aria-label={dish.name + ' — иллюстрация подачи'}
      style={{
        backgroundImage:
          index === undefined
            ? 'var(--image-menu)'
            : 'var(--sheet-' + Math.floor(index / 9) + ')',
        backgroundPosition: `${1 + (position % 3) * 49}% ${1 + Math.floor(position / 3) * 49}%`,
      }}
    />
  );
}
