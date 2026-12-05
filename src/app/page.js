import Link from 'next/link';
import Image from 'next/image';
import Logo from '@/components/Logo';
import FooterCopyright from '@/components/FooterCopyright';
import {
  FaHeartbeat, FaUserMd, FaVideo, FaMapMarkerAlt,
  FaBookMedical, FaShieldAlt, FaArrowRight, FaCheckCircle,
} from 'react-icons/fa';

export default function Home() {
  const features = [
    { icon: FaUserMd, title: 'Téléconsultation', desc: 'Consultez des médecins et psychologues à distance, en toute sécurité.' },
    { icon: FaVideo, title: 'Suivi psychologique', desc: 'Thérapie cognitivo-comportementale et groupes de parole virtuels.' },
    { icon: FaMapMarkerAlt, title: 'Centres géolocalisés', desc: 'Trouvez les centres de désintoxication les plus proches.' },
    { icon: FaBookMedical, title: 'Contenu éducatif', desc: 'Articles, vidéos et témoignages validés par des experts.' },
    { icon: FaHeartbeat, title: 'Suivi personnalisé', desc: 'Check-ins quotidiens et tableau de bord de progression.' },
    { icon: FaShieldAlt, title: 'Confidentialité', desc: 'Vos données de santé sont chiffrées et protégées.' },
  ];

  const stats = [
    { value: '2 057', label: 'Patients suivis en 2023' },
    { value: '68%', label: 'Jeunes scolarisés concernés' },
    { value: '6 ans', label: 'Plan national de lutte' },
    { value: '3', label: 'Régions prioritaires' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo size={36} />
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-700">
            <a href="#features" className="hover:text-blue-600 transition">Fonctionnalités</a>
            <a href="#how" className="hover:text-blue-600 transition">Comment ça marche</a>
            <a href="#impact" className="hover:text-blue-600 transition">Impact</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-blue-600 transition">Connexion</Link>
            <Link href="/register" className="text-sm font-semibold bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition shadow-sm">S'inscrire</Link>
          </div>
        </div>
      </header>

     {/* Hero */}
<section className="bg-gradient-to-b from-slate-50 to-white relative overflow-hidden">
  {/* Éléments décoratifs de fond */}
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-blue-50 rounded-full blur-3xl opacity-50 -z-10" />

  <div className="max-w-6xl mx-auto px-6 pt-16 pb-12">
    
    {/* Logo + Badge */}
    <div className="flex flex-col items-center text-center mb-8">
      <div className="relative w-32 h-32 md:w-40 md:h-40 mb-6">
        <Image
          src="/logoSevrage+Header.png"
          alt="SEVRAGE +"
          fill
          className="object-contain drop-shadow-xl"
          priority
        />
      </div>
      
      <span className="inline-flex items-center gap-2 bg-orange-100 text-orange-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 uppercase tracking-wider">
        <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
        Plateforme camerounaise d'accompagnement
      </span>

      {/* Titre principal */}
      <h1 className="text-4xl md:text-6xl font-bold leading-tight text-slate-900 max-w-4xl">
        La meilleure addiction, <br className="hidden md:block" />
        <span className="text-blue-600">c'est la discipline.</span>
      </h1>

      {/* Message inspirant */}
      <div className="mt-8 max-w-3xl mx-auto bg-white/60 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 shadow-sm">
        <p className="text-lg md:text-xl text-slate-700 italic leading-relaxed">
          « Every person has an addiction. Some smoke, some drink, some chase illusions, some waste time.
          <br className="hidden md:block" />
          <span className="text-blue-700 font-semibold not-italic">
            But real champions are addicted to discipline.
          </span>
          »
        </p>
        <p className="mt-3 text-sm text-slate-500 uppercase tracking-widest font-medium">
          — Best Addiction is Discipline
        </p>
      </div>

      {/* Sous-titre descriptif */}
      <p className="mt-8 text-lg text-slate-600 max-w-2xl mx-auto">
        SEVRAGE + connecte les jeunes en sevrage aux experts de santé, centres de
        désintoxication et pharmacies, pour un accompagnement humain et accessible partout au Cameroun.
      </p>
    </div>

    {/* Boutons d'action */}
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
      <Link
        href="/register"
        className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 hover:shadow-blue-600/40 hover:-translate-y-0.5 transform duration-200"
      >
        Commencer mon parcours <FaArrowRight />
      </Link>
      <Link
        href="/login"
        className="w-full sm:w-auto border-2 border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white font-semibold px-8 py-4 rounded-xl transition"
      >
        J'ai déjà un compte
      </Link>
    </div>

    {/* Petites assurances */}
    <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-slate-500">
      <span className="flex items-center gap-2">
        <FaCheckCircle className="text-orange-500" /> Gratuit pour commencer
      </span>
      <span className="flex items-center gap-2">
        <FaCheckCircle className="text-orange-500" /> Données confidentielles
      </span>
      <span className="flex items-center gap-2">
        <FaCheckCircle className="text-orange-500" /> Experts certifiés
      </span>
    </div>
  </div>

  {/* Bannière */}
  <div className="max-w-6xl mx-auto px-6 pb-16">
    <div className="relative w-full h-64 md:h-[450px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
      <Image
        src="/banner.jpg"
        alt="Accompagnement SEVRAGE +"
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1152px"
        className="object-cover"
        priority
      />
      {/* Dégradé pour la lisibilité du texte */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
      
      {/* Texte sur la bannière */}
      <div className="absolute bottom-0 left-0 p-6 md:p-10">
        <div className="inline-block bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-wide">
          Ensemble pour la vie
        </div>
        <h2 className="text-2xl md:text-4xl font-bold text-white max-w-xl leading-tight">
          Un accompagnement humain, <br/> à portée de main.
        </h2>
        <p className="text-slate-200 mt-2 text-sm md:text-base max-w-lg">
          Parce que chaque jour est une victoire, nous marchons à vos côtés.
        </p>
      </div>
    </div>
  </div>
</section>
      {/* Impact — section noire */}
      <section id="impact" className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-3xl md:text-4xl font-bold text-orange-400">{s.value}</p>
                <p className="text-sm text-slate-300 mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold">Une plateforme pensée pour vous</h2>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto">
            Tous les outils dont vous avez besoin pour avancer dans votre parcours de sevrage.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-white border border-slate-200 rounded-xl p-6 hover:shadow-lg hover:border-blue-300 transition">
                <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center mb-4">
                  <Icon className="text-blue-600 text-xl" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-slate-600">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it works — section noire */}
      <section id="how" className="bg-slate-900 text-white">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold">Comment ça marche ?</h2>
            <p className="mt-3 text-slate-300">Trois étapes simples pour démarrer</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { n: '1', title: 'Créez votre compte', desc: "Inscrivez-vous en tant que patient, expert, centre ou pharmacie." },
              { n: '2', title: 'Choisissez votre parcours', desc: 'Répondez à un questionnaire pour évaluer votre situation.' },
              { n: '3', title: 'Commencez votre suivi', desc: 'Téléconsultations, check-ins et ressources adaptées.' },
            ].map((step) => (
              <div key={step.n} className="text-center">
                <div className="w-14 h-14 mx-auto rounded-full bg-orange-500 text-white flex items-center justify-center text-xl font-bold mb-4">
                  {step.n}
                </div>
                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-slate-300">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold">Prêt à faire le premier pas ?</h2>
          <p className="mt-3 text-slate-600 max-w-xl mx-auto">
            Rejoignez SEVRAGE + et bénéficiez d'un accompagnement adapté à votre parcours.
          </p>
          <Link href="/register" className="mt-8 inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg transition shadow-md">
            Créer mon compte <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center">
              <FaHeartbeat className="text-white text-sm" />
            </div>
            <span className="font-semibold">SEVRAGE <span className="text-orange-400">+</span></span>
          </div>
          <FooterCopyright />
          <div className="flex gap-6 text-sm text-slate-300">
            <Link href="/login" className="hover:text-orange-400 transition">Connexion</Link>
            <Link href="/register" className="hover:text-orange-400 transition">Inscription</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}