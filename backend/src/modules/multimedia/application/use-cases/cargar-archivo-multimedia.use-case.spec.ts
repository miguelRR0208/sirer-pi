import { CargarArchivoMultimediaUseCase } from './cargar-archivo-multimedia.use-case';
import { MultimediaDomainService } from '../../domain/multimedia.domain-service';
import { ExpedienteNoEncontradoException, FormatoArchivoInvalidoException } from '../../../../shared/exceptions/domain.exceptions';

const mockMultimediaRepo = {
  save: jest.fn(),
  saveFichaPDF: jest.fn(),
  findFichaByExpedienteId: jest.fn(),
  delete: jest.fn(),
  findByExpedienteId: jest.fn(),
};

const mockExpedienteRepo = { findById: jest.fn() };

const archivoImagen = {
  originalname: 'foto.jpg',
  mimetype: 'image/jpeg',
  size: 512 * 1024,
  buffer: Buffer.from('img'),
} as Express.Multer.File;

describe('CargarArchivoMultimediaUseCase — CU-18 (próxima iteración)', () => {
  let useCase: CargarArchivoMultimediaUseCase;
  let domainService: MultimediaDomainService;

  beforeEach(() => {
    domainService = new MultimediaDomainService();
    useCase = new CargarArchivoMultimediaUseCase(
      mockMultimediaRepo as any,
      mockExpedienteRepo as any,
      domainService,
    );
    jest.clearAllMocks();
  });

  it('carga archivos multimedia válidos para expediente existente', async () => {
    mockExpedienteRepo.findById.mockResolvedValue({ id: 'exp-1' });
    mockMultimediaRepo.save.mockResolvedValue({ id: 'arch-1' });

    const result = await useCase.execute('exp-1', [archivoImagen], 'user-1');

    expect(result.archivosGuardados).toBe(1);
    expect(result.ids).toContain('arch-1');
  });

  it('lanza ExpedienteNoEncontradoException si el expediente no existe', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(null);

    await expect(useCase.execute('no-existe', [archivoImagen], 'user-1')).rejects.toThrow(
      ExpedienteNoEncontradoException,
    );
  });

  it('lanza FormatoArchivoInvalidoException si el tipo MIME no está permitido', async () => {
    mockExpedienteRepo.findById.mockResolvedValue({ id: 'exp-1' });
    const archivoInvalido = { ...archivoImagen, mimetype: 'application/exe' } as Express.Multer.File;

    await expect(useCase.execute('exp-1', [archivoInvalido], 'user-1')).rejects.toThrow(
      FormatoArchivoInvalidoException,
    );
  });
});
