import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Medicament from '@/models/Medicament';
import StoreItem from '@/models/StoreItem';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const [medicaments, items] = await Promise.all([
      Medicament.find({ actif: true }).sort({ nom: 1 }).lean(),
      StoreItem.find({ pharmacie: session.user.id }).lean(),
    ]);

    const byMed = new Map(items.map((i) => [String(i.medicament), i]));
    const catalogue = medicaments.map((m) => ({
      ...m,
      storeItem: byMed.get(String(m._id)) || null,
    }));

    return NextResponse.json({ catalogue });
  } catch (error) {
    console.error('GET pharmacie/catalogue error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
