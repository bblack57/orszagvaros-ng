import { JwtService }   from '@nestjs/jwt';
import type { Request }   from 'express';
import { Reflector }      from '@nestjs/core';
import { IS_PUBLIC_KEY }  from '@/auth/public.decorator';
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http')
      return true;
    const req = context.switchToHttp().getRequest<Request & { userId?: string }>();
    const token: unknown = req.cookies?.access_token;

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (isPublic)
      return true;
    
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
