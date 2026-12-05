import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Programme from '@/models/Programme';
import Admission from '@/models/Admission';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'centre') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const centreId = session.user.id;

    const [programmes, admissions, enAttente, acceptees, programmesActifs] = await Promise.all([
      Programme.countDocuments({ centre: centreId }),
      Admission.countDocuments({ centre: centreId }),
      Admission.countDocuments({ centre: centreId, statut: 'en_attente' }),
      Admission.countDocuments({ centre: centreId, statut: 'acceptee' }),
      Programme.find({ centre: centreId, statut: 'publie' }).select('_id capacite titre').lean(),
    ]);

    // Places disponibles totales = sum(capacite) - sum(acceptees per programme)
    const admissionParProgramme = await Admission.aggregate([
      { $match: { centre: session.user._id, statut: 'acceptee' } },
      { $group: { _id: '$programme', count: { $sum: 1 } } },
    ]);
    const occupiedMap = new Map(admissionParProgramme.map((a) => [String(a._id), a.count]));

    let placesTotal = 0;
    let placesOccupees = 0;
    for (const p of programmesActifs) {
      placesTotal += p.capacite;
      placesOccupees += occupiedMap.get(String(p._id)) || 0;
    }

    return NextResponse.json({
      stats: {
        programmes,
        programmesActifs: programmesActifs.length,
        admissions,
        enAttente,
        acceptees,
        placesTotal,
        placesOccupees,
        placesDisponibles: Math.max(0, placesTotal - placesOccupees),
      },
    });
  } catch (error) {
    console.error('GET centre/stats error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
