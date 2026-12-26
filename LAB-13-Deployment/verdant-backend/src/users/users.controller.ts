import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CurrentUser, Roles } from '../common/auth.decorators.js';
import type { AuthenticatedUser } from '../common/auth.types.js';
import { ProfileDto } from '../common/request-validation.pipe.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PositiveIntPipe } from '../common/positive-int.pipe.js';

@Controller('users')
@ApiTags('Users')
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get('me') async me(@CurrentUser() user: AuthenticatedUser) {
    return this.users.toPublic(await this.users.findById(user.id));
  }
  @Patch('me') update(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: ProfileDto,
  ) {
    return this.users.updateName(user.id, body.name);
  }
  @Roles('admin') @Get() list() {
    return this.users.listPublic();
  }
  @Roles('admin') @Get(':id') async findOne(
    @Param('id', PositiveIntPipe) id: number,
  ) {
    return this.users.toPublic(await this.users.findById(id));
  }
}
