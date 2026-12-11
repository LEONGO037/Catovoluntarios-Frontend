import { useEffect, useRef, useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export function useConfirmation() {
  const [message, setMessage] = useState('');
  const pending = useRef<((accepted: boolean) => void) | null>(null);
  useEffect(() => () => { pending.current?.(false); }, []);
  function confirm(message: string) {
    pending.current?.(false);
    setMessage(message);
    return new Promise<boolean>((resolve) => { pending.current = resolve; });
  }
  function settle(accepted: boolean) {
    pending.current?.(accepted);
    pending.current = null;
    setMessage('');
  }
  const confirmation = <Modal isOpen={Boolean(message)} onClose={() => settle(false)}
    title="Confirmar acción" maxWidth="md" footer={<>
      <Button variant="outline" onClick={() => settle(false)}>Cancelar</Button>
      <Button onClick={() => settle(true)}>Confirmar</Button>
    </>}>
    <p className="text-sm leading-relaxed text-cato-text">{message}</p>
  </Modal>;
  return { confirm, confirmation };
}
