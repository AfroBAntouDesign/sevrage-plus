import { Suspense } from 'react';
import LoginForm from './LoginForm';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center text-slate-500">
          Chargement...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}