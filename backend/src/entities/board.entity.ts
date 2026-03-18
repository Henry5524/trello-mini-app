import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from './user.entity';
import { Task } from './task.entity';
import { TaskPriority } from './enums';

@Entity('boards')
export class Board {
  @ApiProperty({ description: 'Unique board identifier (UUID)', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: 'Board title', example: 'Todo' })
  @Column()
  title: string;

  @ApiPropertyOptional({ description: 'Board description', example: 'Tasks to do' })
  @Column({ nullable: true })
  description: string;

  @ApiProperty({ description: 'Board priority level', enum: TaskPriority, example: TaskPriority.MEDIUM })
  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority: TaskPriority;

  @ManyToOne(() => User, (user) => user.boards, { onDelete: 'CASCADE' })
  user: User;

  @ApiProperty({ description: 'Tasks belonging to this board', type: () => [Task] })
  @OneToMany(() => Task, (task) => task.board)
  tasks: Task[];

  @ApiProperty({ description: 'Board creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Board last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
}
