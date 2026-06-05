import { Expediente, SeccionExpediente } from '../entities/expediente.entity';

export interface BusquedaExpedienteInput {
  puebloOriginario?: string;
  comunidad?: string;
  nombreLugar?: string;
  tipoEspacio?: string;
  estado?: string;
  folio?: string;
  numeroLevantamiento?: string;
  busquedaGeneral?: string;
  pagina?: number;
  limite?: number;
}

export interface RestriccionRol {
  rol: string;
  usuarioId: string;
}

export interface ExpedienteRepositoryPort {
  save(expediente: Expediente): Promise<Expediente>;
  findById(id: string): Promise<Expediente | null>;
  existeNumeroLevantamiento(numero: string, excludeId?: string): Promise<boolean>;
  buscar(
    filtros: BusquedaExpedienteInput,
    restriccion: RestriccionRol,
  ): Promise<{ items: Expediente[]; total: number }>;
  findByIdConPermiso(id: string, usuarioId: string, rol: string): Promise<Expediente | null>;
  updateSeccion(id: string, seccion: SeccionExpediente, datos: any): Promise<Expediente>;
  darDeBaja(id: string, usuarioId: string): Promise<void>;
  cambiarEstado(id: string, estado: string): Promise<Expediente>;
  guardarHistoriaOral(
    expedienteId: string,
    historia: string | undefined,
    informantes: any[],
    rituales: any[],
  ): Promise<void>;
  actualizarIndicadorFicha(expedienteId: string, cargada: boolean): Promise<void>;
  verificarCompletitud(expedienteId: string): Promise<boolean>;
  publicar(id: string): Promise<void>;
  despublicar(id: string): Promise<void>;
  buscarPublicos(filtros: { busqueda?: string; comunidad?: string; pagina?: number; limite?: number }): Promise<{ items: Expediente[]; total: number }>;
  asignarAutoridades(expedienteId: string, autoridadesIds: string[]): Promise<void>;
  asignarInvestigadores(expedienteId: string, investigadoresIds: string[]): Promise<void>;
  actualizarDescripcionConformacion(expedienteId: string, descripcion: string | null): Promise<void>;
}
