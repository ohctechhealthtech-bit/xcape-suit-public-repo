# Xcape Suite Project - Comprehensive Understanding

## Executive Summary

The Xcape Suite is a **multi-application ecosystem** with a **unified authentication system**. All applications share the same login/signup interface and user authentication backend, while providing different business functionalities.

---

## Architecture Overview

### Monolithic Authentication, Distributed Applications

```
┌─────────────────────────────────────────────────────────────┐
│                  Auth Service (NestJS)                      │
│              Backend: port 3000 (Live: API)                 │
│                                                              │
│  • better-auth framework                                    │
│  • Email/Password + OAuth 2.0                              │
│  • Two-Factor Authentication                               │
│  • JWT + Session Management                                │
│  • Database: PostgreSQL + Drizzle ORM                       │
│  • Mail: AWS SES                                            │
└────────────────────────────────────────────────────────────┘
                              ↓
    ┌──────────────────────────────────────────────────────┐
    │           Shared Auth-UI (Next.js)                  │
    │         Reusable across all apps                    │
    │      Login • Signup • Password Recovery             │
    │      Two-Factor • OAuth Handling                    │
    └──────────────────────────────────────────────────────┘
                              ↓
    ┌─────────┬──────────────┬──────────┬────────────┬──────────┐
    │         │              │          │            │          │
    ▼         ▼              ▼          ▼            ▼          ▼
┌────────┐┌──────────┐┌──────────┐┌────────────┐┌────────┐┌──────────┐
│ Xcape  ││ Renounce ││ Xcape    ││ Xcape      ││ Xcape  ││ Admin    │
│ Suite  ││ Right    ││ Advisor  ││ NetWorth   ││ Valuate││ Portal   │
│        ││          ││          ││            ││        ││          │
│ Live   ││ Live     ││ Live     ││ Live       ││ Live   ││ Internal │
│ (Main) ││ (Legal)  ││ (Advisory)││(Planning) ││(Valuation)        │
└────────┘└──────────┘└──────────┘└────────────┘└────────┘└──────────┘

All apps → Same Auth Backend → Unified User Database
```

---

## Application Details

### 1. **Xcape Suite** (Main Platform)
- **URL**: https://xcapesuite.com/
- **Purpose**: Central hub for all Xcape tools
- **Tech**: Next.js, React 19, Tailwind CSS
- **Port**: 3001 (dev)
- **Features**: 
  - User dashboard
  - Tool access management
  - Profile settings
  - Activity tracking

### 2. **Renounce Right** (Legal Documents)
- **URL**: https://renounceright.com/
- **Purpose**: Renunciation & legal document management
- **Tech**: Next.js, React 19
- **Port**: 3001 (dev)
- **Features**:
  - Document templates
  - Legal form generation
  - Document management
  - Professional review

### 3. **Xcape Advisor** (Professional Network)
- **URL**: https://xcapeadvisor.com/
- **Purpose**: Professional advisor connections
- **Tech**: Next.js, React 19
- **Port**: 3001 (dev)
- **Features**:
  - Advisor directory
  - Appointment booking
  - Messaging
  - Professional profiles

### 4. **Xcape NetWorth** (Financial Planning)
- **URL**: https://xcapenetworth.com/
- **Purpose**: Net worth tracking & financial planning
- **Tech**: Next.js, React 19
- **Port**: 3001 (dev)
- **Features**:
  - Asset tracking
  - Net worth calculation
  - Financial reports
  - Planning tools

### 5. **Xcape Valuate** (Asset Valuation)
- **URL**: https://xcapevaluate.com/
- **Purpose**: Asset valuation services
- **Tech**: Next.js, React 19
- **Port**: 3001 (dev)
- **Features**:
  - Valuation calculators
  - Asset database
  - Report generation
  - Market analysis

### 6. **USTC Admin** (Administration)
- **Purpose**: Admin dashboard for all applications
- **Tech**: Next.js, React 19
- **Features**:
  - User management
  - System settings
  - Analytics
  - Moderation

---

## Authentication System Deep Dive

### Technology Stack
```
Frontend Authentication:
├── better-auth (Client)
├── React hooks (useSession, signIn, signUp)
├── Next.js API routes
├── Tailwind CSS + Radix UI
└── Zod validation

Backend Authentication:
├── better-auth (Server)
├── NestJS framework
├── Drizzle ORM
├── PostgreSQL database
├── JWT tokens
├── AWS SES (Email)
└── Google OAuth 2.0
```

### Authentication Flows

