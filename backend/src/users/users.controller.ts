import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { UsersService } from './users.service';
import { Currency, User } from './user.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';

class UpdateProfileDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @IsEmail()
  @MaxLength(255)
  email: string;
}

class UpdateCurrencyDto {
  @IsEnum(Currency)
  currency: Currency;
}

class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  newPassword: string;
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  private formatUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      currency: user.currency,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  @Get('profile')
  async getProfile(@Req() req: { user: { id: string } }) {
    const user = await this.usersService.findById(req.user.id);

    if (!user) {
      return null;
    }

    return this.formatUser(user);
  }

  @Patch('profile')
  async updateProfile(
    @Req() req: { user: { id: string } },
    @Body() body: UpdateProfileDto,
  ) {
    const user = await this.usersService.updateProfile(req.user.id, body);

    return this.formatUser(user);
  }

  @Patch('currency')
  async updateCurrency(
    @Req() req: { user: { id: string } },
    @Body() body: UpdateCurrencyDto,
  ) {
    const user = await this.usersService.updateCurrency(
      req.user.id,
      body.currency,
    );

    return this.formatUser(user);
  }

  @Patch('password')
  async changePassword(
    @Req() req: { user: { id: string } },
    @Body() body: ChangePasswordDto,
  ) {
    await this.usersService.changePassword(
      req.user.id,
      body.currentPassword,
      body.newPassword,
    );

    return {
      message: 'Password changed successfully.',
    };
  }
}
