'use client';

import Link from 'next/link';
import Logo from '@/components/Logo';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  FaHome, FaUserMd, FaCalendarAlt, FaFileMedical,
  FaPills, FaBoxes,FaBook,  FaUsers, FaBuilding, FaHandshake,FaPrescriptionBottleAlt,
  FaSignOutAlt, FaClipboardList, FaInbox, FaChartLine, FaTimes, FaShieldAlt,
} from 'react-icons/fa';

const MENUS = {
  patient: [
  { href: '/patient/dashboard', label: 'Tableau de bord', icon: FaHome },
  { href: '/patient/consultations', label: 'Consultations', icon: FaCalendarAlt },
  { href: '/patient/messages', label: 'Messages', icon: FaInbox },
  { href: '/patient/carnet', label: 'Carnet de santé', icon: FaFileMedical },
  { href: '/patient/check-ins', label: 'Check-ins', icon: FaClipboardList },
  { href: '/patient/exercices', label: 'Exercices', icon: FaChartLine },
  { href: '/patient/ordonnances', label: 'Ordonnances', icon: FaPrescriptionBottleAlt },
  { href: '/patient/programmes', label: 'Programmes', icon: FaBuilding },
  { href: '/patient/admissions', label: 'Mes candidatures', icon: FaClipboardList },
  { href: '/patient/ressources', label: 'Ressources', icon: FaBook },
    
],
  expert: [
  { href: '/', label: 'Accueil', icon: FaHome },
  { href: '/expert/dashboard', label: 'Tableau de bord', icon: FaHome },
  { href: '/expert/agenda', label: 'Agenda', icon: FaCalendarAlt },
  { href: '/expert/patients', label: 'Patients', icon: FaUsers },
  { href: '/expert/ordonnances', label: 'Ordonnances', icon: FaFileMedical },
  { href: '/expert/ressources', label: 'Ressources', icon: FaFileMedical },
  // ❌ Supprimez la ligne suivante qui fait doublon
  // { href: '/expert/patients', label: 'Patients', icon: FaUsers },
],
  centre: [
        { href: '/', label: 'Accueil', icon: FaHome },
    { href: '/centre/dashboard', label: 'Tableau de bord', icon: FaHome },
    { href: '/centre/programmes', label: 'Programmes', icon: FaClipboardList },
    { href: '/centre/admissions', label: 'Admissions', icon: FaUsers },
    { href: '/centre/campagnes', label: 'Campagnes', icon: FaChartLine },
  ],
  pharmacie: [
    { href: '/pharmacie/dashboard', label: 'Tableau de bord', icon: FaHome },
    { href: '/pharmacie/boutique', label: 'Ma boutique', icon: FaBoxes },
    { href: '/pharmacie/catalogue', label: 'Catalogue', icon: FaBook },
    { href: '/pharmacie/ordonnances', label: 'Ordonnances', icon: FaFileMedical },
    { href: '/pharmacie/notifications', label: 'Notifications', icon: FaInbox },
  ],
  admin: [
    { href: '/admin/dashboard', label: 'Tableau de bord', icon: FaHome },
    { href: '/admin/users', label: 'Utilisateurs', icon: FaUsers },
    { href: '/admin/centres', label: 'Centres', icon: FaBuilding },
    { href: '/admin/ressources', label: 'Ressources', icon: FaBook },
    { href: '/admin/parametres', label: 'Paramètres', icon: FaShieldAlt },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role || 'patient';
  const menu = MENUS[role] || [];

  return (
    <aside
      className={`
        fixed lg:sticky top-0 left-0 z-40
        w-64 h-screen bg-white border-r border-slate-200
        flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
    >
      {/* Header sidebar avec bouton fermer (mobile) */}
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        
        <div className='flex-1'>
         <Logo variant="nav" size={36} href="/" />
          <p className="text-xs text-slate-500 capitalize truncate">
            {role}
          </p>
        </div>
        <button
          onClick={onClose}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-600"
          aria-label="Fermer le menu"
        >
          <FaTimes />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menu.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                active
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="text-base" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Profil + déconnexion */}
      <div className="p-4 border-t border-slate-200">
        <Link
          href="/profile"
          className="mb-3 px-2 py-2 -mx-1 rounded-lg flex items-center gap-3 hover:bg-slate-50 transition group"
        >
          {session?.user?.image || session?.user?.avatar ? (
            <img
              src={session.user.image || session.user.avatar}
              alt="avatar"
              className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
              {(session?.user?.prenom?.[0] || '') + (session?.user?.nom?.[0] || '')}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-900 truncate group-hover:text-blue-600 transition">
              {session?.user?.prenom} {session?.user?.nom}
            </p>
            <p className="text-xs text-slate-500 truncate">{session?.user?.email}</p>
          </div>
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 transition"
        >
          <FaSignOutAlt /> Déconnexion
        </button>
      </div>
    </aside>
  );
}