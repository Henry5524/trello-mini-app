import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UnauthorizedException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../entities/user.entity';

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

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let userRepository: MockRepository;

  beforeEach(async () => {
    userRepository = {
      findOne: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: getRepositoryToken(User), useValue: userRepository },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  describe('validate', () => {
    it('should return user when payload contains valid userId', async () => {
      userRepository.findOne!.mockResolvedValue(mockUser);

      const result = await strategy.validate({ userId: 'user-uuid-1' });

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'user-uuid-1' },
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw UnauthorizedException when user not found', async () => {
      userRepository.findOne!.mockResolvedValue(null);

      await expect(
        strategy.validate({ userId: 'nonexistent-id' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });
});
