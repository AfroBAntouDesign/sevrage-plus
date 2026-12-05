import Providers from '@/components/Providers';
import './globals.css';

export const metadata = {
  title: 'SEVRAGE +',
  description: "Application d'accompagnement des jeunes atteints d'addiction",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}