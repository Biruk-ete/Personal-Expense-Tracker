import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { Transaction, TransactionType } from './transaction.entity';
import { Category, CategoryType } from '../categories/category.entity';

describe('TransactionsService', () => {
  let service: TransactionsService;

  const category = {
    id: 'category-123',
    name: 'Food',
    type: CategoryType.EXPENSE,
    user: { id: 'user-123' },
  } as Category;

  const transaction = {
    id: 'transaction-123',
    description: 'Groceries',
    amount: 500,
    type: TransactionType.EXPENSE,
    category: 'Food',
    categoryRecord: category,
    date: '2026-11-23',
    user: { id: 'user-123' },
  } as Transaction;

  const mockTransactionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
    delete: jest.fn(),
  };

  const mockCategoryRepository = {
    findOne: jest.fn(),
  };

  const queryBuilder = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepository,
        },
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);

    mockTransactionRepository.createQueryBuilder.mockReturnValue(queryBuilder);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = {
      description: 'Groceries',
      amount: 500,
      type: TransactionType.EXPENSE,
      categoryId: 'category-123',
      date: '2026-11-23',
    };

    it('should create a transaction with a valid category', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(category);
      mockTransactionRepository.create.mockReturnValue(transaction);
      mockTransactionRepository.save.mockResolvedValue(transaction);

      const result = await service.create(dto, 'user-123');

      expect(result).toEqual(transaction);
      expect(mockCategoryRepository.findOne).toHaveBeenCalledWith({
        where: {
          id: 'category-123',
          user: { id: 'user-123' },
        },
      });
      expect(mockTransactionRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          description: 'Groceries',
          amount: 500,
          category: 'Food',
          categoryRecord: category,
          user: { id: 'user-123' },
        }),
      );
      expect(mockTransactionRepository.save).toHaveBeenCalled();
    });

    it('should reject a category that does not exist or belong to the user', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(null);

      await expect(service.create(dto, 'user-123')).rejects.toThrow(
        NotFoundException,
      );

      expect(mockTransactionRepository.save).not.toHaveBeenCalled();
    });

    it('should reject a category with the wrong transaction type', async () => {
      mockCategoryRepository.findOne.mockResolvedValue({
        ...category,
        type: CategoryType.INCOME,
      });

      await expect(service.create(dto, 'user-123')).rejects.toThrow(
        BadRequestException,
      );

      expect(mockTransactionRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update an existing transaction', async () => {
      const existingTransaction = { ...transaction };

      mockTransactionRepository.findOne.mockResolvedValue(existingTransaction);
      mockCategoryRepository.findOne.mockResolvedValue(category);
      mockTransactionRepository.save.mockImplementation(async (value) => value);

      const result = await service.update('transaction-123', 'user-123', {
        description: 'Updated groceries',
      });

      expect(result.description).toBe('Updated groceries');
      expect(mockTransactionRepository.save).toHaveBeenCalled();
    });

    it('should reject updating a transaction that does not belong to the user', async () => {
      mockTransactionRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('transaction-123', 'another-user', {
          description: 'Updated',
        }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject changing transaction type when the category type does not match', async () => {
      mockTransactionRepository.findOne.mockResolvedValue({
        ...transaction,
        categoryRecord: category,
      });

      mockCategoryRepository.findOne.mockResolvedValue(category);

      await expect(
        service.update('transaction-123', 'user-123', {
          type: TransactionType.INCOME,
        }),
      ).rejects.toThrow(BadRequestException);

      expect(mockTransactionRepository.save).not.toHaveBeenCalled();
    });

    it('should require a category when changing type of a legacy transaction without one', async () => {
      mockTransactionRepository.findOne.mockResolvedValue({
        ...transaction,
        categoryRecord: null,
      });

      await expect(
        service.update('transaction-123', 'user-123', {
          type: TransactionType.INCOME,
        }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('should return transactions with pagination information', async () => {
      queryBuilder.getManyAndCount.mockResolvedValue([[transaction], 1]);

      const result = await service.findAll('user-123');

      expect(result).toEqual({
        data: [transaction],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      expect(queryBuilder.where).toHaveBeenCalledWith(
        'transaction.userId = :userId',
        { userId: 'user-123' },
      );
      expect(queryBuilder.skip).toHaveBeenCalledWith(0);
      expect(queryBuilder.take).toHaveBeenCalledWith(10);
    });

    it('should apply search and transaction filters', async () => {
      queryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      await service.findAll('user-123', {
        search: ' groceries ',
        type: 'expense',
        category: 'Food',
        startDate: '2026-11-01',
        endDate: '2026-11-23',
      });

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'transaction.description ILIKE :search',
        { search: '%groceries%' },
      );

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'transaction.type = :type',
        { type: 'expense' },
      );

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'category.name = :category',
        { category: 'Food' },
      );

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'transaction.date >= :startDate',
        { startDate: '2026-11-01' },
      );

      expect(queryBuilder.andWhere).toHaveBeenCalledWith(
        'transaction.date <= :endDate',
        { endDate: '2026-11-23' },
      );
    });

    it('should enforce pagination limits', async () => {
      queryBuilder.getManyAndCount.mockResolvedValue([[], 0]);

      const result = await service.findAll('user-123', {
        page: -5,
        limit: 500,
      });

      expect(result.page).toBe(1);
      expect(result.limit).toBe(100);
      expect(queryBuilder.skip).toHaveBeenCalledWith(0);
      expect(queryBuilder.take).toHaveBeenCalledWith(100);
    });
  });

  describe('remove', () => {
    it('should delete a transaction belonging to the user', async () => {
      mockTransactionRepository.delete.mockResolvedValue({
        affected: 1,
      });

      await service.remove('transaction-123', 'user-123');

      expect(mockTransactionRepository.delete).toHaveBeenCalledWith({
        id: 'transaction-123',
        user: { id: 'user-123' },
      });
    });

    it('should reject deleting a transaction that does not belong to the user', async () => {
      mockTransactionRepository.delete.mockResolvedValue({
        affected: 0,
      });

      await expect(
        service.remove('transaction-123', 'another-user'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
