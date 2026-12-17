import { ThrottlerGuard }                     from '@nestjs/throttler';
import { ExecutionContext, Injectable }       from '@nestjs/common';

@Injectable()
export class HttpThrottlerGuard extends ThrottlerGuard {
  override canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return Promise.resolve(true);
    return super.canActivate(context);
  }

}
