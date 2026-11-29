// Configuración común de las pruebas de M03: matchers de Testing Library y limpieza del DOM.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// jsdom no implementa el desplazamiento de ventana que usan los formularios al guardar.
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

afterEach(() => {
  cleanup();
});
