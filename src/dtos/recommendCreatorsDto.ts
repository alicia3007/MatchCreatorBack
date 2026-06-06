import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RecommendCreatorsDto {
  @IsString()
  companyId!: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  @Type(() => Number)
  limit?: number = 10;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  minFollowers?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  platforms?: string[];
}
