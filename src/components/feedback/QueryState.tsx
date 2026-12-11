import { AlertCircle, Loader2, RotateCw } from 'lucide-react';
import { Button } from '../ui/Button';

interface QueryStateProps {
  title: string;
  loading: string;
  error: string;
  onRetry: () => void;
}

export function QueryState({ title, loading, error, onRetry }: QueryStateProps) {
  return <section className="space-y-5">
    <h1 className="page-title">{title}</h1>
    <div className="cato-card space-y-4">
      <p role={error ? 'alert' : 'status'} className="flex items-center gap-3 text-sm text-cato-slate">
        {error ? <AlertCircle aria-hidden="true" size={20} /> : <Loader2 aria-hidden="true" size={20} className="animate-spin" />}
        {error || loading}
      </p>
      {error && <Button variant="outline" leftIcon={<RotateCw size={16} />} onClick={onRetry}>Volver a intentar</Button>}
    </div>
  </section>;
}
