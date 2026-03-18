import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { BoardsService } from './boards.service';
import { Board } from '../entities/board.entity';
import { User } from '../entities/user.entity';
import { TaskPriority } from '../entities/task.entity';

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

const mockBoard: Board = {
  id: 'board-uuid-1',
  title: 'Sprint Backlog',
  description: 'Current sprint tasks',
  priority: TaskPriority.MEDIUM,
  user: mockUser,
  tasks: [],
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

describe('BoardsService', () => {
  let service: BoardsService;
  let boardRepository: MockRepository;

  beforeEach(async () => {
    boardRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardsService,
        { provide: getRepositoryToken(Board), useValue: boardRepository },
      ],
    }).compile();

    service = module.get<BoardsService>(BoardsService);
  });

  describe('createBoard', () => {
    it('should create and return a new board', async () => {
      const dto = { title: 'Sprint Backlog', description: 'Current sprint tasks' };
      boardRepository.create!.mockReturnValue(mockBoard);
      boardRepository.save!.mockResolvedValue(mockBoard);

      const result = await service.createBoard(dto, mockUser);

      expect(boardRepository.create).toHaveBeenCalledWith({
        ...dto,
        user: mockUser,
      });
      expect(boardRepository.save).toHaveBeenCalledWith(mockBoard);
      expect(result).toEqual(mockBoard);
    });
  });

  describe('getBoardsByUser', () => {
    it('should return all boards for the user with tasks relation', async () => {
      boardRepository.find!.mockResolvedValue([mockBoard]);

      const result = await service.getBoardsByUser(mockUser);

      expect(boardRepository.find).toHaveBeenCalledWith({
        where: { user: { id: mockUser.id } },
        relations: ['tasks'],
      });
      expect(result).toEqual([mockBoard]);
    });
  });

  describe('getBoardById', () => {
    it('should return the board when found', async () => {
      boardRepository.findOne!.mockResolvedValue(mockBoard);

      const result = await service.getBoardById('board-uuid-1', mockUser);

      expect(boardRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'board-uuid-1', user: { id: mockUser.id } },
        relations: ['tasks'],
      });
      expect(result).toEqual(mockBoard);
    });

    it('should throw NotFoundException when board does not exist', async () => {
      boardRepository.findOne!.mockResolvedValue(null);

      await expect(
        service.getBoardById('nonexistent-id', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateBoard', () => {
    it('should update and return the board', async () => {
      const updatedBoard = { ...mockBoard, title: 'Updated Title' };
      boardRepository.findOne!.mockResolvedValue({ ...mockBoard });
      boardRepository.save!.mockResolvedValue(updatedBoard);

      const result = await service.updateBoard(
        'board-uuid-1',
        { title: 'Updated Title' },
        mockUser,
      );

      expect(boardRepository.save).toHaveBeenCalled();
      expect(result.title).toBe('Updated Title');
    });

    it('should throw NotFoundException when board to update does not exist', async () => {
      boardRepository.findOne!.mockResolvedValue(null);

      await expect(
        service.updateBoard('nonexistent-id', { title: 'New' }, mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteBoard', () => {
    it('should delete the board successfully', async () => {
      boardRepository.delete!.mockResolvedValue({ affected: 1 });

      await expect(
        service.deleteBoard('board-uuid-1', mockUser),
      ).resolves.toBeUndefined();
    });

    it('should throw NotFoundException when no rows affected', async () => {
      boardRepository.delete!.mockResolvedValue({ affected: 0 });

      await expect(
        service.deleteBoard('nonexistent-id', mockUser),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
