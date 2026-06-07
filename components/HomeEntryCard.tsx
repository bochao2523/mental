import Link from 'next/link';

type HomeEntryCardProps = {
  href: string;
  title: string;
  subtitle: string;
  emoji: string;
  cardColor: string;
};

export function HomeEntryCard({ href, title, subtitle, emoji, cardColor }: HomeEntryCardProps) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-2xl border border-white/60 p-5 transition hover:opacity-90"
      style={{ backgroundColor: cardColor }}>
      <span className="text-3xl">{emoji}</span>
      <div className="flex-1">
        <p className="text-lg font-semibold text-[#6b4423]">{title}</p>
        <p className="text-sm text-[#9a7b5a]">{subtitle}</p>
      </div>
      <span className="text-2xl font-light text-[#c4a882]">›</span>
    </Link>
  );
}
