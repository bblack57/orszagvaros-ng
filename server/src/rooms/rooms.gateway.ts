import { parse }                from 'cookie';
import { JwtService }           from '@nestjs/jwt';
import { Logger }               from '@nestjs/common';
import type { Server, Socket }  from 'socket.io';           // a meglévő Socket mellé a Server
import { RoomsService }         from '@/rooms/rooms.service';
import { ConnectedSocket, MessageBody, OnGatewayConnection, OnGatewayDisconnect,
         SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';

@WebSocketGateway()
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  private readonly server: Server;
  private readonly logger = new Logger(RoomsGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly roomsService: RoomsService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const cookies = parse(client.handshake.headers.cookie ?? '');
      const token   = cookies.access_token;
      if (!token) throw new Error('No token');

      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      client.data.userId = payload.sub;
      this.logger.log(`Connected: ${payload.sub}`);
    } catch {
      this.logger.warn('Connection rejected');
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Disconnected: ${client.data.userId ?? '-'}`);
  }

  @SubscribeMessage('room:enter')
  async enter(@ConnectedSocket() client: Socket, @MessageBody() code: unknown) {
    if (typeof code !== 'string') return;

    try {
      const room = await this.roomsService.getForMember(code.toUpperCase(), client.data.userId);
      await client.join(room.code);
      this.server.to(room.code).emit('room:updated', room);
    } catch {
      // nincs ilyen szoba, vagy nem tag: nem léptetjük be
    }
  }

  @SubscribeMessage('room:leave')
  async leave(@ConnectedSocket() client: Socket, @MessageBody() code: unknown) {
    if (typeof code !== 'string') return;
    await client.leave(code.toUpperCase());
  }

  async notifyUpdated(code: string) {
    const room = await this.roomsService.getDetails(code);
    this.server.to(room.code).emit('room:updated', room);
  }

  notifyDeleted(code: string) {
    this.server.to(code).emit('room:deleted');
  }

}
