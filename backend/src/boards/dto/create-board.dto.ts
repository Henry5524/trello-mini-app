import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum } from 'class-validator';
import { TaskPriority } from '../../entities/task.entity';

export class CreateBoardDto {
  @ApiProperty({
    description: 'Board title',
    example: 'Sprint Backlog',
  })
  @IsString()
  title: string;

  @ApiPropertyOptional({
    description: 'Board description',
    example: 'Tasks planned for the current sprint',
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Board priority level',
    enum: TaskPriority,
    example: TaskPriority.MEDIUM,
    default: TaskPriority.MEDIUM,
  })
  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority = TaskPriority.MEDIUM;
}
