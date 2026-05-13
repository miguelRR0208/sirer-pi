import { EditarConservacionRiesgosUseCase } from './editar-conservacion-riesgos.use-case';
import { ExpedienteDomainService } from '../../domain/expediente.domain-service';

const mockConservacionRepo = { upsert: jest.fn() };
const mockMultimediaRepo = { save: jest.fn() };

describe('EditarConservacionRiesgosUseCase', () => {
  let useCase: EditarConservacionRiesgosUseCase;
  let domainService: ExpedienteDomainService;

  beforeEach(() => {
    domainService = new ExpedienteDomainService();
    useCase = new EditarConservacionRiesgosUseCase(
      mockConservacionRepo as any,
      mockMultimediaRepo as any,
      domainService,
    );
    jest.clearAllMocks();
  });

  it('guarda conservación y riesgos sin fotos y retorna fotosGuardadas=0', async () => {
    mockConservacionRepo.upsert.mockResolvedValue(undefined);

    const result = await useCase.execute('exp-1', {
      expedienteId: 'exp-1',
      danosHumanos: 'Grafiti en piedras',
      danosNaturales: 'Erosión',
    });

    expect(result.expedienteId).toBe('exp-1');
    expect(result.fotosGuardadas).toBe(0);
    expect(mockConservacionRepo.upsert).toHaveBeenCalledTimes(1);
  });

  it('guarda conservación con fotos válidas y retorna conteo correcto', async () => {
    mockConservacionRepo.upsert.mockResolvedValue(undefined);
    mockMultimediaRepo.save.mockResolvedValue({ id: 'arch-1' });

    const result = await useCase.execute('exp-1', {
      expedienteId: 'exp-1',
      fotosEvidencia: [
        { nombre: 'foto1.jpg', mimeType: 'image/jpeg', tamanoBytes: 1024, contenidoBase64: 'AAAA' },
        { nombre: 'foto2.png', mimeType: 'image/png', tamanoBytes: 2048, contenidoBase64: 'BBBB' },
      ],
    });

    expect(result.fotosGuardadas).toBe(2);
    expect(mockMultimediaRepo.save).toHaveBeenCalledTimes(2);
  });

  it('lanza excepción si se envían más de 20 fotos', async () => {
    const muchasFotos = Array.from({ length: 21 }, (_, i) => ({
      nombre: `foto${i}.jpg`,
      mimeType: 'image/jpeg' as const,
      tamanoBytes: 1000,
      contenidoBase64: 'AA==',
    }));

    await expect(useCase.execute('exp-1', { expedienteId: 'exp-1', fotosEvidencia: muchasFotos })).rejects.toThrow();
  });
});
