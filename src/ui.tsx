import type { ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  UtensilsCrossed,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { initials, type Dish } from './model';

export function Logo() {
  return (
    <span className="logo">
      <span className="logo-mark">
        <UtensilsCrossed size={19} />
      </span>
      <span>
        restovant<span className="logo-point">.</span>
      </span>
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
  return (
    <span className="avatar" aria-hidden="true">
      {photo ? (
        <img
          src="/portrait.webp"
          alt=""
          onError={(e) => {
            e.currentTarget.hidden = true;
          }}
        />
      ) : null}
      {initials(name)}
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
    <progress className="meter" aria-label={label} value={value} max={100} />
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
  return (
    <div
      className="dish-photo food-sprite"
      role="img"
      aria-label={dish.name + ' — иллюстрация подачи'}
      style={{
        backgroundPosition: `${(dish.image % 3) * 50}% ${Math.floor(dish.image / 3) * 50}%`,
      }}
    />
  );
}
