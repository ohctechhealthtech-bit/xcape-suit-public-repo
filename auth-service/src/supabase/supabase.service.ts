import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { sign, verify } from 'jsonwebtoken';
import { AppConfig } from 'src/utils/type';
import { ClientsService } from 'src/clients/clients.service';

@Injectable()
export class SupabaseTokenService {
  private readonly logger = new Logger(SupabaseTokenService.name);
  private readonly TTL = 3600; // 1 hour

  constructor(
    private readonly clientsService: ClientsService,
    private readonly configService: ConfigService,
  ) {}

  generateToken(
    userId: string,
    clientId: string,
    email?: string,
  ): { token: string; expiresAt: number } {
    const jwtSecret = this.clientsService.getSupabaseSecret(clientId);
    const now = Math.floor(Date.now() / 1000);
    const exp = now + this.TTL;

    const token = sign(
      {
        sub: userId,
        email,
        role: 'authenticated',
        aud: 'authenticated',
        client_id: clientId,
      },
      jwtSecret,
      { expiresIn: this.TTL },
    );

    return { token, expiresAt: exp };
  }

  validate(
    token: string,
    clientId: string,
  ): { valid: boolean; userId?: string } {
    const jwtSecret = this.clientsService.getSupabaseSecret(clientId);
    const secret = new TextEncoder().encode(jwtSecret);

    const payload = verify(token, secret.toString(), {
      audience: 'authenticated',
    });
    return { valid: true, userId: payload.sub as string | undefined };
  }

  getAppDBClient(clientId: string): SupabaseClient {
    try {
      const appConfig: AppConfig = {
        supabaseUrl: this.configService.getOrThrow(`SUPABASE_URL_${clientId}`),
        supabaseServiceKey: this.configService.getOrThrow(
          `SUPABASE_SERVICE_ROLE_${clientId}`,
        ),
      };

      return createClient(
        appConfig.supabaseUrl,
        appConfig.supabaseServiceKey,
      ) as SupabaseClient;
    } catch {
      this.logger.error(`Failed to create Supabase client for: ${clientId}`);
      throw new Error('Failed to create Supabase client');
    }
  }
}
