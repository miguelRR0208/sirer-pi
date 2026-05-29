import { IsString, IsNotEmpty, IsIn } from 'class-validator';
import { PUEBLOS_ORIGINARIOS, PuebloOriginario } from '../../domain/entities/expediente.entity';

export class CrearExpedienteDto {
  @IsIn(PUEBLOS_ORIGINARIOS)
  puebloOriginario: PuebloOriginario;

  @IsString()
  @IsNotEmpty()
  comunidad: string;

  @IsString()
  @IsNotEmpty()
  nombreLugar: string;
}

export interface CrearExpedienteInput {
  puebloOriginario: PuebloOriginario;
  comunidad: string;
  nombreLugar: string;
  investigadorId: string;
}

export interface CrearExpedienteOutput {
  id: string;
  folio: string;
  estado: string;
  fechaCreacion: Date;
}
