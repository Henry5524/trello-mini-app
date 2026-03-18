import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from '../entities/task.entity';
import { Board } from '../entities/board.entity';
import { User } from '../entities/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { BoardsService } from '../boards/boards.service';

const STATUS_TO_BOARD_TITLE: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'Todo',
  [TaskStatus.IN_PROGRESS]: 'In Progress',
  [TaskStatus.COMPLETED]: 'Completed',
};

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
    private readonly boardsService: BoardsService,
  ) {}

  private async findBoardByTitleAndUser(
    title: string,
    user: User,
  ): Promise<Board> {
    const board = await this.boardRepository.findOne({
      where: { title, user: { id: user.id } },
    });

    if (!board) {
      throw new NotFoundException(`Board "${title}" not found`);
    }

    return board;
  }

  private async moveTaskToBoard(
    task: Task,
    status: TaskStatus,
    user: User,
  ): Promise<void> {
    const targetBoardTitle = STATUS_TO_BOARD_TITLE[status];
    if (!targetBoardTitle) {
      return;
    }

    const targetBoard = await this.findBoardByTitleAndUser(
      targetBoardTitle,
      user,
    );
    task.board = targetBoard;
  }

  async createTask(
    createTaskDto: CreateTaskDto,
    boardId: string,
    user: User,
  ): Promise<Task> {
    const todoBoard = await this.findBoardByTitleAndUser('Todo', user);

    const task = this.taskRepository.create({
      ...createTaskDto,
      status: TaskStatus.TODO,
      board: todoBoard,
    });

    return this.taskRepository.save(task);
  }

  async getTasksByBoard(boardId: string, user: User): Promise<Task[]> {
    await this.boardsService.getBoardById(boardId, user);

    return this.taskRepository.find({
      where: { board: { id: boardId, user: { id: user.id } } },
    });
  }

  async getTaskById(id: string, boardId: string, user: User): Promise<Task> {
    await this.boardsService.getBoardById(boardId, user);

    const task = await this.taskRepository.findOne({
      where: { id, board: { id: boardId, user: { id: user.id } } },
      relations: ['board'],
    });

    if (!task) {
      throw new NotFoundException(`Task with ID "${id}" not found`);
    }

    return task;
  }

  async updateTask(
    id: string,
    updateTaskDto: UpdateTaskDto,
    boardId: string,
    user: User,
  ): Promise<Task> {
    const task = await this.getTaskById(id, boardId, user);

    if (updateTaskDto.status && updateTaskDto.status !== task.status) {
      await this.moveTaskToBoard(task, updateTaskDto.status, user);
    }

    Object.assign(task, updateTaskDto);
    const updatedTask = await this.taskRepository.save(task);

    const refreshedTask = await this.taskRepository.findOne({
      where: { id: updatedTask.id },
      relations: ['board'],
    });

    if (!refreshedTask) {
      throw new NotFoundException(`Task with ID "${updatedTask.id}" not found after update`);
    }

    return refreshedTask;
  }

  async deleteTask(id: string, boardId: string, user: User): Promise<void> {
    const task = await this.getTaskById(id, boardId, user);
    await this.taskRepository.remove(task);
  }
}
