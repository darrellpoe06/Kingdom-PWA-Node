// First name and last name, side by side, wherever a new person makes an account (DR-2457).
import React from 'react';

export const wholeName = (f) => `${f.name || ''} ${f.last || ''}`.trim().replace(/\s+/g, ' ');

export default function TwoNames({ first, last, set, inputCls, labelCls }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <div>
        <label htmlFor="pa-name" className={labelCls}>
          First name
        </label>
        <input id="pa-name" type="text" maxLength={60} value={first} onChange={set('name')} className={inputCls} autoComplete="given-name" />
      </div>
      <div>
        <label htmlFor="pa-last" className={labelCls}>
          Last name
        </label>
        <input id="pa-last" type="text" maxLength={60} value={last} onChange={set('last')} className={inputCls} autoComplete="family-name" />
      </div>
    </div>
  );
}
