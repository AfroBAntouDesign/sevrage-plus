import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import SoumettreRessourceForm from '@/components/patient/SoumettreRessourceForm';

async function Content() {
  const session = await auth();
  if (!session || session.user.role !== 'patient') redirect('/login');
  return <SoumettreRessourceForm />;
}

export default function SoumettreRessourcePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500">Chargement...</div>}>
      <Content />
    </Suspense>
  );
}