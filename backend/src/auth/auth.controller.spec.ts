import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from '../entities/user.entity';
import { AuthResponseDto } from './dto/auth-response.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: Record<'register' | 'login', jest.Mock>;

  const mockAuthResponse: AuthResponseDto = {
    accessToken: 'mock-jwt-token',
    user: {
      id: 'user-uuid-1',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
    },
  };

  beforeEach(async () => {
    authService = {
      register: jest.fn().mockResolvedValue(mockAuthResponse),
      login: jest.fn().mockResolvedValue(mockAuthResponse),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  describe('register', () => {
    it('should delegate to AuthService and return auth response', async () => {
      const dto = {
        email: 'john@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
      };

      const result = await controller.register(dto);

      expect(authService.register).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockAuthResponse);
    });
  });

  describe('login', () => {
    it('should delegate to AuthService and return auth response', async () => {
      const dto = { email: 'john@example.com', password: 'password123' };

      const result = await controller.login(dto);

      expect(authService.login).toHaveBeenCalledWith(dto);
      expect(result).toEqual(mockAuthResponse);
    });
  });

  describe('getMe', () => {
    it('should return user profile without sensitive fields', () => {
      const user: User = {
        id: 'user-uuid-1',
        email: 'john@example.com',
        password: 'hashedSecret',
        firstName: 'John',
        lastName: 'Doe',
        boards: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = controller.getMe(user);

      expect(result).toEqual({
        id: 'user-uuid-1',
        email: 'john@example.com',
        firstName: 'John',
        lastName: 'Doe',
      });
      expect(result).not.toHaveProperty('password');
      expect(result).not.toHaveProperty('boards');
      expect(result).not.toHaveProperty('createdAt');
    });
  });
});
