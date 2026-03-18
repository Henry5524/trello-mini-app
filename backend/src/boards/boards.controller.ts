import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiBearerAuth,
  ApiParam,
  ApiNoContentResponse,
} from '@nestjs/swagger';
import { BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { GetUser } from '../auth/get-user.decorator';
import { User } from '../entities/user.entity';
import { Board } from '../entities/board.entity';

@ApiTags('Boards')
@ApiBearerAuth('JWT')
@Controller('boards')
@UseGuards(AuthGuard('jwt'))
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new board',
    description: 'Creates a new board for the authenticated user.',
  })
  @ApiCreatedResponse({ description: 'Board successfully created', type: Board })
  @ApiBadRequestResponse({ description: 'Invalid input data (validation failed)' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  createBoard(
    @Body() createBoardDto: CreateBoardDto,
    @GetUser() user: User,
  ): Promise<Board> {
    return this.boardsService.createBoard(createBoardDto, user);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all boards',
    description: 'Returns all boards belonging to the authenticated user, including their tasks.',
  })
  @ApiOkResponse({ description: 'List of boards with tasks', type: [Board] })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  getBoards(@GetUser() user: User): Promise<Board[]> {
    return this.boardsService.getBoardsByUser(user);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a board by ID',
    description: 'Returns a specific board with its tasks. The board must belong to the authenticated user.',
  })
  @ApiParam({ name: 'id', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiOkResponse({ description: 'Board details with tasks', type: Board })
  @ApiNotFoundResponse({ description: 'Board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  getBoardById(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() user: User,
  ): Promise<Board> {
    return this.boardsService.getBoardById(id, user);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update a board',
    description: 'Updates an existing board. Only the fields provided in the request body will be updated.',
  })
  @ApiParam({ name: 'id', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiOkResponse({ description: 'Board successfully updated', type: Board })
  @ApiBadRequestResponse({ description: 'Invalid input data (validation failed)' })
  @ApiNotFoundResponse({ description: 'Board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  updateBoard(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBoardDto: UpdateBoardDto,
    @GetUser() user: User,
  ): Promise<Board> {
    return this.boardsService.updateBoard(id, updateBoardDto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a board',
    description: 'Permanently deletes a board and all its associated tasks.',
  })
  @ApiParam({ name: 'id', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiNoContentResponse({ description: 'Board successfully deleted' })
  @ApiNotFoundResponse({ description: 'Board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  deleteBoard(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() user: User,
  ): Promise<void> {
    return this.boardsService.deleteBoard(id, user);
  }
}
