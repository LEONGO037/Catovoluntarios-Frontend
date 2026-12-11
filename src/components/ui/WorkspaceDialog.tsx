import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface WorkspaceDialogProps {
  children: ReactNode;
  label?: string;
  labelledBy?: string;
  className?: string;
  onClose: () => void;
  dismissOnBackdrop?: boolean;
}

export function WorkspaceDialog({ children, label, labelledBy, className = '', onClose, dismissOnBackdrop }: WorkspaceDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const trigger = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, []);
  return <dialog ref={dialog} aria-label={label} aria-labelledby={labelledBy}
    className={`workspace-dialog ${className}`}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (dismissOnBackdrop && event.target === dialog.current) onClose(); }}>
    {children}
  </dialog>;
}