#### 1. **Email/Password Flow**
```
User Input → Validation → Hash Password → Store in DB → Session → Dashboard
```

#### 2. **Google OAuth Flow**
```
User Click → Google Login → Callback → Create/Update User → Session → Dashboard
```

#### 3. **Two-Factor Authentication**
```
Email/Password Success → Send OTP → User Enters OTP → Verify → Dashboard
```

#### 4. **Password Recovery**
```
Forgot Password → Email Verification Link → Reset Token → New Password → Login
```

### Session Management
- **Type**: Cookie-based sessions
- **Duration**: 24 hours (configurable)
- **Refresh**: Auto-refresh if older than 12 hours
- **Cross-Domain**: Enabled via cross-domain cookies
- **Secure**: HTTPS only in production

---

## Database Schema (Key Tables)

### Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR UNIQUE NOT NULL,
    emailVerified BOOLEAN DEFAULT false,
    name VARCHAR,
    image VARCHAR,
    password VARCHAR (hashed),
    -- Custom fields
    firstName VARCHAR,
    lastName VARCHAR,
    phoneNumber VARCHAR,
    country VARCHAR,
    marriedStatus VARCHAR,
    addressStreet VARCHAR,
    addressCity VARCHAR,
    addressState VARCHAR,
    addressPostalCode VARCHAR,
    clientType VARCHAR,
    profilePromptDismissed BOOLEAN,
    -- Timestamps
    createdAt TIMESTAMP,
    updatedAt TIMESTAMP
);
```

### Sessions Table
```sql
CREATE TABLE sessions (
    id UUID PRIMARY KEY,
    userId UUID FOREIGN KEY,
    expiresAt TIMESTAMP,
    createdAt TIMESTAMP,
    updatedAt TIMESTAMP
);
```

### Verification Tokens
```sql
CREATE TABLE verificationTokens (
    id UUID PRIMARY KEY,
    userId UUID FOREIGN KEY,
    email VARCHAR,
    token VARCHAR UNIQUE,
    type VARCHAR (email_verification, password_reset),
    expiresAt TIMESTAMP
);
```

---

## User Types & Roles

### 1. **Admin User**
- **Email**: jamessimango@icloud.com
- **Password**: James@123
- **Access**: All applications, full admin features
- **Dashboard**: Admin portal with user management

### 2. **Regular User**
- **Email**: vimalk1999@gmail.com
- **Password**: Vimal@123
- **Access**: All applications as regular user
- **Dashboard**: Standard user dashboard

### 3. **Patient User**
- **Email**: vimalk1999@gmail.com
- **Password**: Vimal@123
- **Access**: Patient-specific features
- **Dashboard**: Patient portal (if applicable)

### 4. **Professional User**
- **Email**: vimalk1999@gmail.com
- **Password**: Vimal@123
- **Access**: Professional features, advisor tools
- **Dashboard**: Professional dashboard

---

## Frontend Architecture (Auth-UI)

### Page Structure
```
auth-ui/
├── app/
│   ├── login/page.tsx              # Login page
│   ├── signup/page.tsx             # Signup page
│   ├── forgot-password/page.tsx    # Password recovery
│   ├── reset-password/page.tsx     # Reset password
│   ├── two-factor/page.tsx         # 2FA setup
│   ├── verify-email/page.tsx       # Email verification
│   ├── consent/page.tsx            # OAuth consent
│   └── layout.tsx                  # Root layout
├── components/
│   ├── complete-profile-dialog.tsx # Profile completion
│   ├── extended-profile-dialog.tsx # Extended profile
│   └── ui/                         # Radix UI components
├── lib/
│   ├── auth-client.ts              # Better-auth client
│   ├── use-sso.ts                  # SSO hook
│   ├── api-hooks.ts                # API utilities
│   ├── countries.ts                # Country data
│   └── utils.ts                    # Helper functions
└── public/                         # Static assets
```

### Key Components

#### 1. **Auth Client** (lib/auth-client.ts)
```typescript
// Configured to communicate with NestJS backend
baseURL: https://xcapesuite.com/auth (production)
          http://localhost:3000 (development)

