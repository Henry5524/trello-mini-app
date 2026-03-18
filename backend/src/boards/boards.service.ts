import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Board } from '../entities/board.entity';
import { User } from '../entities/user.entity';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
  ) {}

  async createBoard(
    createBoardDto: CreateBoardDto,
    user: User,
  ): Promise<Board> {
    const board = this.boardRepository.create({
      ...createBoardDto,
      user,
    });

    return this.boardRepository.save(board);
  }

  async getBoardsByUser(user: User): Promise<Board[]> {
    return this.boardRepository.find({
      where: { user: { id: user.id } },
      relations: ['tasks'],
    });
  }

  async getBoardById(id: string, user: User): Promise<Board> {
    const board = await this.boardRepository.findOne({
      where: { id, user: { id: user.id } },
      relations: ['tasks'],
    });

    if (!board) {
      throw new NotFoundException(`Board with ID "${id}" not found`);
    }

    return board;
  }

  async updateBoard(
    id: string,
    updateBoardDto: UpdateBoardDto,
    user: User,
  ): Promise<Board> {
    const board = await this.getBoardById(id, user);
    Object.assign(board, updateBoardDto);
    return this.boardRepository.save(board);
  }

  async deleteBoard(id: string, user: User): Promise<void> {
    const result = await this.boardRepository.delete({
      id,
      user: { id: user.id },
    });

    if (result.affected === 0) {
      throw new NotFoundException(`Board with ID "${id}" not found`);
    }
  }
}
