import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DATABASE_CONNECTION } from 'src/database/database-connection';
import { eq, or, not } from 'drizzle-orm';
import { ConfigService } from '@nestjs/config';
import * as schema from '../auth/schema';
@Injectable()
export class ClientsService {
  constructor(
    @Inject(DATABASE_CONNECTION)
    private readonly db: NodePgDatabase<typeof schema>,
    private readonly configService: ConfigService,
  ) {}

  async getClient(id: string): Promise<{ name: string; icon: string | null }> {
    const client = await this.db
      .select()
      .from(schema.oauthApplication)
      .where(
        or(
          eq(schema.oauthApplication.clientId, `client_${id}`),
          eq(schema.oauthApplication.clientId, id),
        ),
      )
      .limit(1);

    if (client.length === 0) {
      throw new NotFoundException(`Client with id ${id} not found`);
    }

    return {
      name: client[0].name!,
      icon: client[0].icon,
    };
  }

  async listAvailableApps() {
    // Build a map of clientId -> redirectUrls from the trusted clients env config.
    // The OIDC provider validates redirect_uri against trustedClients (in-memory),
    // so we must return those same URLs rather than whatever is stored in the DB.
    const trustedRedirects = new Map<string, string[]>();
    const clientEnvKeys = [
      { idKey: 'RENONCE_RIGHTS_APP_ID', urlKey: 'RENONCE_RIGHTS_APP_REDIRECT_URL' },
      { idKey: 'XCAPE_NETWORTH_APP_ID', urlKey: 'XCAPE_NETWORTH_APP_REDIRECT_URL' },
      { idKey: 'XCAPE_VALUATE_APP_ID', urlKey: 'XCAPE_VALUATE_APP_REDIRECT_URL' },
      { idKey: 'XCAPE_ADVISOR_APP_ID', urlKey: 'XCAPE_ADVISOR_APP_REDIRECT_URL' },
    ];
    for (const { idKey, urlKey } of clientEnvKeys) {
      const clientId = this.configService.get<string>(idKey);
      const redirectUrl = this.configService.get<string>(urlKey);
      if (clientId && redirectUrl) {
        trustedRedirects.set(clientId, [redirectUrl]);
      }
    }

    const apps = await this.db
      .select({
        id: schema.oauthApplication.id,
        name: schema.oauthApplication.name,
        icon: schema.oauthApplication.icon,
        clientId: schema.oauthApplication.clientId,
        redirectUrls: schema.oauthApplication.redirectUrls,
      })
      .from(schema.oauthApplication)
      .where(not(schema.oauthApplication.disabled));

    return apps.map((app) => {
      // Prefer trusted client redirect URLs (what the OIDC provider actually validates against)
      const redirectUrls = (app.clientId && trustedRedirects.get(app.clientId))
        ?? (app.redirectUrls ? app.redirectUrls.split(',').map((u) => u.trim()) : []);
      return { ...app, redirectUrls };
    });
  }

  getSupabaseSecret(clientId: string): string {
    if (!clientId) {
      throw new BadRequestException('Client ID is required');
    }
    return this.configService.getOrThrow<string>(
      `SUPABASE_JWT_SECRET_${clientId}`,
    );
  }
}
