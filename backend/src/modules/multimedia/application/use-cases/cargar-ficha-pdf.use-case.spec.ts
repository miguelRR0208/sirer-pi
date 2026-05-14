import { CargarFichaPDFUseCase } from './cargar-ficha-pdf.use-case';
import { MultimediaDomainService } from '../../domain/multimedia.domain-service';
import {
  FormatoArchivoInvalidoException,
  ExpedienteNoEncontradoException,
} from '../../../../shared/exceptions/domain.exceptions';

const mockMultimediaRepo = {
  saveFichaPDF: jest.fn(),
  findFichaByExpedienteId: jest.fn(),
  save: jest.fn(),
  delete: jest.fn(),
  findByExpedienteId: jest.fn(),
};

const mockExpedienteRepo = {
  findById: jest.fn(),
  actualizarIndicadorFicha: jest.fn(),
  verificarCompletitud: jest.fn(),
  cambiarEstado: jest.fn(),
};

const pdfFile = {
  originalname: 'ficha.pdf',
  mimetype: 'application/pdf',
  size: 1024 * 100,
  buffer: Buffer.from('fake'),
} as Express.Multer.File;

describe('CargarFichaPDFUseCase', () => {
  let useCase: CargarFichaPDFUseCase;
  let domainService: MultimediaDomainService;

  beforeEach(() => {
    domainService = new MultimediaDomainService();
    useCase = new CargarFichaPDFUseCase(mockMultimediaRepo as any, mockExpedienteRepo as any, domainService);
    jest.clearAllMocks();
  });

  it('carga ficha PDF para expediente existente', async () => {
    mockExpedienteRepo.findById.mockResolvedValue({ id: 'exp-1' });
    mockMultimediaRepo.saveFichaPDF.mockResolvedValue({ id: 'arch-1' });
    mockExpedienteRepo.actualizarIndicadorFicha.mockResolvedValue(undefined);
    mockExpedienteRepo.verificarCompletitud.mockResolvedValue(true);
    mockExpedienteRepo.cambiarEstado.mockResolvedValue({ id: 'exp-1', estado: 'Completo' });

    const result = await useCase.execute('exp-1', pdfFile, 'user-1');
    expect(result.fichaFisicaCargada).toBe(true);
    expect(result.habilitaCompleto).toBe(true);
  });

  it('lanza ExpedienteNoEncontradoException si no existe', async () => {
    mockExpedienteRepo.findById.mockResolvedValue(null);
    await expect(useCase.execute('bad', pdfFile, 'user-1')).rejects.toThrow(ExpedienteNoEncontradoException);
  });

  it('lanza FormatoArchivoInvalidoException con mime incorrecto', async () => {
    mockExpedienteRepo.findById.mockResolvedValue({ id: 'exp-1' });
    const badFile = { ...pdfFile, mimetype: 'application/zip' } as Express.Multer.File;
    await expect(useCase.execute('exp-1', badFile, 'user-1')).rejects.toThrow(FormatoArchivoInvalidoException);
  });
});
