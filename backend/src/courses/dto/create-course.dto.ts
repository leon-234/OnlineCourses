import { IsArray, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateCourseDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsOptional()
  shortDescription?: string;

  @IsString()
  @IsOptional()
  thumbnail?: string;

  @IsString()
  instructorId: string;

  @IsString()
  categoryId: string;

  @IsEnum(['beginner', 'intermediate', 'advanced'])
  level: 'beginner' | 'intermediate' | 'advanced';

  @IsEnum(['draft', 'published', 'archived'])
  status: 'draft' | 'published' | 'archived';

  @IsNumber()
  price: number;

  @IsString()
  currency: string;

  @IsNumber()
  duration: number;

  @IsNumber()
  lessonsCount: number;

  @IsArray()
  @IsOptional()
  tags?: string[];
}
