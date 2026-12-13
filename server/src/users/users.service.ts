import { Repository }       from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User }             from '@/users/user.entity';
import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private readonly usersRepo: Repository<User>) {}

  async findOrCreateByEmail(email: string): Promise<User> {
    const existing = await this.usersRepo.findOneBy({ email });
    if (existing) {
      return existing;
    }
    return this.usersRepo.save({ email });
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepo.findOneBy({ id });
  }

  async updateUsername(userId: string, username: string): Promise<User> {
    const taken = await this.usersRepo
      .createQueryBuilder('u')
      .where('LOWER(u.username) = LOWER(:username)', { username })
      .andWhere('u.id <> :userId', { userId })
      .getExists();
    if (taken) {
      throw new ConflictException({ code: 'USERNAME_TAKEN' });
    }

    const user = await this.findById(userId);
    if (!user) {
      throw new NotFoundException({ code: 'USER_NOT_FOUND' });
    }
    user.username = username;
    return this.usersRepo.save(user);
  }

}
