'use client';

import { useTimesheet } from './provider';

export function MoneyToggle() {
  const { showMoney, setShowMoney } = useTimesheet();

  return (
    <button
      type="button"
      className="ts-switch ts-switch-quiet"
      onClick={() => setShowMoney(!showMoney)}
      aria-pressed={showMoney}
    >
      <span>Show money</span>
      <span className={`ts-switch-track${showMoney ? ' is-on' : ''}`}>
        <span className="ts-switch-thumb" />
      </span>
    </button>
  );
}
