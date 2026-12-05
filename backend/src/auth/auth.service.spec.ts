import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { EmailService } from './email/email.service';

describe('AuthService', () => {
  let service: AuthService;

  const usersService = {
    findByEmail: jest.fn(),
    create: jest.fn(),
  };

  const jwtService = {
    signAsync: jest.fn(),
  };

  const emailService = {
    sendPasswordResetEmail: jest.fn(),
  };

  const user = {
    id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    password: '',
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: jwtService },
        { provide: EmailService, useValue: emailService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jwtService.signAsync.mockResolvedValue('test-access-token');
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user and return an access token', async () => {
      usersService.findByEmail.mockResolvedValue(null);
      usersService.create.mockImplementation(async (data) => ({
        ...data,
        id: user.id,
      }));

      const result = await service.register(
        user.name,
        user.email,
        'Password123!',
      );

      expect(usersService.findByEmail).toHaveBeenCalledWith(user.email);
      expect(usersService.create).toHaveBeenCalled();

      const savedUser = usersService.create.mock.calls[0][0];

      expect(savedUser.password).not.toBe('Password123!');
      expect(await bcrypt.compare('Password123!', savedUser.password)).toBe(
        true,
      );

      expect(result).toEqual({
        accessToken: 'test-access-token',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    });

    it('should reject an already registered email', async () => {
      usersService.findByEmail.mockResolvedValue(user);

      await expect(
        service.register(user.name, user.email, 'Password123!'),
      ).rejects.toThrow(ConflictException);

      expect(usersService.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should log in with valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('Password123!', 12);

      usersService.findByEmail.mockResolvedValue({
        ...user,
        password: hashedPassword,
      });

      const result = await service.login(user.email, 'Password123!');

      expect(result).toEqual({
        accessToken: 'test-access-token',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    });

    it('should reject an unknown email', async () => {
      usersService.findByEmail.mockResolvedValue(null);

      await expect(service.login(user.email, 'Password123!')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should reject an incorrect password', async () => {
      const hashedPassword = await bcrypt.hash('Password123!', 12);

      usersService.findByEmail.mockResolvedValue({
        ...user,
        password: hashedPassword,
      });

      await expect(service.login(user.email, 'WrongPassword!')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
