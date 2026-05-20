/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import {
  admin,
  oidcProvider,
  openAPI,
  jwt,
  twoFactor,
  emailOTP,
} from 'better-auth/plugins';
import { ConfigService } from '@nestjs/config';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { v7 as uuidv7 } from 'uuid';
import {
  createEmailSender,
  otpEmailHtml,
  otpEmailText,
  resetPasswordHtml,
  resetPasswordText,
} from '../email';
import { User } from './schema';

const getAuthInstance = (config: ConfigService, db: NodePgDatabase) => {
  const isProduction = config.get('NODE_ENV') === 'production';
  const trustedOrigins =
    config
      .get<string>('ALLOWED_ORIGINS')
      ?.split(',')
      .map((o) => o.trim()) ?? [];

  const emailSender = createEmailSender(config);

  return betterAuth({
    appName: 'Xcape Tools',
    database: drizzleAdapter(db, { provider: 'pg' }),
    baseURL: config.getOrThrow('BETTER_AUTH_URL'),
    basePath: config.getOrThrow('BETTER_AUTH_BASE_PATH'),
    disabledPaths: ['/token'],
    trustedOrigins: trustedOrigins,
    user: {
      additionalFields: {
        firstName: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'firstName',
        },
        lastName: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'lastName',
        },
        phoneNumber: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'phoneNumber',
        },
        country: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'country',
        },
        marriedStatus: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'marriedStatus',
        },
        addressStreet: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'addressStreet',
        },
        addressCity: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'addressCity',
        },
        addressState: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'addressState',
        },
        addressPostalCode: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'addressPostalCode',
        },
        clientType: {
          type: 'string',
          required: false,
          input: true,
          fieldName: 'clientType',
        },
        profilePromptDismissed: {
          type: 'boolean',
          required: false,
          input: true,
          fieldName: 'profilePromptDismissed',
          defaultValue: false,
        },
      },
    },
    plugins: [
      ...(isProduction
        ? []
        : [
            openAPI({
              disableDefaultReference: false,
              nonce: 'script-src-elem',
            }),
          ]),
      admin(),
      jwt({
        disableSettingJwtHeader: true,
      }),
      oidcProvider({
        useJWTPlugin: false,
        accessTokenExpiresIn: 60 * 60 * 24, // 1 day
        loginPage: config.getOrThrow('AUTH_LOGIN_PAGE_URL'),
        consentPage: config.getOrThrow('AUTH_CONSENT_PAGE_URL'),
        metadata: {
          issuer: config.getOrThrow('BETTER_AUTH_URL'),
          claims_supported: [
            'sub',
            'email',
            'name',
            'picture',
            'email_verified',
            'role',
            'first_name',
            'last_name',
            'phone_number',
            'married_status',
            'address_street',
            'address_city',
            'address_state',
            'address_postal_code',
            'client_type',
            'profile_prompt_dismissed',
          ],
          scopes_supported: ['openid', 'profile', 'email', 'offline_access'],
        },
        trustedClients: config.getOrThrow('RENONCE_RIGHTS_APP_ID')
          ? [
              {
                clientId: config.getOrThrow('RENONCE_RIGHTS_APP_ID'),
                clientSecret: config.getOrThrow('RENONCE_RIGHTS_APP_SECRET'),
                name: 'Renounce Rights App',
                type: 'web',
                redirectUrls: [
                  config.getOrThrow('RENONCE_RIGHTS_APP_REDIRECT_URL'),
                ],
                disabled: false,
                skipConsent: true,
                metadata: {},
              },
              {
                clientId: config.getOrThrow('XCAPE_NETWORTH_APP_ID'),
                clientSecret: config.getOrThrow('XCAPE_NETWORTH_APP_SECRET'),
                name: 'Xcape Networth',
                type: 'web',
                redirectUrls: [
                  config.getOrThrow('XCAPE_NETWORTH_APP_REDIRECT_URL'),
                ],
                disabled: false,
                skipConsent: true,
                metadata: {},
              },
              {
                clientId: config.getOrThrow('XCAPE_VALUATE_APP_ID'),
                clientSecret: config.getOrThrow('XCAPE_VALUATE_APP_SECRET'),
                name: 'Xcape Valuate',
                type: 'web',
                redirectUrls: [
                  config.getOrThrow('XCAPE_VALUATE_APP_REDIRECT_URL'),
                ],
                disabled: false,
                skipConsent: true,
                metadata: {},
              },
              {
                clientId: config.getOrThrow('XCAPE_ADVISOR_APP_ID'),
                clientSecret: config.getOrThrow('XCAPE_ADVISOR_APP_SECRET'),
                name: 'Xcape Advisor',
                type: 'web',
                redirectUrls: [
                  config.getOrThrow('XCAPE_ADVISOR_APP_REDIRECT_URL'),
                ],
                disabled: false,
                skipConsent: true,
                metadata: {},
              },
            ]
          : [],
        allowDynamicClientRegistration: !isProduction, // Disable in production
        getAdditionalUserInfoClaim: (user, scopes) => {
          const claims: Record<string, any> = { sub: user.id };

          if (scopes.includes('email')) {
            claims.email = user.email;
            claims.email_verified = user.emailVerified;
          }

          if (scopes.includes('profile')) {
            claims.name = user.name;
            claims.picture = user.image;
            claims.role = (user as User).role || null;
            claims.first_name = (user as User).firstName || null;
            claims.last_name = (user as User).lastName || null;
            claims.phone_number = (user as User).phoneNumber || null;
            claims.married_status = (user as User).marriedStatus || null;
            claims.address_street = (user as User).addressStreet || null;
            claims.address_city = (user as User).addressCity || null;
            claims.address_state = (user as User).addressState || null;
            claims.address_postal_code =
              (user as User).addressPostalCode || null;
            claims.client_type = (user as User).clientType || null;
            claims.profile_prompt_dismissed =
              (user as User).profilePromptDismissed || false;
          }

          return claims;
        },
      }),
      twoFactor({
        otpOptions: {
          async sendOTP({ user, otp }) {
            await emailSender.send({
              to: user.email,
              subject: 'Your Verification Code - Xcape Tools',
              html: otpEmailHtml(otp),
              text: otpEmailText(otp),
            });
          },
        },
      }),
      emailOTP({
        async sendVerificationOTP({ email, otp }) {
          await emailSender.send({
            to: email,
            subject: 'Your Verification Code - Xcape Tools',
            html: otpEmailHtml(otp),
            text: otpEmailText(otp),
          });
        },
        otpLength: 6,
        expiresIn: 300,
        sendVerificationOnSignUp: false,
      }),
    ],
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: false,
      sendResetPassword: async ({ user, url }) => {
        const supportEmail = config.get<string>(
          'SUPPORT_EMAIL',
          'support@xcapesuite.com',
        );
        await emailSender.send({
          to: user.email,
          subject: 'Reset Your Password - Xcape Tools',
          html: resetPasswordHtml(url, 'Xcape Tools', supportEmail),
          text: resetPasswordText(url),
        });
      },
    },
    socialProviders: {
      google: {
        prompt: 'select_account',
        clientId: config.getOrThrow('GOOGLE_CLIENT_ID'),
        clientSecret: config.getOrThrow('GOOGLE_CLIENT_SECRET'),
      },
    },
    databaseHooks: {
      user: {
        create: {
          // eslint-disable-next-line @typescript-eslint/require-await
          before: async (user) => {
            // Block auto-creation of users via social login.
            // Email/password signup sends firstName + phoneNumber via our form.
            // Social login auto-creation only has name/email/image from the provider.
            // Professional approval goes through direct DB insert (bypasses these hooks).
            if (!user.firstName && !user.phoneNumber) {
              throw new Error(
                'Social signup is not available. Please sign up with email and password first.',
              );
            }
            return { data: user };
          },
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24, // 1 day
      updateAge: 60 * 60 * 12, // refresh session if older than 12 hours
      cookieCache: {
        enabled: true,
        maxAge: 60 * 60 * 24, // 1 day
      },
    },
    secret: config.getOrThrow('BETTER_AUTH_SECRET'),
    advanced: {
      database: {
        generateId: () => uuidv7(),
      },
      cookiePrefix: 'ecosys_auth',
      ...(isProduction && {
        crossSubDomainCookies: {
          enabled: true,
          domain: '.xcapesuite.com',
        },
      }),
      defaultCookieAttributes: {
        secure: isProduction ? true : false,
        sameSite: isProduction ? 'none' : 'lax', // Required for cross-domain
        httpOnly: true,
      },
    },
  });
};

export default getAuthInstance;
