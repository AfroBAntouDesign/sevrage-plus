import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Notification from '@/models/Notification';

async function requireAdmin() {
  const session = await auth();
  if (!session) return { error: NextResponse.json({ error: 'Non autorisé' }, { status: 401 }) };
  if (session.user.role !== 'admin') return { error: NextResponse.json({ error: 'Accès refusé' }, { status: 403 }) };
  return { session };
}

export async function POST(request) {
  try {
    const guard = await requireAdmin();
    if (guard.error) return guard.error;
    await dbConnect();
    const { destinataire, titre, message, type } = await request.json();
    if (!destinataire || !titre || !message) {
      return NextResponse.json({ error: 'destinataire, titre et message requis' }, { status: 400 });
    }
    const notif = await Notification.create({
      destinataire,
      expediteur: guard.session.user.id,
      titre,
      message,
      type: type || 'avertissement',
    });
    return NextResponse.json({ notification: notif }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
