import 'reflect-metadata';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { ROLES_KEY } from '../decorators/roles.decorator';

// RF-13: Control de acceso por roles
describe('RolesGuard', () => {
  let guard: RolesGuard;

  beforeEach(() => {
    guard = new RolesGuard(new Reflector());
  });

  function buildCtx(userRol: string | null, rolesRequeridos: string[]): ExecutionContext {
    const handler = function testHandler() {};
    Reflect.defineMetadata(ROLES_KEY, rolesRequeridos, handler);
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user: userRol ? { rol: userRol } : undefined }),
      }),
      getHandler: () => handler,
      getClass: () => class {},
    } as unknown as ExecutionContext;
  }

  it('permite acceso cuando la ruta no tiene roles definidos', () => {
    const handler = function sinRoles() {};
    const ctx = {
      switchToHttp: () => ({ getRequest: () => ({ user: { rol: 'Investigador' } }) }),
      getHandler: () => handler,
      getClass: () => class {},
    } as unknown as ExecutionContext;
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('permite acceso a Investigador en ruta de Investigador', () => {
    expect(guard.canActivate(buildCtx('Investigador', ['Investigador']))).toBe(true);
  });

  it('permite acceso a Administrador en ruta de Administrador', () => {
    expect(guard.canActivate(buildCtx('Administrador', ['Administrador']))).toBe(true);
  });

  it('permite acceso a AutoridadIndigena cuando está en la lista', () => {
    expect(guard.canActivate(buildCtx('AutoridadIndigena', ['Investigador', 'AutoridadIndigena']))).toBe(true);
  });

  it('deniega a Administrador rutas exclusivas de Investigador (CU-01, CU-11)', () => {
    expect(guard.canActivate(buildCtx('Administrador', ['Investigador']))).toBe(false);
  });

  it('deniega a AutoridadIndigena rutas exclusivas de Administrador (CU-15,16,17)', () => {
    expect(guard.canActivate(buildCtx('AutoridadIndigena', ['Administrador']))).toBe(false);
  });

  it('deniega a Investigador rutas exclusivas de Administrador', () => {
    expect(guard.canActivate(buildCtx('Investigador', ['Administrador']))).toBe(false);
  });

  it('deniega acceso si el usuario no tiene rol (sin autenticación)', () => {
    expect(guard.canActivate(buildCtx(null, ['Investigador']))).toBe(false);
  });

  it('permite acceso a Administrador en rutas compartidas Admin+Investigador (CU-12)', () => {
    expect(guard.canActivate(buildCtx('Administrador', ['Administrador', 'Investigador']))).toBe(true);
    expect(guard.canActivate(buildCtx('Investigador', ['Administrador', 'Investigador']))).toBe(true);
  });
});
