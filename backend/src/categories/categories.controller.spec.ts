import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';
import { CategoryType } from './category.entity';

describe('CategoriesController', () => {
  let controller: CategoriesController;

  const mockCategoriesService = {
    create: jest.fn(),
    findAll: jest.fn(),
    update: jest.fn(),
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
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: mockCategoriesService,
        },
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a category', async () => {
    const dto = {
      name: 'Food',
      type: CategoryType.EXPENSE,
      color: '#16A34A',
    };

    mockCategoriesService.create.mockResolvedValue(dto);

    await controller.create(request as never, dto);

    expect(mockCategoriesService.create).toHaveBeenCalledWith('user-123', dto);
  });

  it('should return all categories', async () => {
    mockCategoriesService.findAll.mockResolvedValue([]);

    await controller.findAll(request as never);

    expect(mockCategoriesService.findAll).toHaveBeenCalledWith('user-123');
  });

  it('should update a category', async () => {
    const dto = { name: 'Groceries' };

    mockCategoriesService.update.mockResolvedValue(dto);

    await controller.update('category-123', request as never, dto);

    expect(mockCategoriesService.update).toHaveBeenCalledWith(
      'category-123',
      'user-123',
      dto,
    );
  });

  it('should delete a category', async () => {
    mockCategoriesService.remove.mockResolvedValue(undefined);

    await controller.remove('category-123', request as never);

    expect(mockCategoriesService.remove).toHaveBeenCalledWith(
      'category-123',
      'user-123',
    );
  });
});
