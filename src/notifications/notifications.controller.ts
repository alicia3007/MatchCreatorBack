import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards';
import { RequestUser } from '../common/request-user.interface';
import {
  ClearNotificationsResponse,
  NotificationResponse,
  NotificationsService,
} from './notifications.service';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get my notifications' })
  getMyNotifications(
    @Req() req: { user: RequestUser },
  ): Promise<NotificationResponse[]> {
    return this.notificationsService.getMyNotifications(
      req.user.userId,
      req.user.role,
    );
  }

  // Rutas estáticas ANTES de rutas con parámetros
  @Patch('mark-all-read')
  @ApiOperation({ summary: 'Mark all notifications as read' })
  markAllAsRead(
    @Req() req: { user: RequestUser },
  ): Promise<{ message: string; updatedCount: number }> {
    return this.notificationsService.markAllAsRead(
      req.user.userId,
      req.user.role,
    );
  }

  @Delete('clear')
  @ApiOperation({ summary: 'Clear all my notifications' })
  clearAllNotifications(
    @Req() req: { user: RequestUser },
  ): Promise<ClearNotificationsResponse> {
    return this.notificationsService.clearAllNotifications(
      req.user.userId,
      req.user.role,
    );
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  markAsRead(
    @Req() req: { user: RequestUser },
    @Param('id') notificationId: string,
  ): Promise<NotificationResponse> {
    return this.notificationsService.markAsRead(
      notificationId,
      req.user.userId,
      req.user.role,
    );
  }
}
