import { Suspense } from 'react';
import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';

async function AuthCheck({ children }) {
  const session = await auth();
  if (!session) {
    redirect('/login');
  }
  return <>{children}</>;
}

export default function DashboardLayout({ children }) {
  return (
    <DashboardShell>
      <Suspense
        fallback={
          <div className="p-8 text-center text-slate-500">Chargement...</div>
        }
      >
        <AuthCheck>{children}</AuthCheck>
      </Suspense>
    </DashboardShell>
  );
}