import { TypeOrmModule }  from '@nestjs/typeorm';
import { Module }         from '@nestjs/common';
import { User }           from '@/users/user.entity';
import { UsersService }   from '@/users/users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
})

export class UsersModule {}
