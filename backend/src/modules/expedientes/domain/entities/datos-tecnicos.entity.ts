export class DatosTecnicos {
  id: string;
  expedienteId: string;
  fechaLevantamiento: Date;
  horaInicio: string;
  horaFin: string;
  numeroFotografias: number | null;
  numeroGrabaciones: number | null;
  duracionTotalGrabaciones: string | null;
  numeroGeorreferencias: number | null;
  integrantesEquipo: string[];
  comentariosFinales: string | null;
  fechaActualizacion: Date;
}
