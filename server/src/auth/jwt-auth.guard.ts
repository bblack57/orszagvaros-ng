import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { userId?: string }>();
    const token: unknown = req.cookies?.access_token;

    if (typeof token !== 'string')
      throw new UnauthorizedException({ code: 'AUTH_REQUIRED' });

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token);
      req.userId = payload.sub;
      return true;
    } catch {
      throw new UnauthorizedException({ code: 'AUTH_REQUIRED' });
    }
  }
  
}
