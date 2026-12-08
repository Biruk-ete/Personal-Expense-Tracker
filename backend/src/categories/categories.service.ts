import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';
import { Transaction } from '../transactions/transaction.entity';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,

    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  async create(userId: string, dto: CreateCategoryDto): Promise<Category> {
    const existingCategory = await this.categoryRepository.findOne({
      where: {
        name: dto.name.trim(),
        type: dto.type,
        user: { id: userId },
      },
    });

    if (existingCategory) {
      throw new ConflictException(
        'A category with this name and type already exists.',
      );
    }

    const category = this.categoryRepository.create({
      ...dto,
      name: dto.name.trim(),
      user: { id: userId },
    });

    return this.categoryRepository.save(category);
  }

  async findAll(userId: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
    });
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateCategoryDto,
  ): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id, user: { id: userId } },
    });

    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    const name = dto.name?.trim();

    if (name !== undefined) {
      const existingCategory = await this.categoryRepository.findOne({
        where: {
          name,
          type: dto.type ?? category.type,
          user: { id: userId },
        },
      });

      if (existingCategory && existingCategory.id !== id) {
        throw new ConflictException(
          'A category with this name and type already exists.',
        );
      }
    }

    Object.assign(category, dto);

    if (name !== undefined) {
      category.name = name;
    }

    return this.categoryRepository.save(category);
  }

  async remove(id: string, userId: string): Promise<void> {
    const category = await this.categoryRepository.findOne({
      where: { id, user: { id: userId } },
    });

    if (!category) {
      throw new NotFoundException('Category not found.');
    }

    const transactionCount = await this.transactionRepository.count({
      where: {
        categoryRecord: { id },
      },
    });

    if (transactionCount > 0) {
      throw new ConflictException(
        'This category cannot be deleted because it is used by one or more transactions.',
      );
    }

    await this.categoryRepository.remove(category);
  }
}
