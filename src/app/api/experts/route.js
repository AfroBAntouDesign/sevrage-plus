import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET() {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    await dbConnect();

    const experts = await User.find({ role: 'expert', actif: true })
      .select('nom prenom email avatar')
      .lean();

    return NextResponse.json({ experts });
  } catch (error) {
    console.error('GET experts error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}