import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import {
  LoginDto,
  RegisterCompanyDto,
  RegisterCreatorDto,
} from '../dtos/auth.dto';

describe('AuthController', () => {
  let controller: AuthController;

  const mockAuthService = {
    registerCreator: jest.fn(),
    registerCompany: jest.fn(),
    login: jest.fn(),
    getMe: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('registerCreator', () => {
    it('should call authService.registerCreator with dto', async () => {
      const dto: RegisterCreatorDto = {
        email: 'creator@test.com',
        password: 'Password123',
        name: 'Test Creator',
      } as RegisterCreatorDto;

      const result = {
        accessToken: 'mock-token',
        user: {
          id: 'creator-id',
          email: dto.email,
        },
      };

      mockAuthService.registerCreator.mockResolvedValue(result);

      await expect(controller.registerCreator(dto)).resolves.toBe(result);

      expect(mockAuthService.registerCreator).toHaveBeenCalledTimes(1);
      expect(mockAuthService.registerCreator).toHaveBeenCalledWith(dto);
    });
  });

  describe('registerCompany', () => {
    it('should call authService.registerCompany with dto', async () => {
      const dto: RegisterCompanyDto = {
        email: 'company@test.com',
        password: 'Password123',
        name: 'Test Company',
      } as RegisterCompanyDto;

      const result = {
        accessToken: 'mock-token',
        user: {
          id: 'company-id',
          email: dto.email,
        },
      };

      mockAuthService.registerCompany.mockResolvedValue(result);

      await expect(controller.registerCompany(dto)).resolves.toBe(result);

      expect(mockAuthService.registerCompany).toHaveBeenCalledTimes(1);
      expect(mockAuthService.registerCompany).toHaveBeenCalledWith(dto);
    });
  });

  describe('login', () => {
    it('should call authService.login with login dto', async () => {
      const dto: LoginDto = {
        email: 'user@test.com',
        password: 'Password123',
      } as LoginDto;

      const result = {
        accessToken: 'mock-token',
        user: {
          id: 'user-id',
          email: dto.email,
        },
      };

      mockAuthService.login.mockResolvedValue(result);

      await expect(controller.login(dto)).resolves.toBe(result);

      expect(mockAuthService.login).toHaveBeenCalledTimes(1);
      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
    });
  });

  describe('logout', () => {
    it('should return logout message', () => {
      const result = controller.logout();

      expect(result).toEqual({
        message: 'Logged out successfully',
      });
    });
  });

  describe('getMe', () => {
    it('should call authService.getMe with user id from request', async () => {
      const req = {
        user: {
          id: 'user-id',
        },
      };

      const result = {
        accessToken: 'mock-token',
        user: {
          id: 'user-id',
          email: 'user@test.com',
        },
      };

      mockAuthService.getMe.mockResolvedValue(result);

      await expect(controller.getMe(req)).resolves.toBe(result);

      expect(mockAuthService.getMe).toHaveBeenCalledTimes(1);
      expect(mockAuthService.getMe).toHaveBeenCalledWith('user-id');
    });
  });
});
