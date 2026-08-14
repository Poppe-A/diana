import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { UpdateUserOptionsDto } from './dto/update-user-options.dto';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
import { CreateUserMetricDto } from '../user-metric/dto/create-user-metric.dto';
import { UpdateUserMetricDto } from '../user-metric/dto/update-user-metric.dto';
import { UserService } from './user.service';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.userService.getPublicUser(user.id);
  }

  @Patch('me/profile')
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateUserProfileDto) {
    return this.userService.updateProfile(user.id, dto);
  }

  @Patch('me/options')
  updateOptions(@CurrentUser() user: AuthUser, @Body() dto: UpdateUserOptionsDto) {
    return this.userService.updateOptions(user.id, dto);
  }

  @Post('me/metrics')
  createMetric(@CurrentUser() user: AuthUser, @Body() dto: CreateUserMetricDto) {
    return this.userService.createMetric(user.id, dto.name);
  }

  @Patch('me/metrics/:id')
  updateMetric(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserMetricDto,
  ) {
    return this.userService.updateMetricEnabled(user.id, id, dto.enabled);
  }
}
