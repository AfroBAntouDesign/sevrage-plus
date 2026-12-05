'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  FaPaperPlane, FaSpinner, FaVideo, FaPhone, FaPrescriptionBottleAlt,
  FaBrain, FaLock, FaSave, FaPlus, FaTimes, FaUserMd, FaUser, FaCheck,
} from 'react-icons/fa';
import CarnetExpertView from './CarnetExpertView';

const GRAVITE_META = {
  faible: { label: 'Faible', color: 'bg-emerald-100 text-emerald-700' },
  moderee: { label: 'Modérée', color: 'bg-amber-100 text-amber-700' },
  elevee: { label: 'Élevée', color: 'bg-rose-100 text-rose-700' },
};

export default function ExpertPatientDashboard({ patient, carnet, entrees, hasConsent }) {
  const [tab, setTab] = useState('chat');

  // Chat
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [loadingMsgs, setLoadingMsgs] = useState(true);
  const [meRole, setMeRole] = useState('expert');
  const pollRef = useRef(null);
  const scrollRef = useRef(null);

  // Diagnostic
  const [diag, setDiag] = useState({
    symptomes: [], antecedents: '', evaluation: '', conclusion: '', gravite: 'faible',
  });
  const [loadingDiag, setLoadingDiag] = useState(true);
  const [savingDiag, setSavingDiag] = useState(false);
  const [diagSaved, setDiagSaved] = useState(false);
  const [newSymptome, setNewSymptome] = useState('');

  // Fetch initial
  useEffect(() => {
    // Conversation
    fetch(`/api/conversations/${patient._id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.conversation) setMessages(d.conversation.messages || []);
        if (d.me) setMeRole(d.me);
        setLoadingMsgs(false);
      })
      .catch(() => setLoadingMsgs(false));

    // Diagnostic
    fetch(`/api/diagnostics/${patient._id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.diagnostic) {
          setDiag({
            symptomes: d.diagnostic.symptomes || [],
            antecedents: d.diagnostic.antecedents || '',
            evaluation: d.diagnostic.evaluation || '',
            conclusion: d.diagnostic.conclusion || '',
            gravite: d.diagnostic.gravite || 'faible',
          });
        }
        setLoadingDiag(false);
      })
      .catch(() => setLoadingDiag(false));
  }, [patient._id]);

  // Polling messages every 3s
  useEffect(() => {
    function startPolling() {
      pollRef.current = setInterval(async () => {
        try {
          const last = messages[messages.length - 1];
          const since = last ? new Date(last.createdAt).toISOString() : null;
          const url = `/api/conversations/${patient._id}/messages${since ? `?since=${encodeURIComponent(since)}` : ''}`;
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
    }
    startPolling();
    return () => clearInterval(pollRef.current);
  }, [patient._id, messages]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = useCallback(async () => {
    const text = newMessage.trim();
    if (!text || sendingMsg) return;
    setSendingMsg(true);
    const res = await fetch(`/api/conversations/${patient._id}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contenu: text }),
    });
    setSendingMsg(false);
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => [...prev, data.message]);
      setNewMessage('');
    }
  }, [newMessage, sendingMsg, patient._id]);

  async function saveDiag() {
    setSavingDiag(true);
    const res = await fetch(`/api/diagnostics/${patient._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(diag),
    });
    setSavingDiag(false);
    if (res.ok) {
      setDiagSaved(true);
      setTimeout(() => setDiagSaved(false), 2500);
    }
  }

  function addSymptome() {
    const s = newSymptome.trim();
    if (!s) return;
    if (!diag.symptomes.includes(s)) {
      setDiag({ ...diag, symptomes: [...diag.symptomes, s] });
    }
    setNewSymptome('');
  }
  function removeSymptome(s) {
    setDiag({ ...diag, symptomes: diag.symptomes.filter((x) => x !== s) });
  }

  // Jitsi room
  function openJitsi(mode) {
    const room = `sevrageplus-${patient._id.slice(-8)}-${mode}`;
    window.open(`https://meet.jit.si/${room}`, '_blank');
  }

  const initials = `${patient.prenom?.[0] || ''}${patient.nom?.[0] || ''}`.toUpperCase() || '?';

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      {/* HEADER PATIENT */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm mb-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 text-white flex items-center justify-center text-lg font-bold shrink-0">
              {initials}
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                {patient.prenom} {patient.nom}
              </h1>
              <p className="text-sm text-slate-600">{patient.email}</p>
              {patient.telephone && <p className="text-xs text-slate-500">{patient.telephone}</p>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/expert/ordonnances/nouvelle?patientId=${patient._id}`}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <FaPrescriptionBottleAlt /> Nouvelle ordonnance
            </Link>
            <button
              onClick={() => openJitsi('video')}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <FaVideo /> Vidéo
            </button>
            <button
              onClick={() => openJitsi('audio')}
              className="inline-flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              <FaPhone /> Appel vocal
            </button>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex gap-2 mb-4 border-b border-slate-200">
        {[
          { id: 'chat', label: 'Chat', icon: FaPaperPlane },
          { id: 'diagnostic', label: 'Diagnostic', icon: FaBrain },
          { id: 'carnet', label: 'Carnet médical', icon: FaUserMd },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px flex items-center gap-2 transition ${
                tab === t.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon /> {t.label}
            </button>
          );
        })}
      </div>

      {/* CHAT TAB */}
      {tab === 'chat' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col" style={{ height: '600px' }}>
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Conversation</h2>
              <span className="text-xs text-slate-500">{messages.length} message(s)</span>
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {loadingMsgs ? (
                <div className="text-center text-slate-500 text-sm py-8">
                  <FaSpinner className="animate-spin inline mr-2" /> Chargement…
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-slate-500 text-sm py-8">
                  Aucun message. Commencez la conversation.
                </div>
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
            <div className="p-3 border-t border-slate-100 bg-white">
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
                  disabled={sendingMsg || !newMessage.trim()}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  {sendingMsg ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                </button>
              </div>
            </div>
          </div>

          {/* Quick notes panel */}
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-5">
            <h3 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
              <FaLock className="text-slate-400" /> Notes rapides
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Notes privées, non visibles par le patient. Pour un diagnostic complet, utilisez l&apos;onglet Diagnostic.
            </p>
            <textarea
              rows={12}
              placeholder="Observations pendant le chat…"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      )}

      {/* DIAGNOSTIC TAB */}
      {tab === 'diagnostic' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          {loadingDiag ? (
            <div className="text-center text-slate-500 py-8"><FaSpinner className="animate-spin inline mr-2" /> Chargement…</div>
          ) : (
            <div className="space-y-5">
              {/* Gravité */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Niveau de gravité</label>
                <div className="flex gap-2">
                  {Object.entries(GRAVITE_META).map(([key, meta]) => (
                    <button
                      key={key}
                      onClick={() => setDiag({ ...diag, gravite: key })}
                      className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                        diag.gravite === key
                          ? `${meta.color} border-transparent ring-2 ring-offset-1 ring-slate-300`
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptômes */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">Symptômes</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {diag.symptomes.map((s) => (
                    <span key={s} className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-xs font-medium">
                      {s}
                      <button onClick={() => removeSymptome(s)} className="hover:text-rose-600">
                        <FaTimes className="text-[10px]" />
                      </button>
                    </span>
                  ))}
                  {diag.symptomes.length === 0 && (
                    <span className="text-xs text-slate-400 italic">Aucun symptôme ajouté</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newSymptome}
                    onChange={(e) => setNewSymptome(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptome())}
                    placeholder="Ex: anxiété, insomnie, tremblements…"
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button onClick={addSymptome} className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium">
                    <FaPlus /> Ajouter
                  </button>
                </div>
              </div>

              {/* Antécédents */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Antécédents médicaux</label>
                <textarea
                  rows={3}
                  value={diag.antecedents}
                  onChange={(e) => setDiag({ ...diag, antecedents: e.target.value })}
                  placeholder="Historique médical, addictions passées, traitements antérieurs…"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Évaluation */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Évaluation clinique</label>
                <textarea
                  rows={3}
                  value={diag.evaluation}
                  onChange={(e) => setDiag({ ...diag, evaluation: e.target.value })}
                  placeholder="Analyse de l'état du patient, observations cliniques…"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Conclusion */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Conclusion / Diagnostic</label>
                <textarea
                  rows={4}
                  value={diag.conclusion}
                  onChange={(e) => setDiag({ ...diag, conclusion: e.target.value })}
                  placeholder="Diagnostic final, recommandations, plan de traitement…"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                {diagSaved && (
                  <span className="text-sm text-emerald-600 font-medium flex items-center gap-1">
                    <FaCheck /> Diagnostic enregistré
                  </span>
                )}
                <button
                  onClick={saveDiag}
                  disabled={savingDiag}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium disabled:opacity-50"
                >
                  {savingDiag ? <FaSpinner className="animate-spin" /> : <FaSave />}
                  {savingDiag ? 'Enregistrement…' : 'Enregistrer le diagnostic'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CARNET TAB */}
      {tab === 'carnet' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6">
          <CarnetExpertView patient={patient} carnet={carnet} entrees={entrees} hasConsent={hasConsent} />
        </div>
      )}
    </div>
  );
}
