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
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { GetUser } from '../auth/get-user.decorator';
import { User } from '../entities/user.entity';
import { Task } from '../entities/task.entity';

@ApiTags('Tasks')
@ApiBearerAuth('JWT')
@Controller('boards/:boardId/tasks')
@UseGuards(AuthGuard('jwt'))
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new task',
    description:
      'Creates a new task and assigns it to the "Todo" board regardless of the boardId in the URL. ' +
      'The task is always created with status "todo".',
  })
  @ApiParam({ name: 'boardId', description: 'Board UUID (context parameter)', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiCreatedResponse({ description: 'Task successfully created', type: Task })
  @ApiBadRequestResponse({ description: 'Invalid input data (validation failed)' })
  @ApiNotFoundResponse({ description: 'Board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  createTask(
    @Body() createTaskDto: CreateTaskDto,
    @Param('boardId', ParseUUIDPipe) boardId: string,
    @GetUser() user: User,
  ): Promise<Task> {
    return this.tasksService.createTask(createTaskDto, boardId, user);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all tasks for a board',
    description: 'Returns all tasks belonging to the specified board.',
  })
  @ApiParam({ name: 'boardId', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiOkResponse({ description: 'List of tasks in the board', type: [Task] })
  @ApiNotFoundResponse({ description: 'Board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  getTasks(
    @Param('boardId', ParseUUIDPipe) boardId: string,
    @GetUser() user: User,
  ): Promise<Task[]> {
    return this.tasksService.getTasksByBoard(boardId, user);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a task by ID',
    description: 'Returns a specific task with its board information.',
  })
  @ApiParam({ name: 'boardId', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiParam({ name: 'id', description: 'Task UUID', example: 'c1d2e3f4-a5b6-7890-cdef-ab1234567890' })
  @ApiOkResponse({ description: 'Task details', type: Task })
  @ApiNotFoundResponse({ description: 'Task or board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  getTaskById(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('boardId', ParseUUIDPipe) boardId: string,
    @GetUser() user: User,
  ): Promise<Task> {
    return this.tasksService.getTaskById(id, boardId, user);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update a task',
    description:
      'Updates an existing task. If the status is changed, the task is automatically moved to the corresponding board ' +
      '(Todo, In Progress, or Completed).',
  })
  @ApiParam({ name: 'boardId', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiParam({ name: 'id', description: 'Task UUID', example: 'c1d2e3f4-a5b6-7890-cdef-ab1234567890' })
  @ApiOkResponse({ description: 'Task successfully updated (includes board relation)', type: Task })
  @ApiBadRequestResponse({ description: 'Invalid input data (validation failed)' })
  @ApiNotFoundResponse({ description: 'Task or board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  updateTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('boardId', ParseUUIDPipe) boardId: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @GetUser() user: User,
  ): Promise<Task> {
    return this.tasksService.updateTask(id, updateTaskDto, boardId, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a task',
    description: 'Permanently deletes a task from the board.',
  })
  @ApiParam({ name: 'boardId', description: 'Board UUID', example: 'b1c2d3e4-f5a6-7890-bcde-fa1234567890' })
  @ApiParam({ name: 'id', description: 'Task UUID', example: 'c1d2e3f4-a5b6-7890-cdef-ab1234567890' })
  @ApiNoContentResponse({ description: 'Task successfully deleted' })
  @ApiNotFoundResponse({ description: 'Task or board not found' })
  @ApiUnauthorizedResponse({ description: 'Missing or invalid JWT token' })
  deleteTask(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('boardId', ParseUUIDPipe) boardId: string,
    @GetUser() user: User,
  ): Promise<void> {
    return this.tasksService.deleteTask(id, boardId, user);
  }
}
