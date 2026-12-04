import type { FC } from 'react';
import { P09Psicologia } from '../P09Psicologia/P09Psicologia';

/**
 * Ruta /psicologia (App.tsx, mantenido por M01). El test E-SRE fue reemplazado por
 * P09Psicologia; se conserva este nombre de export para no modificar App.tsx.
 */
export const ListaPostulantesEvaluables: FC = () => <P09Psicologia />;
