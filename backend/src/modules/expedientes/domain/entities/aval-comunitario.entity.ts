export interface ParticipanteAval {
  nombre: string;
  cargo: string;
}

export class AvalComunitario {
  id: string;
  expedienteId: string;
  autoridad: string;
  participantes: ParticipanteAval[];
  fechaActualizacion: Date;
}
