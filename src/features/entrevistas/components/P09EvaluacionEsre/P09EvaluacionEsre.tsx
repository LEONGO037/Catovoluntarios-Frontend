import type { FC } from 'react';
import { Navigate } from 'react-router-dom';

/**
 * Ruta /psicologia/:postulacionId (App.tsx, mantenido por M01). La evaluación por
 * postulante ahora vive en la pestaña "Informes y Dictamen" de /psicologia; se
 * conserva este export para no modificar App.tsx y redirige al nuevo P-09.
 */
export const P09EvaluacionEsre: FC = () => <Navigate to="/psicologia" replace />;
