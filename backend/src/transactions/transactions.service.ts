import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from './transaction.entity';
import { Category } from '../categories/category.entity';
import { CategoryType } from '../categories/category.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

interface TransactionFilters {
  search?: string;
  type?: 'income' | 'expense';
  category?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  private async validateCategory(
    categoryId: string,
    userId: string,
    type: TransactionType,
  ): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: {
        id: categoryId,
        user: { id: userId },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const expectedCategoryType =
      type === TransactionType.INCOME
        ? CategoryType.INCOME
        : CategoryType.EXPENSE;

    if (category.type !== expectedCategoryType) {
      throw new BadRequestException(
        'Category type must match transaction type',
      );
    }

    return category;
  }

  async create(
    createTransactionDto: CreateTransactionDto,
    userId: string,
  ): Promise<Transaction> {
    const category = await this.validateCategory(
      createTransactionDto.categoryId,
      userId,
      createTransactionDto.type,
    );

    const transaction = this.transactionRepository.create({
      description: createTransactionDto.description,
      amount: createTransactionDto.amount,
      type: createTransactionDto.type,
      category: category.name,
      categoryRecord: category,
      date: createTransactionDto.date,
      user: { id: userId } as any,
    });

    return this.transactionRepository.save(transaction);
  }

  async update(
    id: string,
    userId: string,
    updateTransactionDto: UpdateTransactionDto,
  ): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: {
        id,
        user: { id: userId },
      },
      relations: {
        categoryRecord: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    const { categoryId, ...updateData } = updateTransactionDto;

    const nextType = updateData.type ?? transaction.type;

    let category = transaction.categoryRecord;

    if (categoryId) {
      category = await this.validateCategory(categoryId, userId, nextType);
    } else if (category) {
      await this.validateCategory(category.id, userId, nextType);
    } else if (updateData.type) {
      throw new BadRequestException(
        'Please select a category for this transaction',
      );
    }

    Object.assign(transaction, updateData);

    if (category) {
      transaction.category = category.name;
      transaction.categoryRecord = category;
    }

    return this.transactionRepository.save(transaction);
  }

  async findAll(userId: string, filters: TransactionFilters = {}) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const today = new Date();
    const cutoffDate = new Date(
      today.getFullYear(),
      today.getMonth() - 6,
      today.getDate(),
    );

    const sixMonthsAgo = [
      cutoffDate.getFullYear(),
      String(cutoffDate.getMonth() + 1).padStart(2, '0'),
      String(cutoffDate.getDate()).padStart(2, '0'),
    ].join('-');

    const query = this.transactionRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.categoryRecord', 'category')
      .where('transaction.userId = :userId', { userId })
      .andWhere('transaction.date >= :sixMonthsAgo', {
        sixMonthsAgo,
      });

    if (filters.search?.trim()) {
      query.andWhere('transaction.description ILIKE :search', {
        search: `%${filters.search.trim()}%`,
      });
    }

    if (filters.type) {
      query.andWhere('transaction.type = :type', {
        type: filters.type,
      });
    }

    if (filters.category) {
      query.andWhere('category.name = :category', {
        category: filters.category,
      });
    }

    if (filters.startDate) {
      query.andWhere('transaction.date >= :startDate', {
        startDate: filters.startDate,
      });
    }

    if (filters.endDate) {
      query.andWhere('transaction.date <= :endDate', {
        endDate: filters.endDate,
      });
    }

    const [data, total] = await query
      .orderBy('transaction.date', 'DESC')
      .addOrderBy('transaction.createdAt', 'DESC')
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async remove(id: string, userId: string): Promise<void> {
    const result = await this.transactionRepository.delete({
      id,
      user: { id: userId },
    });

    if (result.affected === 0) {
      throw new NotFoundException('Transaction not found');
    }
  }
}
