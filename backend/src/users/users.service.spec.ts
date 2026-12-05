import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import {
  NotFoundException,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User, Currency } from './user.entity';

describe('UsersService', () => {
  let service: UsersService;

  const userRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const user = {
    id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashed-password',
    currency: Object.values(Currency)[0] as Currency,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: userRepository,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByEmail', () => {
    it('should find a user by email', async () => {
      userRepository.findOne.mockResolvedValue(user);

      await expect(service.findByEmail(user.email)).resolves.toEqual(user);
    });
  });

  describe('findById', () => {
    it('should find a user by ID', async () => {
      userRepository.findOne.mockResolvedValue(user);

      await expect(service.findById(user.id)).resolves.toEqual(user);
    });
  });

  describe('create', () => {
    it('should create and save a user', async () => {
      userRepository.create.mockReturnValue(user);
      userRepository.save.mockResolvedValue(user);

      await expect(service.create(user)).resolves.toEqual(user);

      expect(userRepository.create).toHaveBeenCalledWith(user);
      expect(userRepository.save).toHaveBeenCalledWith(user);
    });
  });

  describe('updateProfile', () => {
    it('should update the user profile', async () => {
      const existingUser = { ...user };
      userRepository.findOne
        .mockResolvedValueOnce(existingUser)
        .mockResolvedValueOnce(existingUser);
      userRepository.save.mockImplementation(async (value) => value);

      const result = await service.updateProfile(user.id, {
        name: ' Updated User ',
        email: ' TEST@EXAMPLE.COM ',
      });

      expect(result.name).toBe('Updated User');
      expect(result.email).toBe('test@example.com');
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('should reject a missing user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateProfile(user.id, {
          name: 'Updated User',
          email: 'updated@example.com',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject an email used by another user', async () => {
      userRepository.findOne
        .mockResolvedValueOnce({ ...user })
        .mockResolvedValueOnce({ ...user, id: 'another-user' });

      await expect(
        service.updateProfile(user.id, {
          name: 'Updated User',
          email: 'other@example.com',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('updateCurrency', () => {
    it('should update the user currency', async () => {
      const existingUser = { ...user };
      userRepository.findOne.mockResolvedValue(existingUser);
      userRepository.save.mockImplementation(async (value) => value);

      const result = await service.updateCurrency(user.id, user.currency);

      expect(result.currency).toBe(user.currency);
      expect(userRepository.save).toHaveBeenCalledWith(existingUser);
    });

    it('should reject a missing user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateCurrency(user.id, user.currency),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('changePassword', () => {
    it('should change the password successfully', async () => {
      const hashedPassword = await bcrypt.hash('OldPassword123!', 12);
      const existingUser = { ...user, password: hashedPassword };

      userRepository.findOne.mockResolvedValue(existingUser);
      userRepository.save.mockImplementation(async (value) => value);

      await service.changePassword(
        user.id,
        'OldPassword123!',
        'NewPassword123!',
      );

      expect(
        await bcrypt.compare('NewPassword123!', existingUser.password),
      ).toBe(true);
      expect(userRepository.save).toHaveBeenCalledWith(existingUser);
    });

    it('should reject a missing user', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(
        service.changePassword(user.id, 'OldPassword123!', 'NewPassword123!'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject an incorrect current password', async () => {
      const hashedPassword = await bcrypt.hash('OldPassword123!', 12);
      userRepository.findOne.mockResolvedValue({
        ...user,
        password: hashedPassword,
      });

      await expect(
        service.changePassword(user.id, 'WrongPassword!', 'NewPassword123!'),
      ).rejects.toThrow(UnauthorizedException);
    });

    it('should reject the same current and new password', async () => {
      const hashedPassword = await bcrypt.hash('OldPassword123!', 12);
      userRepository.findOne.mockResolvedValue({
        ...user,
        password: hashedPassword,
      });

      await expect(
        service.changePassword(user.id, 'OldPassword123!', 'OldPassword123!'),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
