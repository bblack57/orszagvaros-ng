import { Transform } from 'class-transformer';
import { Matches } from 'class-validator';

export class JoinRoomDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @Matches(/^[A-HJ-NP-Z2-9]{6}$/)
  code: string;

}
