'use client';

import { useEffect, useState } from 'react';

export default function FooterCopyright() {
  const [year, setYear] = useState(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <p className="text-sm text-slate-400">
      © {year ?? '...'} SEVRAGE + · Cameroun
    </p>
  );
}