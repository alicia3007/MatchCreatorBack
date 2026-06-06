// auth.controller.ts
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  AuthResponseDto,
  LoginDto,
  RegisterCreatorDto,
  RegisterCompanyDto,
} from '../dtos/auth.dto';
import { JwtAuthGuard } from './guards';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register/creator')
  @ApiOperation({ summary: 'Register a new creator' })
  @ApiResponse({ status: 201, type: AuthResponseDto })
  registerCreator(@Body() dto: RegisterCreatorDto): Promise<AuthResponseDto> {
    return this.authService.registerCreator(dto);
  }

  @Post('register/company')
  @ApiOperation({ summary: 'Register a new company' })
  @ApiResponse({ status: 201, type: AuthResponseDto })
  registerCompany(@Body() dto: RegisterCompanyDto): Promise<AuthResponseDto> {
    return this.authService.registerCompany(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto);
  }

  @Post('logout')
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({ status: 200, description: 'Logout successful' })
  logout(): { message: string } {
    return { message: 'Logged out successfully' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current authenticated user' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  getMe(@Req() req: { user: { id: string } }): Promise<AuthResponseDto> {
    return this.authService.getMe(req.user.id);
  }
}
