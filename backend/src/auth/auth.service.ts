import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Board } from '../entities/board.entity';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';

const BCRYPT_SALT_ROUNDS = 10;

const DEFAULT_BOARDS = [
  { title: 'Todo', description: 'Tasks to do' },
  { title: 'In Progress', description: 'Tasks in progress' },
  { title: 'Completed', description: 'Completed tasks' },
];

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
    private readonly jwtService: JwtService,
  ) {}

  private async createDefaultBoards(user: User): Promise<void> {
    const boards = DEFAULT_BOARDS.map((boardData) =>
      this.boardRepository.create({ ...boardData, user }),
    );
    await this.boardRepository.save(boards);
  }

  private buildAuthResponse(user: User, accessToken: string): AuthResponseDto {
    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
    };
  }

  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, BCRYPT_SALT_ROUNDS);
    const user = this.userRepository.create({
      ...registerDto,
      password: hashedPassword,
    });

    await this.userRepository.save(user);
    await this.createDefaultBoards(user);

    const payload: JwtPayload = { userId: user.id };
    const accessToken = this.jwtService.sign(payload);

    return this.buildAuthResponse(user, accessToken);
  }

  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload: JwtPayload = { userId: user.id };
    const accessToken = this.jwtService.sign(payload);

    return this.buildAuthResponse(user, accessToken);
  }
}
