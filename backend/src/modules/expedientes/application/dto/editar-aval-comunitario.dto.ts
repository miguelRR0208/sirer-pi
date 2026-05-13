import { IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ParticipanteAvalDto {
  @IsString() nombre: string;
  @IsString() cargo: string;
}

export class EditarAvalComunitarioDto {
  @IsString() autoridad: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => ParticipanteAvalDto)
  participantes: ParticipanteAvalDto[];
}

export interface EditarAvalComunitarioInput extends EditarAvalComunitarioDto {
  expedienteId: string;
  usuarioRol: string;
}

export interface EditarAvalComunitarioOutput {
  expedienteId: string;
  participantesGuardados: number;
}
