import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Ressource from '@/models/Ressource';

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    await dbConnect();

    const [totalUsers, patients, experts, centres, pharmacies, admins] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: 'expert' }),
      User.countDocuments({ role: 'centre' }),
      User.countDocuments({ role: 'pharmacie' }),
      User.countDocuments({ role: 'admin' }),
    ]);

    const recentUsers = await User.find()
      .select('email nom prenom role createdAt actif')
      .sort({ createdAt: -1 })
      .limit(8)
      .lean();

    const pendingResources = await Ressource.find({ statut: 'en_attente' })
      .select('titre type createdAt auteur')
      .populate('auteur', 'nom prenom')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();

    // Activity: signups per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const activity = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    return NextResponse.json({
      kpis: { totalUsers, patients, experts, centres, pharmacies, admins },
      recentUsers,
      pendingResources,
      activity,
    });
  } catch (error) {
    console.error('GET admin stats error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
