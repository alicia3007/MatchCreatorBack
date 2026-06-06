import { ForbiddenException } from '@nestjs/common';
import { CreatorGuard, CompanyGuard } from './guards';

describe('Role guards', () => {
  const createContext = (role?: string) =>
    ({
      switchToHttp: () => ({
        getRequest: () => ({ user: { role } }),
      }),
    }) as never;

  it('allows creators through CreatorGuard', () => {
    const guard = new CreatorGuard();

    expect(guard.canActivate(createContext('creator'))).toBe(true);
  });

  it('blocks non-creators in CreatorGuard', () => {
    const guard = new CreatorGuard();

    expect(() => guard.canActivate(createContext('company'))).toThrow(
      new ForbiddenException('Only creators can access this endpoint'),
    );
  });

  it('allows companies through CompanyGuard', () => {
    const guard = new CompanyGuard();

    expect(guard.canActivate(createContext('company'))).toBe(true);
  });

  it('blocks non-companies in CompanyGuard', () => {
    const guard = new CompanyGuard();

    expect(() => guard.canActivate(createContext('creator'))).toThrow(
      new ForbiddenException('Only companies can access this endpoint'),
    );
  });
});