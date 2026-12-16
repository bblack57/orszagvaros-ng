import { Injectable, signal } from '@angular/core';
import { io, Socket }         from 'socket.io-client';

@Injectable({ providedIn: 'root' })
export class Realtime {
  private socket: Socket | null = null;

  readonly connected = signal(false);

  connect() {
    if (this.socket) return;

    this.socket = io();
    this.socket.on('connect', () => this.connected.set(true));
    this.socket.on('disconnect', () => this.connected.set(false));
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
    this.connected.set(false);
  }

}
