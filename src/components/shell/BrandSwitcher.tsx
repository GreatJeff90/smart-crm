'use client';

import { useCrmStore } from '@/hooks/useCrmStore';

export function BrandSwitcher() {
  const { db, activeBrand, switchBrand } = useCrmStore();
  const activeBrands = db.businesses.filter((b) => !b.archived);

  return (
    <select
      aria-label="Active brand"
      value={activeBrand.id}
      onChange={(e) => switchBrand(e.target.value)}
      className="min-h-9 max-w-[140px] rounded-[7px] border border-[#dce3e4] bg-white px-2 py-1.5 text-xs font-semibold text-[#172c32] focus:outline-2 focus:outline-[#85b3a3] sm:max-w-[220px] sm:px-2.5"
    >
      {activeBrands.map((b) => (
        <option key={b.id} value={b.id}>
          {b.name}
        </option>
      ))}
    </select>
  );
}
