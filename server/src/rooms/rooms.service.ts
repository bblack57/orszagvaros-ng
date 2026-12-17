import { DataSource, Repository } from 'typeorm';
import { randomInt }              from 'node:crypto';
import { ConfigService }          from '@nestjs/config';
import { InjectRepository }       from '@nestjs/typeorm';
import { Room, RoomStatus }       from '@/rooms/room.entity';
import { RoomMember }             from '@/rooms/room-member.entity';
import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';

const CODE_LENGTH   = 6;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

@Injectable()
export class RoomsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Room) private readonly roomsRepo: Repository<Room>,
    @InjectRepository(RoomMember) private readonly membersRepo: Repository<RoomMember>,
    private readonly config: ConfigService,
  ) {}

  async create(hostId: string, name?: string): Promise<Room> {
    const max   = this.config.get<number>('MAX_ROOMS_PER_USER', 5);
    const count = await this.roomsRepo.countBy({ hostId });
    if (count >= max)
      throw new ForbiddenException({ code: 'ROOM_LIMIT_REACHED' });
    return this.dataSource.transaction(async (manager) => {
      const code = await this.generateUniqueCode(manager.getRepository(Room));
      const room = await manager.save(Room, { code, hostId, name: name || null });
      await manager.save(RoomMember, { roomId: room.id, userId: hostId });
      return room;
    });
  }

  async join(code: string, userId: string): Promise<Room> {
    const room = await this.roomsRepo.findOneBy({ code });
    if (!room) 
      throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });

    const isMember = await this.membersRepo.existsBy({ roomId: room.id, userId });
    if (isMember) 
      return room;

    if (room.status !== RoomStatus.Lobby) 
      throw new ConflictException({ code: 'ROOM_NOT_JOINABLE' });

    await this.membersRepo.save({ roomId: room.id, userId });
    return room;
  }

  async getDetails(code: string) {
    const room = await this.roomsRepo.findOneBy({ code });
    if (!room)
      throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });

    const members = await this.membersRepo.find({
      where: { roomId: room.id },
      relations: { user: true },
      order: { joinedAt: 'ASC' },
    });

    return {
      id: room.id,
      code: room.code,
      name: room.name,
      status: room.status,
      language: room.language,
      hostId: room.hostId,
      members: members.map((m) => ({ id: m.user.id, username: m.user.username })),
    };
  }

  async getForMember(code: string, userId: string) {
    const details = await this.getDetails(code);

    if (!details.members.some((m) => m.id === userId))
      throw new ForbiddenException({ code: 'ROOM_FORBIDDEN' });

    return details;
  }

  async findForMember(userId: string) {
    const memberships = await this.membersRepo.find({
      where: { userId },
      relations: { room: true },
      order: { joinedAt: 'DESC' },
    });

    return memberships.map((m) => ({
      id: m.room.id,
      code: m.room.code,
      name: m.room.name,
      status: m.room.status,
      hostId: m.room.hostId,
    }));
  }

  async getById(id: string): Promise<Room> {
    const room = await this.roomsRepo.findOneBy({ id });
    if (!room)
      throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });
    return room;
  }

  async leave(code: string, userId: string): Promise<void> {
    const room = await this.roomsRepo.findOneBy({ code });
    if (!room) 
      throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });

    if (room.hostId === userId)
      throw new ConflictException({ code: 'HOST_CANNOT_LEAVE' });

    await this.membersRepo.delete({ roomId: room.id, userId });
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

  async remove(code: string, userId: string): Promise<void> {
    const room = await this.roomsRepo.findOneBy({ code });
    if (!room) 
      throw new NotFoundException({ code: 'ROOM_NOT_FOUND' });

    if (room.hostId !== userId)
      throw new ForbiddenException({ code: 'ROOM_HOST_ONLY' });

    await this.roomsRepo.delete({ id: room.id });
  }

  async setStatus(roomId: string, status: RoomStatus): Promise<void> {
    await this.roomsRepo.update(roomId, { status });
  }

}