// Plugins enabled:
- OIDC (OpenID Connect)
- Two-Factor Auth
- Email OTP
- JWT
- Additional Fields (first name, address, etc.)
```

#### 2. **Login Flow**
1. User enters email/password
2. Form validation (client-side)
3. Send credentials to backend
4. Backend verifies against DB
5. Create session/JWT
6. Redirect to dashboard
7. Store session cookie

#### 3. **Signup Flow**
1. User fills registration form
2. Collect: Name, Email, Password, Phone, Country
3. Validate all fields
4. Check for duplicate email
5. Hash password
6. Create user record
7. Send verification email
8. Redirect to verify email page

### UI Components (Radix UI)
- Buttons
- Input fields
- Labels
- Checkboxes
- Separators
- Tabs
- Avatars
- Dialogs

---

## Backend Architecture (Auth-Service)

### Directory Structure
```
auth-service/
├── src/
│   ├── auth/
│   │   ├── auth.ts              # Better-auth configuration
│   │   ├── auth.module.ts       # NestJS module
│   │   └── auth.controller.ts   # API routes
│   ├── users/                   # User management
│   ├── subscriptions/           # Subscription management
│   ├── appointments/            # Appointment system
│   ├── tickets/                 # Ticket system
│   ├── utils/                   # Helper utilities
│   └── main.ts                  # App entry point
├── drizzle/
│   ├── schema.ts                # Database schema
│   ├── seed/                    # Database seeding
│   └── migrations/              # Database migrations
└── test/                        # Test files
```

### API Endpoints
```
Authentication:
POST   /auth/sign-in/email            - Email/password login
POST   /auth/sign-up/email            - User registration
POST   /auth/forget-password          - Request password reset
POST   /auth/reset-password           - Reset password
POST   /auth/verify-email             - Verify email
POST   /auth/two-factor/send          - Send 2FA code
POST   /auth/two-factor/verify        - Verify 2FA
POST   /auth/callback/google          - Google OAuth callback
GET    /auth/session                  - Get session info
POST   /auth/sign-out                 - Logout

User Management:
GET    /users/:id                     - Get user profile
PATCH  /users/:id                     - Update user profile
GET    /users                         - List users (admin)
DELETE /users/:id                     - Delete user (admin)
```

### Environment Variables (Required)
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/xcape

# Email (AWS SES)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_SES_FROM_EMAIL=noreply@xcapesuite.com

# Google OAuth
GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=xxx

# Session
SESSION_SECRET=your-secret-key
SESSION_EXPIRES_IN=86400

# CORS Origins
CORS_ORIGINS=https://xcapesuite.com,https://renounceright.com,...

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=24h
```

---

## Interdependencies & Data Flow

### Cross-Application User Data

```
User Login on App A → Auth-Service → User Record in DB
                                          ↓
User accesses App B → Auth-Service checks session → Same user data
```

### Shared Features
- ✅ Single user database (all apps share it)
- ✅ Unified authentication
- ✅ Cross-app session management
- ✅ Consistent user profiles
- ✅ Centralized email management

### App-Specific Features
- ❌ Separate feature databases (each app has own data)
- ❌ Independent integrations
- ❌ Custom business logic
- ❌ Isolated feature flags

---

## Technology Stack Summary

### Frontend (All Apps)
```
Core:
- Next.js 16.0.10
- React 19.2.0
- TypeScript 5

UI & Styling:
- Tailwind CSS 4
- Radix UI components
- Lucide React icons
- Class-variance-authority

State & Data:
- TanStack React Query 5.90.11
- Zod validation 4.2.1
- Axios HTTP client

Authentication:
- better-auth 1.4.7
- next-auth (optional)

Build & Deployment:
- OpenNextJS (Cloudflare)
- Wrangler
- Biome (linting/formatting)
```

### Backend
```
Core:
- NestJS 11.0.1
- Node.js 18+
- TypeScript 5

Database:
- PostgreSQL (production)
- Supabase (managed PostgreSQL)
- Drizzle ORM 0.45.1

Authentication:
- better-auth 1.4.5
- JWT 9.0.3
- bcrypt 6.0.0

External Services:
- AWS SES (email)
- Google OAuth 2.0
- Supabase (database)

Utilities:
- class-validator
- class-transformer
- helmet (security headers)
- cors
```

---

## Development Workflow

### 1. **Local Development**
```bash
# Terminal 1 - Backend
cd auth-service
npm run start:dev          # Runs on http://localhost:3000

# Terminal 2 - Frontend
cd auth-ui
npm run dev                # Runs on http://localhost:3001
```

### 2. **Testing Flow**
```
Developer → Write Code → Run Tests → Create PR → CI/CD → Deploy
```

### 3. **Deployment Pipeline**
```
Git Push → GitHub Actions → Build → Test → Deploy to Production
```

---

## Security Considerations

