import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { Category, CategoryType } from './category.entity';
import { Transaction } from '../transactions/transaction.entity';

describe('CategoriesService', () => {
  let service: CategoriesService;

  const mockCategoryRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
  };

  const mockTransactionRepository = {
    count: jest.fn(),
  };

  const category = {
    id: 'category-123',
    name: 'Food',
    type: CategoryType.EXPENSE,
    color: '#16A34A',
    user: { id: 'user-123' },
  } as Category;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriesService,
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepository,
        },
      ],
    }).compile();

    service = module.get<CategoriesService>(CategoriesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a category', async () => {
      const dto = {
        name: ' Food ',
        type: CategoryType.EXPENSE,
        color: '#16A34A',
      };

      mockCategoryRepository.findOne.mockResolvedValue(null);
      mockCategoryRepository.create.mockReturnValue(category);
      mockCategoryRepository.save.mockResolvedValue(category);

      const result = await service.create('user-123', dto);

      expect(result).toEqual(category);
      expect(mockCategoryRepository.create).toHaveBeenCalledWith({
        ...dto,
        name: 'Food',
        user: { id: 'user-123' },
      });
      expect(mockCategoryRepository.save).toHaveBeenCalled();
    });

    it('should reject duplicate categories', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(category);

      await expect(
        service.create('user-123', {
          name: 'Food',
          type: CategoryType.EXPENSE,
          color: '#16A34A',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('should return categories belonging to the user', async () => {
      mockCategoryRepository.find.mockResolvedValue([category]);

      const result = await service.findAll('user-123');

      expect(result).toEqual([category]);
      expect(mockCategoryRepository.find).toHaveBeenCalledWith({
        where: { user: { id: 'user-123' } },
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('update', () => {
    it('should update an existing category', async () => {
      const updatedCategory = { ...category, name: 'Groceries' };

      mockCategoryRepository.findOne
        .mockResolvedValueOnce(category)
        .mockResolvedValueOnce(null);

      mockCategoryRepository.save.mockResolvedValue(updatedCategory);

      const result = await service.update('category-123', 'user-123', {
        name: 'Groceries',
      });

      expect(result.name).toBe('Groceries');
      expect(mockCategoryRepository.save).toHaveBeenCalled();
    });

    it('should reject updating a nonexistent category', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('missing-id', 'user-123', { name: 'Groceries' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should reject deleting a category used by transactions', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(category);
      mockTransactionRepository.count.mockResolvedValue(1);

      await expect(service.remove('category-123', 'user-123')).rejects.toThrow(
        ConflictException,
      );

      expect(mockCategoryRepository.remove).not.toHaveBeenCalled();
    });

    it('should delete a category that has no transactions', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(category);
      mockTransactionRepository.count.mockResolvedValue(0);
      mockCategoryRepository.remove.mockResolvedValue(category);

      await service.remove('category-123', 'user-123');

      expect(mockCategoryRepository.remove).toHaveBeenCalledWith(category);
    });

    it('should reject deleting a nonexistent category', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(null);

      await expect(service.remove('missing-id', 'user-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
