import { DataSource } from 'typeorm';
import { randomInt }  from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Room }       from '@/rooms/room.entity';
import { RoomMember } from '@/rooms/room-member.entity';

const CODE_LENGTH   = 6;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

@Injectable()
export class RoomsService {
  constructor(private readonly dataSource: DataSource) {}

  async create(hostId: string): Promise<Room> {
    return this.dataSource.transaction(async (manager) => {
      const code = await this.generateUniqueCode(manager.getRepository(Room));
      const room = await manager.save(Room, { code, hostId });
      await manager.save(RoomMember, { roomId: room.id, userId: hostId });
      return room;
    });
  }

  private async generateUniqueCode(repo: { existsBy: (where: { code: string }) => Promise<boolean> }): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const code = Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
      if (!(await repo.existsBy({ code }))) {
        return code;
      }
    }
    throw new Error('Could not generate unique room code');
  }

}