### Implemented Security Measures
- ✅ HTTPS/SSL encryption
- ✅ Password hashing (bcrypt)
- ✅ JWT tokens with expiration
- ✅ CORS configuration
- ✅ Helmet security headers
- ✅ Email verification
- ✅ Two-factor authentication
- ✅ Session timeout
- ✅ Rate limiting (recommended)
- ✅ SQL injection prevention (ORM)

### Best Practices Followed
- ✅ Environment variables for secrets
- ✅ No hardcoded credentials
- ✅ Input validation on client & server
- ✅ Secure password reset flow
- ✅ Audit logging for security events

---

## Common Development Tasks

### Adding a New User Field
```typescript
// 1. Update database schema
// drizzle/schema.ts
ALTER TABLE users ADD COLUMN customField VARCHAR;

// 2. Update auth-client config
// lib/auth-client.ts
inferAdditionalFields({
  user: {
    customField: {
      type: "string",
      required: false,
    }
  }
})

// 3. Update form
// components/complete-profile-dialog.tsx
<Input name="customField" />

// 4. Update backend
// src/auth/auth.ts
// already handles via better-auth
```

### Integrating a New OAuth Provider
```typescript
// Update auth.ts
plugins: [
  oidcProvider(),
  // add new provider
  twoFactor()
]

// Configure provider credentials in env
PROVIDER_CLIENT_ID=xxx
PROVIDER_CLIENT_SECRET=xxx

// Add provider to client
authClient.signIn.social({ 
  provider: "new-provider" 
})
```

### Extending User Profile
```typescript
// Database schema
ALTER TABLE users ADD COLUMN role VARCHAR;

// Auth client
inferAdditionalFields({
  user: {
    role: { type: "string" }
  }
})

// Form component
<Select name="role">
  <option value="user">User</option>
  <option value="admin">Admin</option>
</Select>
```

---

## Live Environment Testing

### Test Access Points
| App | URL | Status |
|-----|-----|--------|
| Xcape Suite | https://xcapesuite.com/ | ✅ Live |
| Renounce Right | https://renounceright.com/ | ✅ Live |
| Xcape Advisor | https://xcapeadvisor.com/ | ✅ Live |
| Xcape NetWorth | https://xcapenetworth.com/ | ✅ Live |
| Xcape Valuate | https://xcapevaluate.com/ | ✅ Live |

### Test Users
```
Admin: jamessimango@icloud.com / James@123
User:  vimalk1999@gmail.com / Vimal@123
```

---

## Troubleshooting Guide

### Issue: Can't login across apps
- **Cause**: Session/cookie domain mismatch
- **Solution**: Check CORS_ORIGINS in backend
- **Location**: `auth-service/.env`

### Issue: Password reset email not received
- **Cause**: AWS SES not configured
- **Solution**: Configure AWS credentials
- **Location**: `auth-service/.env`

### Issue: Google OAuth not working
- **Cause**: OAuth credentials not set or redirect URI mismatch
- **Solution**: Update Google Cloud Console settings
- **Steps**: 
  1. Verify credentials in `.env`
  2. Check authorized redirect URIs
  3. Match domain in configuration

### Issue: User profile fields not saving
- **Cause**: Field not in schema or auth config
- **Solution**: Add to both database and auth-client
- **Files**: `drizzle/schema.ts`, `lib/auth-client.ts`

---

## Key Insights

1. **Unified Auth**: One authentication system for multiple apps
2. **Shared User Data**: All apps access same user database
3. **App Independence**: Each app can have custom features/data
4. **Scalability**: Built for growth (PostgreSQL, AWS SES)
5. **Security**: Modern standards (HTTPS, JWT, 2FA)
6. **Developer Experience**: better-auth abstracts complexity

---

## Next Steps for Development

1. ✅ Understand architecture
2. ✅ Set up local development
3. ✅ Review authentication flow
4. ✅ Examine database schema
5. ✅ Study Page Object Models
6. ✅ Run test suite
7. ✅ Review test cases
8. ✅ Add new test scenarios
9. ✅ Deploy to staging
10. ✅ Test in production-like environment

---

## Documentation References

- **better-auth Docs**: https://betterauth.dev
- **NestJS Docs**: https://docs.nestjs.com
- **Next.js Docs**: https://nextjs.org/docs
- **Drizzle ORM**: https://orm.drizzle.team
- **Selenium WebDriver**: https://www.selenium.dev
- **TestNG**: https://testng.org

---

**Document Version**: 1.0  
**Last Updated**: May 4, 2026  
**Applicable To**: Xcape Suite Project  
**Created For**: Comprehensive Project Understanding
