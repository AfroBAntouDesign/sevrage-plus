import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import dbConnect from '@/lib/mongodb';
import Conversation from '@/models/Conversation';
import User from '@/models/User';

async function resolveParticipants(session, otherId) {
  const me = await User.findById(session.user.id).select('role').lean();
  if (!me) return null;
  if (me.role === 'expert') return { expertId: session.user.id, patientId: otherId, myRole: 'expert' };
  if (me.role === 'patient') return { expertId: otherId, patientId: session.user.id, myRole: 'patient' };
  return null;
}

// GET messages — polling, optional ?since=ISO
export async function GET(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    await dbConnect();

    const { patientId: otherId } = await params;
    const parts = await resolveParticipants(session, otherId);
    if (!parts) return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });

    const { searchParams } = new URL(request.url);
    const since = searchParams.get('since');

    const conv = await Conversation.findOne({ expert: parts.expertId, patient: parts.patientId }).lean();
    if (!conv) return NextResponse.json({ messages: [] });

    let messages = conv.messages || [];
    if (since) {
      const sinceDate = new Date(since);
      messages = messages.filter((m) => new Date(m.createdAt) > sinceDate);
    }

    return NextResponse.json({
      messages,
      derniereActivite: conv.derniereActivite,
    });
  } catch (error) {
    console.error('GET messages error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}

// POST — send a message
export async function POST(request, { params }) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    await dbConnect();

    const { patientId: otherId } = await params;
    const parts = await resolveParticipants(session, otherId);
    if (!parts) return NextResponse.json({ error: 'Rôle non autorisé' }, { status: 403 });

    const { contenu } = await request.json();
    if (!contenu || !contenu.trim()) {
      return NextResponse.json({ error: 'Message vide' }, { status: 400 });
    }

    let conv = await Conversation.findOne({ expert: parts.expertId, patient: parts.patientId });
    if (!conv) {
      conv = await Conversation.create({ expert: parts.expertId, patient: parts.patientId });
    }

    const newMessage = {
      auteur: session.user.id,
      role: parts.myRole,
      contenu: contenu.trim(),
      lu: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    conv.messages.push(newMessage);
    conv.derniereActivite = new Date();
    await conv.save();

    return NextResponse.json({ message: newMessage }, { status: 201 });
  } catch (error) {
    console.error('POST message error:', error);
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
}
