import { IsBoolean, IsIn, ValidateIf }  from 'class-validator';
import { CATEGORIES, type Category }    from '@/categories/categories.service';

export class SetVerdictDto {
  @IsIn(CATEGORIES)
  category: Category;

  @ValidateIf((_, value) => value !== null)
  @IsBoolean()
  valid: boolean | null;
}
