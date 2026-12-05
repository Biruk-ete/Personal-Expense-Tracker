import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { Currency, User } from './user.entity';

describe('UsersController', () => {
  let controller: UsersController;

  const usersService = {
    findById: jest.fn(),
    updateProfile: jest.fn(),
    updateCurrency: jest.fn(),
    changePassword: jest.fn(),
  };

  const user = {
    id: 'user-123',
    name: 'Test User',
    email: 'test@example.com',
    currency: Object.values(Currency)[0] as Currency,
    password: 'hashed-password',
    createdAt: new Date('2026-01-01'),
    updatedAt: new Date('2026-01-02'),
  } as User;

  const request = {
    user: { id: 'user-123' },
  };

  const expectedUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    currency: user.currency,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: usersService,
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return the user profile', async () => {
      usersService.findById.mockResolvedValue(user);

      await expect(controller.getProfile(request)).resolves.toEqual(
        expectedUser,
      );

      expect(usersService.findById).toHaveBeenCalledWith('user-123');
    });

    it('should return null when the user does not exist', async () => {
      usersService.findById.mockResolvedValue(null);

      await expect(controller.getProfile(request)).resolves.toBeNull();
    });
  });

  describe('updateProfile', () => {
    it('should update and return the user profile', async () => {
      const dto = {
        name: 'Updated User',
        email: 'updated@example.com',
      };

      usersService.updateProfile.mockResolvedValue({
        ...user,
        ...dto,
      });

      await expect(controller.updateProfile(request, dto)).resolves.toEqual({
        ...expectedUser,
        ...dto,
      });

      expect(usersService.updateProfile).toHaveBeenCalledWith('user-123', dto);
    });
  });

  describe('updateCurrency', () => {
    it('should update and return the currency', async () => {
      const dto = { currency: user.currency };

      usersService.updateCurrency.mockResolvedValue(user);

      await expect(controller.updateCurrency(request, dto)).resolves.toEqual(
        expectedUser,
      );

      expect(usersService.updateCurrency).toHaveBeenCalledWith(
        'user-123',
        dto.currency,
      );
    });
  });

  describe('changePassword', () => {
    it('should change the password successfully', async () => {
      const dto = {
        currentPassword: 'OldPassword123!',
        newPassword: 'NewPassword123!',
      };

      usersService.changePassword.mockResolvedValue(undefined);

      await expect(controller.changePassword(request, dto)).resolves.toEqual({
        message: 'Password changed successfully.',
      });

      expect(usersService.changePassword).toHaveBeenCalledWith(
        'user-123',
        dto.currentPassword,
        dto.newPassword,
      );
    });
  });
});
