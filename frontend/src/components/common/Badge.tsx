import type { EstadoExpediente } from '../../types';

const LABELS: Record<EstadoExpediente, string> = {
  Borrador: 'Borrador',
  En_Revision: 'En Revisión',
  Completo: 'Completo',
  Eliminado: 'Eliminado',
};

const CLASSES: Record<EstadoExpediente, string> = {
  Borrador: 'badge badge-borrador',
  En_Revision: 'badge badge-revision',
  Completo: 'badge badge-completo',
  Eliminado: 'badge badge-eliminado',
};

interface Props {
  estado: EstadoExpediente;
}

export default function Badge({ estado }: Props) {
  return <span className={CLASSES[estado]}>{LABELS[estado]}</span>;
}
