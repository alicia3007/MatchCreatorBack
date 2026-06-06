import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  it('returns mapped user payload', () => {
    const configService = {
      get: jest.fn().mockReturnValue('secret-value'),
    } as unknown as ConfigService;

    const strategy = new JwtStrategy(configService);

    expect(
      strategy.validate({
        id: 'user-1',
        email: 'user@example.com',
        role: 'creator',
      }),
    ).toEqual({
      userId: 'user-1',
      email: 'user@example.com',
      role: 'creator',
    });
  });
});