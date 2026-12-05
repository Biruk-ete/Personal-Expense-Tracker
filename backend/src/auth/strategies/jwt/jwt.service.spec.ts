import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../../../users/users.service';
import { JwtStrategy } from './jwt.service';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  const configService = {
    get: jest.fn().mockReturnValue('test-secret'),
  };

  const usersService = {
    findById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    configService.get.mockReturnValue('test-secret');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: ConfigService, useValue: configService },
        { provide: UsersService, useValue: usersService },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return the authenticated user', async () => {
      usersService.findById.mockResolvedValue({
        id: 'user-123',
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed-password',
      });

      const result = await strategy.validate({
        sub: 'user-123',
        email: 'test@example.com',
      });

      expect(usersService.findById).toHaveBeenCalledWith('user-123');
      expect(result).toEqual({
        id: 'user-123',
        name: 'Test User',
        email: 'test@example.com',
      });
    });

    it('should reject a token when the user does not exist', async () => {
      usersService.findById.mockResolvedValue(null);

      await expect(
        strategy.validate({
          sub: 'unknown-user',
          email: 'test@example.com',
        }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
