import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { TransactionType } from './transaction.entity';

describe('TransactionsController', () => {
  let controller: TransactionsController;

  const mockTransactionsService = {
    create: jest.fn(),
    update: jest.fn(),
    findAll: jest.fn(),
    remove: jest.fn(),
  };

  const request = {
    user: {
      id: 'user-123',
      name: 'QA Tester',
      email: 'qa@example.com',
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [
        {
          provide: TransactionsService,
          useValue: mockTransactionsService,
        },
      ],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a transaction for the authenticated user', async () => {
    const dto = {
      description: 'Groceries',
      amount: 500,
      type: TransactionType.EXPENSE,
      categoryId: 'category-123',
      date: '2026-11-23',
    };

    mockTransactionsService.create.mockResolvedValue(dto);

    await controller.create(dto, request as never);

    expect(mockTransactionsService.create).toHaveBeenCalledWith(
      dto,
      'user-123',
    );
  });

  it('should return transactions with filters', async () => {
    const filters = {
      type: 'expense' as const,
      category: 'Food',
      page: 1,
      limit: 10,
    };

    mockTransactionsService.findAll.mockResolvedValue({
      data: [],
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });

    await controller.findAll(request as never, filters);

    expect(mockTransactionsService.findAll).toHaveBeenCalledWith(
      'user-123',
      filters,
    );
  });

  it('should update a transaction for the authenticated user', async () => {
    const dto = { description: 'Updated groceries' };

    mockTransactionsService.update.mockResolvedValue(dto);

    await controller.update('transaction-123', dto, request as never);

    expect(mockTransactionsService.update).toHaveBeenCalledWith(
      'transaction-123',
      'user-123',
      dto,
    );
  });

  it('should delete a transaction for the authenticated user', async () => {
    mockTransactionsService.remove.mockResolvedValue(undefined);

    await controller.remove('transaction-123', request as never);

    expect(mockTransactionsService.remove).toHaveBeenCalledWith(
      'transaction-123',
      'user-123',
    );
  });
});
