import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TasksService } from './tasks.service';
import { Task, TaskStatus, TaskPriority } from '../entities/task.entity';
import { Board } from '../entities/board.entity';
import { User } from '../entities/user.entity';
import { BoardsService } from '../boards/boards.service';

type MockRepository = Partial<Record<keyof Repository<any>, jest.Mock>>;

const mockUser: User = {
  id: 'user-uuid-1',
  email: 'john@example.com',
  password: 'hashed',
  firstName: 'John',
  lastName: 'Doe',
  boards: [],
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

const createMockBoard = (overrides: Partial<Board> = {}): Board => ({
  id: 'board-uuid-1',
  title: 'Todo',
  description: 'Tasks to do',
  priority: TaskPriority.MEDIUM,
  user: mockUser,
  tasks: [],
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  ...overrides,
});

const todoBoard = createMockBoard({ id: 'todo-board-id', title: 'Todo' });
const inProgressBoard = createMockBoard({ id: 'inprogress-board-id', title: 'In Progress' });
const completedBoard = createMockBoard({ id: 'completed-board-id', title: 'Completed' });

const mockTask: Task = {
  id: 'task-uuid-1',
  title: 'Test Task',
  description: 'Test description',
  dueDate: null as unknown as Date,
  priority: TaskPriority.MEDIUM,
  status: TaskStatus.TODO,
  board: todoBoard,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

describe('TasksService', () => {
  let service: TasksService;
  let taskRepository: MockRepository;
  let boardRepository: MockRepository;
  let boardsService: Record<'getBoardById', jest.Mock>;

  beforeEach(async () => {
    taskRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      remove: jest.fn(),
    };

    boardRepository = {
      findOne: jest.fn(),
    };

    boardsService = {
      getBoardById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getRepositoryToken(Task), useValue: taskRepository },
        { provide: getRepositoryToken(Board), useValue: boardRepository },
        { provide: BoardsService, useValue: boardsService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  describe('createTask', () => {
    it('should always create the task in the Todo board', async () => {
      boardRepository.findOne!.mockResolvedValue(todoBoard);
      taskRepository.create!.mockReturnValue(mockTask);
      taskRepository.save!.mockResolvedValue(mockTask);

      const result = await service.createTask(
        { title: 'New Task' },
        'any-board-id',
        mockUser,
      );

      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { title: 'Todo', user: { id: mockUser.id } },
      });
      expect(taskRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: TaskStatus.TODO,
          board: todoBoard,
        }),
      );
      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when Todo board does not exist', async () => {
      boardRepository.findOne!.mockResolvedValue(null);

      await expect(
        service.createTask({ title: 'New Task' }, 'board-id', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getTasksByBoard', () => {
    it('should validate board ownership and return tasks', async () => {
      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.find!.mockResolvedValue([mockTask]);

      const result = await service.getTasksByBoard('todo-board-id', mockUser);

      expect(boardsService.getBoardById).toHaveBeenCalledWith(
        'todo-board-id',
        mockUser,
      );
      expect(result).toEqual([mockTask]);
    });

    it('should propagate NotFoundException when board does not exist', async () => {
      boardsService.getBoardById.mockRejectedValue(
        new NotFoundException('Board not found'),
      );

      await expect(
        service.getTasksByBoard('nonexistent-id', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('getTaskById', () => {
    it('should return the task when found', async () => {
      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!.mockResolvedValue(mockTask);

      const result = await service.getTaskById(
        'task-uuid-1',
        'todo-board-id',
        mockUser,
      );

      expect(result).toEqual(mockTask);
    });

    it('should throw NotFoundException when task does not exist', async () => {
      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!.mockResolvedValue(null);

      await expect(
        service.getTaskById('nonexistent-id', 'todo-board-id', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateTask', () => {
    it('should update fields without moving board when status is unchanged', async () => {
      const taskCopy = { ...mockTask, board: { ...todoBoard } };
      const updatedTask = { ...taskCopy, title: 'Updated Title' };

      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!
        .mockResolvedValueOnce(taskCopy)
        .mockResolvedValueOnce(updatedTask);
      taskRepository.save!.mockResolvedValue(updatedTask);

      const result = await service.updateTask(
        'task-uuid-1',
        { title: 'Updated Title' },
        'todo-board-id',
        mockUser,
      );

      expect(result.title).toBe('Updated Title');
      expect(boardRepository.findOne).not.toHaveBeenCalled();
    });

    it('should move task to Completed board when status changes to completed', async () => {
      const taskCopy = { ...mockTask, board: { ...todoBoard } };
      const movedTask = {
        ...taskCopy,
        status: TaskStatus.COMPLETED,
        board: completedBoard,
      };

      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!
        .mockResolvedValueOnce(taskCopy)
        .mockResolvedValueOnce(movedTask);
      taskRepository.save!.mockResolvedValue(movedTask);
      boardRepository.findOne!.mockResolvedValue(completedBoard);

      const result = await service.updateTask(
        'task-uuid-1',
        { status: TaskStatus.COMPLETED },
        'todo-board-id',
        mockUser,
      );

      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { title: 'Completed', user: { id: mockUser.id } },
      });
      expect(result.status).toBe(TaskStatus.COMPLETED);
    });

    it('should move task to In Progress board when status changes to inprogress', async () => {
      const taskCopy = { ...mockTask, board: { ...todoBoard } };
      const movedTask = {
        ...taskCopy,
        status: TaskStatus.IN_PROGRESS,
        board: inProgressBoard,
      };

      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!
        .mockResolvedValueOnce(taskCopy)
        .mockResolvedValueOnce(movedTask);
      taskRepository.save!.mockResolvedValue(movedTask);
      boardRepository.findOne!.mockResolvedValue(inProgressBoard);

      await service.updateTask(
        'task-uuid-1',
        { status: TaskStatus.IN_PROGRESS },
        'todo-board-id',
        mockUser,
      );

      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { title: 'In Progress', user: { id: mockUser.id } },
      });
    });

    it('should throw NotFoundException when task not found after update', async () => {
      const taskCopy = { ...mockTask, board: { ...todoBoard } };

      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!
        .mockResolvedValueOnce(taskCopy)
        .mockResolvedValueOnce(null);
      taskRepository.save!.mockResolvedValue(taskCopy);

      await expect(
        service.updateTask(
          'task-uuid-1',
          { title: 'Updated' },
          'todo-board-id',
          mockUser,
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteTask', () => {
    it('should find and remove the task', async () => {
      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!.mockResolvedValue(mockTask);
      taskRepository.remove!.mockResolvedValue(mockTask);

      await service.deleteTask('task-uuid-1', 'todo-board-id', mockUser);

      expect(taskRepository.remove).toHaveBeenCalledWith(mockTask);
    });

    it('should throw NotFoundException when task to delete does not exist', async () => {
      boardsService.getBoardById.mockResolvedValue(todoBoard);
      taskRepository.findOne!.mockResolvedValue(null);

      await expect(
        service.deleteTask('nonexistent-id', 'todo-board-id', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
