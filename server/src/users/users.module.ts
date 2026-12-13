import { TypeOrmModule }  from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { Module }         from '@nestjs/common';
import { User }           from '@/users/user.entity';
import { UsersService }   from '@/users/users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  exports: [UsersService],
  controllers: [UsersController],
})

export class UsersModule {}
