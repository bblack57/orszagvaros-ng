import { Repository }       from 'typeorm';
import { Injectable }       from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User }             from '@/users/user.entity';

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

}
