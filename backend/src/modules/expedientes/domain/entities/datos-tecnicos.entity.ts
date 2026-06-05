export class DatosTecnicos {
  id: string;
  expedienteId: string;
  fechaLevantamiento: Date | null;
  horaInicio: string;
  horaFin: string;
  numeroFotografias: number | null;
  fotoArchivoDesde: string | null;
  fotoArchivoHasta: string | null;
  numeroGrabaciones: number | null;
  grabacionArchivoDesde: string | null;
  grabacionArchivoHasta: string | null;
  duracionTotalGrabaciones: string | null;
  numeroGeorreferencias: number | null;
  geoArchivoDesde: string | null;
  geoArchivoHasta: string | null;
  integrantesEquipo: string[];
  comentariosFinales: string | null;
  fechaActualizacion: Date;
}
