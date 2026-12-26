import { LOGO } from '@/contenu/logo';

type Props = {
  encre?: string;
  /** Couleur sur laquelle le logo est posé : le signe de la même couleur y disparaîtrait, il prend celle du texte. */
  fond?: 'bleu' | 'rouge' | 'vert';
  className?: string;
};

/** Logo TeneLab. Les classes `l-*` servent de prises aux animations. */
export function Logo({ encre = 'currentColor', fond, className }: Props) {
  return (
    <svg className={className} viewBox="0 0 2520 576" role="img" aria-label="TeneLab">
      <path className="l-ouvre" fill={fond === 'bleu' ? encre : '#1455E7'} d={LOGO.ouvre} />
      <path className="l-texte" fill={encre} fillRule="evenodd" d={LOGO.texte} />
      <path className="l-slash" fill={fond === 'rouge' ? encre : '#DA4A4A'} d={LOGO.slash} />
      <path className="l-ferme" fill={fond === 'vert' ? encre : '#65921D'} d={LOGO.ferme} />
    </svg>
  );
}

/** Un des deux chevrons du logo, seul. */
export function Chevron({
  sens,
  className,
  couleur,
}: {
  sens: 'ouvre' | 'ferme';
  className?: string;
  couleur?: string;
}) {
  const ouvre = sens === 'ouvre';
  return (
    <svg className={className} viewBox={ouvre ? '30 181 250 320' : '2236 181 250 320'} aria-hidden="true">
      <path fill={couleur ?? (ouvre ? '#1455E7' : '#65921D')} d={LOGO[sens]} />
    </svg>
  );
}
