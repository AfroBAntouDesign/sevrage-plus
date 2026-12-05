'use client';

import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { FaUserCircle, FaBars } from 'react-icons/fa';
import Logo from '@/components/Logo';

export default function Header({ onMenuClick }) {
  const { data: session } = useSession();
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    setDateStr(
      new Date().toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    );
  }, []);

  return (
    <header className="bg-white border-b border-slate-200 px-4 lg:px-6 py-4 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {/* Bouton hamburger — visible uniquement sur mobile */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-700"
          aria-label="Ouvrir le menu"
        >
          <FaBars className="text-xl" />
        </button>


         {/* Logo Header (visible sur desktop, masqué sur mobile si on manque de place) */}
    <div className="hidden sm:block">
      <Logo variant="header" size={32} href="/" withText={false} />
    </div>

    <div className="ml-2">
      <h2 className="text-lg font-semibold text-slate-800">
        Bonjour {session?.user?.prenom || session?.user?.nom || 'utilisateur'} 👋
      </h2>
      <p className="text-xs text-slate-500">{dateStr || '\u00A0'}</p>
    </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            Bonjour {session?.user?.prenom || session?.user?.nom || 'utilisateur'} 👋
          </h2>
          <p className="text-xs text-slate-500">{dateStr || '\u00A0'}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <FaUserCircle className="text-3xl text-slate-400" />
      </div>
    </header>
  );
}