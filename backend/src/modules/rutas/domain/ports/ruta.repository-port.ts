import { Ruta } from '../entities/ruta.entity';

export interface RutaRepositoryPort {
  save(ruta: Ruta): Promise<Ruta>;
  findById(id: string): Promise<Ruta | null>;
  buscar(pagina: number, limite: number): Promise<{ items: Ruta[]; total: number }>;
  update(id: string, datos: Partial<Pick<Ruta, 'nombre' | 'origen' | 'destino' | 'expedienteIds'>>): Promise<Ruta | null>;
  delete(id: string): Promise<void>;
}
