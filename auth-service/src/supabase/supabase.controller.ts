import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { SupabaseTokenService } from './supabase.service';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { UsersService } from 'src/users/users.service';

@Controller('supabase/token')
export class SupabaseController {
  constructor(
    private tokenService: SupabaseTokenService,
    private usersService: UsersService,
  ) {}

  @Post()
  @AllowAnonymous()
  async getToken(
    @Body('client_id') clientId: string,
    @Body('user') userId: string,
  ) {
    if (!clientId) {
      throw new UnauthorizedException('Client ID is required');
    }
    if (!userId) {
      throw new UnauthorizedException('User is required');
    }

    const user = await this.usersService.getUser(userId);
    const { token, expiresAt } = this.tokenService.generateToken(
      user.id,
      clientId,
      user.email,
    );

    return { token, expires_at: expiresAt };
  }

  @Post('validate')
  @AllowAnonymous()
  validate(@Body('token') token: string, @Body('client_id') clientId: string) {
    return this.tokenService.validate(token, clientId);
  }
}
