import { Check, Circle, Medal, Ruler, Star, Trophy, X } from 'lucide-react';

const icons = { check: Check, dot: Circle, medal: Medal, measure: Ruler, star: Star, trophy: Trophy, cross: X };
export function StatusIcon({ name }: { name: keyof typeof icons }) {
  const Icon = icons[name];
  return <Icon aria-hidden="true" focusable="false" className="status-icon inline-block align-[-0.12em]"
    size="1em" fill={name === 'dot' ? 'currentColor' : 'none'} />;
}
