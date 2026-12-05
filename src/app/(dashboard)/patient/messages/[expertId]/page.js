'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  FaArrowLeft, FaPaperPlane, FaSpinner, FaUserMd, FaVideo, FaPhone,
} from 'react-icons/fa';

export default function PatientChatPage() {
  const { expertId } = useParams();
  const router = useRouter();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expert, setExpert] = useState(null);
  const [meRole, setMeRole] = useState('patient');

  const pollRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    fetch(`/api/conversations/${expertId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.conversation) {
          setMessages(d.conversation.messages || []);
          setExpert(d.conversation.expert || null);
        }
        if (d.me) setMeRole(d.me);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [expertId]);

  useEffect(() => {
    pollRef.current = setInterval(async () => {
      try {
        const last = messages[messages.length - 1];
        const since = last ? new Date(last.createdAt).toISOString() : null;
        const url = `/api/conversations/${expertId}/messages${since ? `?since=${encodeURIComponent(since)}` : ''}`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.messages && data.messages.length > 0) {
          setMessages((prev) => {
            const ids = new Set(prev.map((m) => String(m._id || m.createdAt)));
            const newOnes = data.messages.filter((m) => !ids.has(String(m._id || m.createdAt)));
            return [...prev, ...newOnes];
          });
        }
      } catch {}
    }, 3000);
    return () => clearInterval(pollRef.current);
  }, [expertId, messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = newMessage.trim();
    if (!text || sending) return;
    setSending(true);
    const res = await fetch(`/api/conversations/${expertId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contenu: text }),
    });
    setSending(false);
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
      setNewMessage('');
    }
  }, [newMessage, sending, expertId]);

  function openJitsi(mode) {
    const room = `sevrageplus-${expertId.slice(-8)}-${mode}`;
    window.open(`https://meet.jit.si/${room}`, '_blank');
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <button onClick={() => router.push('/patient/messages')} className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-4">
        <FaArrowLeft /> Retour aux messages
      </button>

      <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col" style={{ height: 'calc(100vh - 180px)', minHeight: '500px' }}>
        {/* Header */}
        <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center">
              <FaUserMd />
            </div>
            <div>
              <p className="font-semibold text-slate-900">
                Dr. {expert?.prenom} {expert?.nom}
              </p>
              <p className="text-xs text-slate-500">Expert médical</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => openJitsi('video')} className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg" title="Vidéo">
              <FaVideo />
            </button>
            <button onClick={() => openJitsi('audio')} className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg" title="Appel vocal">
              <FaPhone />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {loading ? (
            <div className="text-center text-slate-500 text-sm py-8"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>
          ) : messages.length === 0 ? (
            <div className="text-center text-slate-500 text-sm py-8">Aucun message. Commencez la conversation.</div>
          ) : (
            messages.map((m, i) => {
              const mine = m.role === meRole;
              return (
                <div key={m._id || i} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    mine ? 'bg-blue-600 text-white' : 'bg-white text-slate-900 border border-slate-200'
                  }`}>
                    <p className="whitespace-pre-wrap break-words">{m.contenu}</p>
                    <p className={`text-[10px] mt-1 ${mine ? 'text-blue-100' : 'text-slate-400'}`}>
                      {new Date(m.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Input */}
        <div className="p-3 border-t border-slate-100">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Écrire un message…"
              className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={sendMessage}
              disabled={sending || !newMessage.trim()}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              {sending ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
