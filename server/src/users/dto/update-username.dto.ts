import { Matches }    from 'class-validator';
import { Transform }  from 'class-transformer';

export class UpdateUsernameDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @Matches(/^[\p{L}\p{N}_.-]{3,32}$/u)
  username: string;

}
