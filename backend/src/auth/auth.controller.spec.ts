import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  const authService = {
    register: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: authService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a user', async () => {
      const dto = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'Password123!',
      };

      const result = {
        accessToken: 'test-token',
        user: {
          id: 'user-123',
          name: dto.name,
          email: dto.email,
        },
      };

      authService.register.mockResolvedValue(result);

      await expect(controller.register(dto)).resolves.toEqual(result);

      expect(authService.register).toHaveBeenCalledWith(
        dto.name,
        dto.email,
        dto.password,
      );
    });
  });

  describe('login', () => {
    it('should log in a user', async () => {
      const dto = {
        email: 'test@example.com',
        password: 'Password123!',
      };

      const result = {
        accessToken: 'test-token',
        user: {
          id: 'user-123',
          name: 'Test User',
          email: dto.email,
        },
      };

      authService.login.mockResolvedValue(result);

      await expect(controller.login(dto)).resolves.toEqual(result);

      expect(authService.login).toHaveBeenCalledWith(dto.email, dto.password);
    });
  });

  describe('getProfile', () => {
    it('should return the authenticated user', () => {
      const request = {
        user: {
          id: 'user-123',
          name: 'Test User',
          email: 'test@example.com',
        },
      };

      expect(controller.getProfile(request)).toEqual(request.user);
    });
  });
});
