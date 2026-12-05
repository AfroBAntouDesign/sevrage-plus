import Link from 'next/link';
import { FaCalendarAlt, FaArrowLeft } from 'react-icons/fa';

export default function ExpertAgendaPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <Link href="/expert/dashboard" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6">
        <FaArrowLeft /> Retour au tableau de bord
      </Link>
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-xl mx-auto">
        <FaCalendarAlt className="text-slate-300 text-5xl mx-auto mb-4" />
        <h1 className="text-xl font-bold text-slate-900 mb-2">Agenda</h1>
        <p className="text-slate-600 text-sm">
          La vue calendrier de vos consultations est en cours de développement.
          En attendant, retrouvez toutes vos consultations dans la section dédiée.
        </p>
        <Link
          href="/expert/consultations"
          className="mt-6 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium"
        >
          Voir mes consultations
        </Link>
      </div>
    </div>
  );
}
