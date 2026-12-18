import { Transform }        from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class SendMessageDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 300)
  text: string;

}
