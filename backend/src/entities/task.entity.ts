import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Board } from './board.entity';
import { TaskPriority, TaskStatus } from './enums';

export { TaskPriority, TaskStatus };

@Entity('tasks')
export class Task {
  @ApiProperty({ description: 'Unique task identifier (UUID)', example: 'c1d2e3f4-a5b6-7890-cdef-ab1234567890' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Task title', example: 'Implement user authentication' })
  @Column()
  title: string;

  @ApiPropertyOptional({ description: 'Detailed task description', example: 'Add JWT-based auth with login and register' })
  @Column({ nullable: true })
  description: string;

  @ApiPropertyOptional({ description: 'Task due date', example: '2026-04-15T00:00:00.000Z' })
  @Column({ type: 'timestamp', nullable: true })
  dueDate: Date;

  @ApiProperty({ description: 'Task priority level', enum: TaskPriority, example: TaskPriority.MEDIUM })
  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority: TaskPriority;

  @ApiProperty({ description: 'Current task status', enum: TaskStatus, example: TaskStatus.TODO })
  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TODO,
  })
  status: TaskStatus;

  @ManyToOne(() => Board, (board) => board.tasks, { onDelete: 'CASCADE' })
  board: Board;

  @ApiProperty({ description: 'Task creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Task last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
}
