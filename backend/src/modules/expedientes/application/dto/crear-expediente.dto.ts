import { IsString, IsNotEmpty } from 'class-validator';

export class CrearExpedienteDto {
  @IsString()
  @IsNotEmpty()
  puebloOriginario: string;

  @IsString()
  @IsNotEmpty()
  comunidad: string;

  @IsString()
  @IsNotEmpty()
  nombreLugar: string;
}

export interface CrearExpedienteInput {
  puebloOriginario: string;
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
