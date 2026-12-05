import Link from 'next/link';
import Image from 'next/image';

export default function Logo({ 
  variant = 'nav', // 'nav' | 'hero' | 'header'
  size = 40, 
  withText = true, 
  href = '/' 
}) {
  
  // Dictionnaire des sources d'images
  const sources = {
    nav: '/logoSevrage+Nave.png',
    hero: '/logoSevrage+hiro.PNG',
    header: '/logoSevrage+Header.png', // Assurez-vous de l'extension !
  };

  const src = sources[variant] || sources.nav;

  const content = (
    <div className="flex items-center gap-3">
      <div 
        className="relative shrink-0" 
        style={{ width: size, height: size }}
      >
        <Image
          src={src}
          alt="SEVRAGE +"
          fill
          className="object-contain"
          priority
        />
      </div>
      
      {/* On n'affiche le texte que si demandé (ex: pas sur le Hero qui a déjà le grand logo) */}
      {withText && (
        <span className="text-xl font-bold text-slate-900">
          SEVRAGE <span className="text-orange-500">+</span>
        </span>
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}