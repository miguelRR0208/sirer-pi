import { CerrarSesionUseCase } from './cerrar-sesion.use-case';

const mockTokenBlacklist = { revocarToken: jest.fn() };

const mockAuthDomainService = {
  extraerJti: jest.fn(),
  extraerExpiracion: jest.fn(),
};

describe('CerrarSesionUseCase', () => {
  let useCase: CerrarSesionUseCase;

  beforeEach(() => {
    useCase = new CerrarSesionUseCase(mockTokenBlacklist as any, mockAuthDomainService as any);
    jest.clearAllMocks();
  });

  it('revoca el token extrayendo jti y fecha de expiración', async () => {
    const expDate = new Date('2026-12-31');
    mockAuthDomainService.extraerJti.mockReturnValue('jti-abc');
    mockAuthDomainService.extraerExpiracion.mockReturnValue(expDate);
    mockTokenBlacklist.revocarToken.mockResolvedValue(undefined);

    await useCase.execute('token.firmado.aqui');

    expect(mockAuthDomainService.extraerJti).toHaveBeenCalledWith('token.firmado.aqui');
    expect(mockAuthDomainService.extraerExpiracion).toHaveBeenCalledWith('token.firmado.aqui');
    expect(mockTokenBlacklist.revocarToken).toHaveBeenCalledWith('jti-abc', expDate);
  });

  it('propaga error si revocarToken falla', async () => {
    mockAuthDomainService.extraerJti.mockReturnValue('jti-x');
    mockAuthDomainService.extraerExpiracion.mockReturnValue(new Date());
    mockTokenBlacklist.revocarToken.mockRejectedValue(new Error('DB error'));

    await expect(useCase.execute('token')).rejects.toThrow('DB error');
  });
});
