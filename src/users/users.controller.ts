import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards';
import { UsersService } from './users.service';
import { UpdateUserSettingsDto } from '../dtos/user.dto';
import { RequestUser } from '../common/request-user.interface';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get authenticated user profile' })
  async getMe(@Req() req: { user: RequestUser }) {
    return this.usersService.getMe(req.user.userId);
  }

  @Patch('me/settings')
  @ApiOperation({ summary: 'Update user settings' })
  async updateSettings(
    @Req() req: { user: RequestUser },
    @Body() dto: UpdateUserSettingsDto,
  ) {
    return this.usersService.updateSettings(req.user.userId, dto);
  }
}
