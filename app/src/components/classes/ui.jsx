// The few pieces every class screen shares, sized for a thumb.
import React from 'react';

export const FIELD = 'w-full p-2 border border-[#C9BFA8] text-base bg-white text-[#1A1815] min-h-[44px] focus:outline focus:outline-2 focus:outline-[#B85838]';
const BASE = 'px-3 py-2 min-h-[44px] text-sm border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
export const Btn = ({ main = false, on = false, className = '', ...p }) => (
  <button
    type="button"
    className={`${BASE} ${main || on ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#C9BFA8]'} ${className}`}
    {...p}
  />
);
export const Card = ({ title, children, ...p }) => (
  <section className="border border-[#E8E4DC] bg-white p-3 sm:p-4 space-y-3" {...p}>
    {title && (
      <h3 className="text-base font-semibold text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>
        {title}
      </h3>
    )}
    {children}
  </section>
);
export const Say = ({ children, ...p }) => (
  <p className="text-sm text-[#5A5751]" {...p}>
    {children}
  </p>
);
export const Note = ({ children }) =>
  children ? (
    <p role="status" className="text-sm text-[#1A1815] border-l-4 border-[#B85838] pl-2">
      {children}
    </p>
  ) : null;
export const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
