/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { oidcProvider, twoFactor } from 'better-auth/plugins';
import { admin, openAPI, jwt } from 'better-auth/plugins';
import { v7 } from 'uuid';

const trustedOrigins = [
  'http://localhost:3000',
  'https://renounceright.com',
  'http://localhost:3001',
  'http://localhost:3002',
];

export const auth = betterAuth({
  appName: 'Xcape Tools',
  database: drizzleAdapter({}, { provider: 'pg' }),
  baseURL: 'http://localhost:3000',
  basePath: '/auth',
  disabledPaths: ['/token'],
  trustedOrigins: trustedOrigins,
  plugins: [
    openAPI(),
    admin(),
    jwt({
      disableSettingJwtHeader: true,
    }),
    oidcProvider({
      useJWTPlugin: false,
      loginPage: '/login',
      consentPage: '/consent',
      accessTokenExpiresIn: 60 * 60 * 24, // 1 day
      metadata: {
        issuer: 'http://localhost:3001',
        claims_supported: ['sub', 'email', 'name', 'picture', 'email_verified'],
        scopes_supported: ['openid', 'profile', 'email', 'offline_access'],
      },
      trustedClients: [
        {
          clientId: 'RENONCE_RIGHTS_APP_ID',
          clientSecret: 'RENONCE_RIGHTS_APP_SECRET',
          name: 'Renounce Rights App',
          type: 'web',
          redirectUrls: ['RENONCE_RIGHTS_APP_REDIRECT_URL'],
          disabled: false,
          skipConsent: true,
          metadata: {},
        },
        {
          clientId: 'XCAPE_NETWORTH_APP_ID',
          clientSecret: 'XCAPE_NETWORTH_APP_SECRET',
          name: 'Xcape Networth',
          type: 'web',
          redirectUrls: ['XCAPE_NETWORTH_APP_REDIRECT_URL'],
          disabled: false,
          skipConsent: true,
          metadata: {},
        },
      ],
      allowDynamicClientRegistration: false, // Disable in production
      getAdditionalUserInfoClaim: (user, scopes) => {
        const claims: Record<string, any> = { sub: user.id };

        if (scopes.includes('email')) {
          claims.email = user.email;
          claims.email_verified = user.emailVerified;
        }

        if (scopes.includes('profile')) {
          claims.name = user.name;
          claims.picture = user.image;
        }

        return claims;
      },
    }),
    twoFactor(),
  ],
  session: {
    expiresIn: 60 * 60 * 24, // 1 day
    updateAge: 60 * 60 * 12, // refresh session if older than 12 hours
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24, // 1 day
    },
  },
  advanced: {
    database: {
      generateId: () => v7(),
    },
  },
});
