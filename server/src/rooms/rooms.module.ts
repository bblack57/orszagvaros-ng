import { TypeOrmModule }    from '@nestjs/typeorm';
import { Module }           from '@nestjs/common';
import { AuthModule }       from '@/auth/auth.module';
import { Room }             from '@/rooms/room.entity';
import { RoomsService }     from '@/rooms/rooms.service';
import { RoomsGateway }     from '@/rooms/rooms.gateway';
import { RoomsController }  from '@/rooms/rooms.controller';
import { RoomMember }       from '@/rooms/room-member.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Room, RoomMember]), AuthModule],
  providers: [RoomsService, RoomsGateway],
  controllers: [RoomsController],
})

export class RoomsModule {}
