import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import CheckIn from '@/models/CheckIn';
import CheckInForm from '@/components/patient/CheckInForm';
import { FaSmile, FaFrown, FaMeh, FaFire, FaCalendarAlt } from 'react-icons/fa';

async function CheckInsContent() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') {
    redirect('/login');
  }

  await dbConnect();

  const checkIns = await CheckIn.find({ patient: session.user.id })
    .sort({ date: -1 })
    .limit(30)
    .lean();

  // Calculs stats
  const total = checkIns.length;
  const rechutes = checkIns.filter((c) => c.rechute).length;
  const humeurMoyenne = total
    ? (checkIns.reduce((sum, c) => sum + c.humeur, 0) / total).toFixed(1)
    : '—';
  const envieMoyenne = total
    ? (checkIns.reduce((sum, c) => sum + c.niveauEnvie, 0) / total).toFixed(1)
    : '—';

  // Vérifier si un check-in a déjà été fait aujourd'hui
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const doneToday = checkIns.some(
    (c) => new Date(c.date).getTime() >= startOfDay.getTime()
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Mes check-ins</h1>
        <p className="text-slate-500">
          Suivez votre humeur et votre progression au quotidien
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Total</p>
          <p className="text-2xl font-bold text-slate-900">{total}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Humeur moy.</p>
          <p className="text-2xl font-bold text-green-600">{humeurMoyenne}/10</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Envie moy.</p>
          <p className="text-2xl font-bold text-orange-600">{envieMoyenne}/10</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-slate-200">
          <p className="text-xs text-slate-500">Rechutes</p>
          <p className="text-2xl font-bold text-red-600">{rechutes}</p>
        </div>
      </div>

      {/* Formulaire ou message "déjà fait" */}
      {doneToday ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-6 text-center">
          <p className="text-green-700 font-medium">
            ✅ Vous avez déjà fait votre check-in aujourd'hui. Revenez demain !
          </p>
        </div>
      ) : (
        <CheckInForm />
      )}

      {/* Historique */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">Historique</h2>
        </div>
        {checkIns.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            Aucun check-in pour le moment
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {checkIns.map((c) => {
              const Icon =
                c.humeur >= 7 ? FaSmile : c.humeur >= 4 ? FaMeh : FaFrown;
              const iconColor =
                c.humeur >= 7
                  ? 'text-green-500'
                  : c.humeur >= 4
                  ? 'text-orange-500'
                  : 'text-red-500';

              return (
                <li key={c._id.toString()} className="p-4 flex items-start gap-4">
                  <Icon className={`text-2xl mt-1 ${iconColor}`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm font-medium text-slate-900">
                        {new Date(c.date).toLocaleDateString('fr-FR', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'long',
                        })}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        Humeur {c.humeur}/10
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-50 text-orange-700">
                        Envie {c.niveauEnvie}/10
                      </span>
                      {c.rechute && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-red-50 text-red-700">
                          Rechute
                        </span>
                      )}
                    </div>
                    {c.note && (
                      <p className="text-sm text-slate-600 mt-1">{c.note}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function CheckInsPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}
    >
      <CheckInsContent />
    </Suspense>
  );
}