import { IsString, IsOptional, IsDateString, IsIn } from 'class-validator';
import { TipoEspacio, PuebloOriginario, PUEBLOS_ORIGINARIOS } from '../../domain/entities/expediente.entity';

const TIPOS_ESPACIO: TipoEspacio[] = [
  'Sitio sagrado','Lugar sagrado','Centro Ceremonial','Tukipa',
  'Ruta Sagrada','Patio familiar','Casa de reunión','Capilla','Teyupani','Otro',
];

export class EditarDatosGeneralesDto {
  @IsOptional() @IsIn(PUEBLOS_ORIGINARIOS) puebloOriginario?: PuebloOriginario;
  @IsOptional() @IsString() nucleoAgrario?: string;
  @IsOptional() @IsString() comunidad?: string;
  @IsOptional() @IsString() numeroLevantamiento?: string;
  @IsOptional() @IsDateString() fechaLevantamiento?: Date;
  @IsOptional() @IsIn(TIPOS_ESPACIO) tipoEspacio?: TipoEspacio;
  @IsOptional() @IsString() tipoEspacioPersonalizado?: string;
  @IsOptional() @IsString() nombreLugar?: string;
  @IsOptional() @IsString() alias?: string;
  @IsOptional() @IsString() comoSeLlega?: string;
}

export interface EditarDatosGeneralesInput extends EditarDatosGeneralesDto {
  usuarioId: string;
}

export interface EditarDatosGeneralesOutput {
  id: string;
  estado: string;
  fechaActualizacion: Date;
}
