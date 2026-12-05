import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import NouvelleConsultationForm from '@/components/patient/NouvelleConsultationForm';

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') {
    redirect('/login');
  }
  return <NouvelleConsultationForm />;
}

export default function NouvelleConsultationPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content />
    </Suspense>
  );
}