import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';

// GET — détail + incrémenter les vues
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();
    const { id } = await params;

    const ressource = await Ressource.findByIdAndUpdate(
      id,
      { $inc: { vues: 1 } },
      { new: true }
    )
      .populate('auteur', 'nom prenom')
      .lean();

    if (!ressource) {
      return NextResponse.json({ error: 'Ressource introuvable' }, { status: 404 });
    }

    return NextResponse.json({ ressource });
  } catch (error) {
    console.error('GET ressource error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();
    const { id } = await params;

    const ressource = await Ressource.findById(id);
    if (!ressource) {
      return NextResponse.json({ error: 'Ressource introuvable' }, { status: 404 });
    }

    if (
      ressource.auteur.toString() !== session.user.id &&
      session.user.role !== 'admin'
    ) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const body = await request.json();
    const champs = [
      'titre', 'contenu', 'type', 'urlVideo',
      'imageCouverture', 'tags', 'statut',
    ];
    for (const champ of champs) {
      if (body[champ] !== undefined) ressource[champ] = body[champ];
    }

    await ressource.save();
    return NextResponse.json({ ressource });
  } catch (error) {
    console.error('PATCH ressource error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();
    const { id } = await params;

    const ressource = await Ressource.findById(id);
    if (!ressource) {
      return NextResponse.json({ error: 'Ressource introuvable' }, { status: 404 });
    }

    if (
      ressource.auteur.toString() !== session.user.id &&
      session.user.role !== 'admin'
    ) {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    await ressource.deleteOne();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE ressource error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}