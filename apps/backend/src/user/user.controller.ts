import { Body, Controller, Get, Patch } from '@nestjs/common';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { UpdateUserOptionsDto } from './dto/update-user-options.dto';
import { UpdateUserProfileDto } from './dto/update-user-profile.dto';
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
}
