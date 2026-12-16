import { parse }              from 'cookie';
import { JwtService }         from '@nestjs/jwt';
import type { Socket }        from 'socket.io';
import { Logger }             from '@nestjs/common';
import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway } from '@nestjs/websockets';

@WebSocketGateway()
export class RoomsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(RoomsGateway.name);

  constructor(private readonly jwtService: JwtService) {}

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

}
