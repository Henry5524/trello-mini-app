import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { User } from '../entities/user.entity';
import { Board } from '../entities/board.entity';

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

type MockRepository = Partial<Record<keyof Repository<any>, jest.Mock>>;

const mockUser: User = {
  id: 'user-uuid-1',
  email: 'john@example.com',
  password: 'hashedPassword',
  firstName: 'John',
  lastName: 'Doe',
  boards: [],
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
};

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: MockRepository;
  let boardRepository: MockRepository;
  let jwtService: Pick<JwtService, 'sign'>;

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    boardRepository = {
      create: jest.fn(),
      save: jest.fn(),
    };

    jwtService = {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: userRepository },
        { provide: getRepositoryToken(Board), useValue: boardRepository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerDto = {
      email: 'john@example.com',
      password: 'password123',
      firstName: 'John',
      lastName: 'Doe',
    };

    beforeEach(() => {
      userRepository.findOne!.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      userRepository.create!.mockReturnValue(mockUser);
      userRepository.save!.mockResolvedValue(mockUser);
      boardRepository.create!.mockImplementation((data: any) => data);
      boardRepository.save!.mockResolvedValue([]);
    });

    it('should register a new user and return auth response', async () => {
      const result = await service.register(registerDto);

      expect(result).toEqual({
        accessToken: 'mock-jwt-token',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
        },
      });
    });

    it('should hash the password before saving', async () => {
      await service.register(registerDto);

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(userRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ password: 'hashedPassword' }),
      );
    });

    it('should create 3 default boards for the new user', async () => {
      await service.register(registerDto);

      expect(boardRepository.create).toHaveBeenCalledTimes(3);
      expect(boardRepository.save).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({ title: 'Todo' }),
          expect.objectContaining({ title: 'In Progress' }),
          expect.objectContaining({ title: 'Completed' }),
        ]),
      );
    });

    it('should sign JWT with the user id', async () => {
      await service.register(registerDto);

      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: mockUser.id,
      });
    });

    it('should throw ConflictException when email already exists', async () => {
      userRepository.findOne!.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      expect(userRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    const loginDto = { email: 'john@example.com', password: 'password123' };

    it('should return auth response for valid credentials', async () => {
      userRepository.findOne!.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(loginDto);

      expect(result).toEqual({
        accessToken: 'mock-jwt-token',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          firstName: mockUser.firstName,
          lastName: mockUser.lastName,
        },
      });
    });

    it('should throw UnauthorizedException when user not found', async () => {
      userRepository.findOne!.mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      userRepository.findOne!.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
