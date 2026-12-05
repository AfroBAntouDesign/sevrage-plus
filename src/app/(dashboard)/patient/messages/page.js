'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FaUserMd, FaChevronRight, FaSpinner, FaComments } from 'react-icons/fa';

export default function PatientMessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get all experts the patient has consulted with
    fetch('/api/consultations')
      .then((r) => r.json())
      .then(async (data) => {
        const consultations = data.consultations || [];
        const expertIds = [...new Set(consultations.map((c) => c.expert?._id).filter(Boolean))];

        // Fetch conversation details for each expert
        const convs = await Promise.all(
          expertIds.map(async (eid) => {
            try {
              const res = await fetch(`/api/conversations/${eid}`);
              const d = await res.json();
              return d.conversation || null;
            } catch { return null; }
          })
        );

        // Also include experts with no conversation yet
        const expertMap = new Map();
        consultations.forEach((c) => {
          if (c.expert?._id && !expertMap.has(c.expert._id)) {
            expertMap.set(c.expert._id, c.expert);
          }
        });

        const merged = expertIds.map((eid) => {
          const conv = convs.find((c) => c && String(c.expert?._id) === String(eid));
          const expert = expertMap.get(eid);
          const lastMsg = conv?.messages?.[conv.messages.length - 1];
          return {
            expertId: eid,
            expert,
            lastMessage: lastMsg?.contenu || '',
            lastDate: lastMsg?.createdAt || conv?.derniereActivite || null,
            unread: conv?.messages?.filter((m) => m.role === 'expert' && !m.lu).length || 0,
          };
        }).sort((a, b) => {
          const da = a.lastDate ? new Date(a.lastDate) : 0;
          const db = b.lastDate ? new Date(b.lastDate) : 0;
          return db - da;
        });

        setConversations(merged);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Messages</h1>
        <p className="text-slate-600 mt-1">Échangez avec vos experts</p>
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500">
          <FaSpinner className="animate-spin inline mr-2" /> Chargement…
        </div>
      ) : conversations.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <FaComments className="text-slate-300 text-4xl mx-auto mb-3" />
          <p className="text-slate-600">Aucune conversation. Consultez un expert pour démarrer.</p>
          <Link href="/patient/consultations/nouvelle" className="mt-4 inline-block text-blue-600 font-medium text-sm hover:underline">
            Demander une consultation →
          </Link>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm divide-y divide-slate-100">
          {conversations.map((c) => (
            <Link
              key={c.expertId}
              href={`/patient/messages/${c.expertId}`}
              className="flex items-center gap-4 p-4 hover:bg-slate-50 transition group"
            >
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center shrink-0">
                <FaUserMd />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-900 truncate">
                    Dr. {c.expert?.prenom} {c.expert?.nom}
                  </p>
                  {c.unread > 0 && (
                    <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {c.unread}
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500 truncate">
                  {c.lastMessage || 'Démarrer la conversation…'}
                </p>
              </div>
              <FaChevronRight className="text-slate-400 group-hover:translate-x-1 transition shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
