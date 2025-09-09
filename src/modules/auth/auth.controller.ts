import {
  Controller,
  Request,
  Post,
  UseGuards,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  Patch,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import {
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Role } from '@prisma/client';
import { RegisterAdminDto } from './dto/register-admin.dto';

// import * as bcrypt from 'bcrypt';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ProfileDto } from './dto/profile.dto';
import { FlexibleAuthGuard } from './guards/flexible-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // @Post('register-admin')
  // @Roles(Role.SUPERADMIN)
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // async registerAdmin(@Body() registerAdminDto: RegisterAdminDto) {
  //   return this.authService.registerAdmin(registerAdminDto);
  // }

  // @Post('register')
  // @Roles(Role.ADMIN)
  // @UseGuards(JwtAuthGuard, RolesGuard)
  // async register(@Body() registerDto: RegisterDto) {
  //   return this.authService.register(registerDto);
  // }

  // @Get('pw')
  // async generatePassword() {
  //   const hashedPassword = await bcrypt.hash("12345678", 10);
  //   console.log("pw :", hashedPassword)
  //   return hashedPassword;
  // }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User Login',
    description:
      'Authenticates a user and returns JWT access and refresh tokens.',
  })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 200,
    description: 'Login successful, tokens returned.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Invalid credentials.',
  })
  async login(@Request() req) {
    return this.authService.login(req.user);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh Access Token',
    description:
      'Provides a new access and refresh token pair using a valid refresh token.',
  })
  @ApiResponse({ status: 200, description: 'Tokens refreshed successfully.' })
  @ApiResponse({
    status: 403,
    description: 'Forbidden. Refresh token is invalid, expired, or revoked.',
  })
  async refreshToken(@Body() body: RefreshTokenDto) {
    return this.authService.refreshTokenFromRequest(body);
  }

  @Post('logout')
  @UseGuards(FlexibleAuthGuard) // Use the new flexible guard here
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'User Logout',
    description:
      'Revokes the access token and all refresh tokens for the authenticated user.',
  })
  @ApiResponse({ status: 200, description: 'User logged out successfully.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  async logout(@Request() req) {
    const token = req.headers.authorization?.split(' ')[1];
    return this.authService.logout(req.user.userId, token);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get Current User Profile',
    description:
      'Fetches the profile of the currently authenticated user using the JWT token.',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile data retrieved successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Token is missing or invalid.',
  })
  async me(@Request() req) {
    return this.authService.me(req.user);
  }

  @Patch('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Update User Profile',
    description:
      'Updates the profile of the currently authenticated user using the JWT token.',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile updated successfully.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized. Token is missing or invalid.',
  })
  async profile(@Request() req, @Body() body: ProfileDto) {
    return this.authService.profile(req.user, body);
  }
}
