import type { FC } from 'react';
import type { UserRole } from '../../types/auth.types';
import type { NivelVoluntario } from '../../types/volunteer.types';

type VarianteInsignias = 'header' | 'portal';

interface Insignia {
  id: string;
  nombre: string;
  imagen: string;
}

interface VolunteerInsigniasProps {
  role: UserRole;
  nivel?: NivelVoluntario | null;
  variante: VarianteInsignias;
}

const INSIGNIA_LIDER: Insignia = {
  id: 'lider',
  nombre: 'Insignia Catolíder',
  imagen: '/images/insignias/insignia_catovoluntario_lider.png',
};

const INSIGNIAS_NIVEL: Record<NivelVoluntario, Insignia> = {
  JUNIOR: {
    id: 'junior',
    nombre: 'Insignia Catovoluntario Junior',
    imagen: '/images/insignias/insignia_catovoluntario_junior.png',
  },
  PRO: {
    id: 'pro',
    nombre: 'Insignia Catovoluntario Pro',
    imagen: '/images/insignias/insignia_catovoluntario_pro.png',
  },
  SUPER_PRO: {
    id: 'superpro',
    nombre: 'Insignia Catovoluntario Super Pro',
    imagen: '/images/insignias/insignia_catovoluntario_superpro.png',
  },
};

export const VolunteerInsignias: FC<VolunteerInsigniasProps> = ({ role, nivel, variante }) => {
  const insignias: Insignia[] = [];
  if (role === 'CATOLIDER') insignias.push(INSIGNIA_LIDER);
  if ((role === 'CATOLIDER' || role === 'VOLUNTARIO') && nivel) {
    insignias.push(INSIGNIAS_NIVEL[nivel]);
  }
  if (!insignias.length) return null;

  return (
    <div
      className={`volunteer-insignias volunteer-insignias--${variante}`}
      role="group"
      aria-label={`Insignias: ${insignias.map(({ nombre }) => nombre.replace('Insignia ', '')).join(' y ')}`}
    >
      {insignias.map((insignia) => (
        <span
          className={`volunteer-insignia volunteer-insignia--${insignia.id} volunteer-insignia--${variante}`}
          key={insignia.id}
          title={insignia.nombre.replace('Insignia ', '')}
        >
          <img src={insignia.imagen} alt={insignia.nombre} draggable={false} />
        </span>
      ))}
    </div>
  );
};
