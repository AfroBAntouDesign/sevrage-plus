import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Ressource from '@/models/Ressource';

export async function GET(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const mine = searchParams.get('mine') === 'true';
    const aValider = searchParams.get('aValider') === 'true';

    let query = {};

    if (aValider) {
      // Experts et admins : ressources à valider
      if (!['expert', 'admin'].includes(session.user.role)) {
        return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
      }
      query.statut = 'en_attente';
      query.soumisParPatient = true;
    } else if (mine) {
      // Mes ressources (auteur = moi)
      query.auteur = session.user.id;
    } else {
      // Public : uniquement les publiées
      query.statut = 'publie';
    }

    if (type) query.type = type;

    const ressources = await Ressource.find(query)
      .populate('auteur', 'nom prenom role')
      .populate('valideParExpert', 'nom prenom')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ ressources });
  } catch (error) {
    console.error('GET ressources error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });

    await dbConnect();

    const body = await request.json();
    const { titre, contenu, type, urlVideo, tags } = body;

    if (!titre || !contenu) {
      return NextResponse.json(
        { error: 'Titre et contenu requis' },
        { status: 400 }
      );
    }

    // Patient : soumission en attente de validation
    if (session.user.role === 'patient') {
      const ressource = await Ressource.create({
        auteur: session.user.id,
        soumisParPatient: true,
        titre,
        contenu,
        type: type || 'temoignage',
        urlVideo: urlVideo || '',
        tags: tags || [],
        statut: 'en_attente',
      });
      return NextResponse.json({ ressource }, { status: 201 });
    }

    // Expert / admin : publication directe
    if (['expert', 'admin'].includes(session.user.role)) {
      const ressource = await Ressource.create({
        auteur: session.user.id,
        soumisParPatient: false,
        valideParExpert: session.user.id,
        titre,
        contenu,
        type: type || 'article',
        urlVideo: urlVideo || '',
        tags: tags || [],
        statut: 'publie',
      });
      return NextResponse.json({ ressource }, { status: 201 });
    }

    return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });
  } catch (error) {
    console.error('POST ressource error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}