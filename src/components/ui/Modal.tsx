import React, { useContext, useEffect, useId, useRef } from 'react';
import { WorkspaceContext } from '../layout/WorkspaceContext';
import { X } from 'lucide-react';
import { cn } from '../../utils/cn';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: string;
  footer?: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  footer,
  maxWidth = 'lg',
  size,
  children,
}) => {
  const workspace = useContext(WorkspaceContext);
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (!workspace || !isOpen || !element) return;
    const trigger = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previous;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [isOpen, workspace]);

  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (workspace) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, workspace]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
  };

  const effectiveSize = (size || maxWidth) as keyof typeof maxWidthClasses;

  const panel = (
      <div
        className={cn(
          'w-full bg-white rounded-2xl shadow-2xl border border-cato-border overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150',
          maxWidthClasses[effectiveSize] || maxWidthClasses.lg,
        )}
      >
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-cato-border bg-gray-50/50">
          <div>
            {title && (
              <h3 id={workspace ? titleId : undefined} className="text-lg font-bold text-cato-navy leading-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-cato-muted mt-1 leading-normal">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-cato-muted hover:text-cato-navy p-1 rounded-lg hover:bg-gray-100 transition-colors -mr-2 -mt-2"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 p-4 border-t border-cato-border bg-gray-50/70">
            {footer}
          </div>
        )}
      </div>
  );

  if (workspace) return (
    <dialog ref={dialog} aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : 'Diálogo'}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === dialog.current) onClose(); }}
      className="m-auto w-full max-w-none border-0 bg-transparent p-4 backdrop:bg-cato-navy/60 open:flex open:justify-center">
      {panel}
    </dialog>
  );

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cato-navy/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      {panel}
    </div>
  );
};
