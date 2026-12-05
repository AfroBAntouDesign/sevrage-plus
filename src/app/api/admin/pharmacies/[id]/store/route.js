import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import StoreItem from '@/models/StoreItem';
import Medicament from '@/models/Medicament';
import User from '@/models/User';

async function requireAdmin() {
  const session = await auth();
  if (!session) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) };
  if (session.user.role !== 'admin') return { error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) };
  return { session };
}

export async function GET(request, { params }) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();
    const { id } = await params;

    const pharmacie = await User.findById(id).select('nom prenom email telephone actif role').lean();
    if (!pharmacie || pharmacie.role !== 'pharmacie') {
      return NextResponse.json({ error: 'Pharmacie introuvable' }, { status: 404 });
    }

    const items = await StoreItem.find({ pharmacie: id })
      .populate('medicament', 'nom dci forme dosage categorie')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ pharmacie, items });
  } catch (error) {
    console.error("PHARMACIE STORE ERROR:", error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
