import { Body, Controller, Patch }  from '@nestjs/common';
import { UsersService }             from '@/users/users.service';
import { UpdateUsernameDto }        from '@/users/dto/update-username.dto';
import { CurrentUserId }            from '@/auth/current-user-id.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Patch('me')
  async updateMe(@CurrentUserId() userId: string, @Body() dto: UpdateUsernameDto) {
    const user = await this.usersService.updateUsername(userId, dto.username);
    return { id: user.id, email: user.email, username: user.username };
  }

}
