import { TypeOrmModule }    from '@nestjs/typeorm';
import { Module }           from '@nestjs/common';
import { Room }             from '@/rooms/room.entity';
import { RoomsService }     from '@/rooms/rooms.service';
import { RoomsController }  from '@/rooms/rooms.controller';
import { RoomMember }       from '@/rooms/room-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Room, RoomMember])],
  providers: [RoomsService],
  controllers: [RoomsController],
})

export class RoomsModule {}
