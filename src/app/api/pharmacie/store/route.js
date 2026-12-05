import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import StoreItem from '@/models/StoreItem';
import Medicament from '@/models/Medicament';

export async function GET() {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const items = await StoreItem.find({ pharmacie: session.user.id })
      .populate('medicament', 'nom dci forme dosage categorie ordonnanceRequise')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ items });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    if (session.user.role !== 'pharmacie') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    await dbConnect();

    const { medicament, prix, stock } = await request.json();
    if (!medicament || prix == null) {
      return NextResponse.json({ error: 'Médicament et prix requis' }, { status: 400 });
    }

    const med = await Medicament.findById(medicament);
    if (!med || !med.actif) {
      return NextResponse.json({ error: 'Médicament indisponible' }, { status: 400 });
    }

    const existing = await StoreItem.findOne({ pharmacie: session.user.id, medicament });
    if (existing) {
      return NextResponse.json({ error: 'Déjà dans votre boutique' }, { status: 400 });
    }

    const item = await StoreItem.create({
      pharmacie: session.user.id,
      medicament,
      prix,
      stock: stock || 0,
      publie: true,
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    console.error('POST pharmacie/store error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
