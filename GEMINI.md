# GEMINI.md - DoPu Mall Backend

This document provides essential information and guidelines for interacting with the DoPu Mall Backend project.

## Project Overview

DoPu Mall is a **multi-vendor marketplace** backend built with **NestJS (v11)** and **Prisma (v7)**. It features a robust security layer (2FA, RBAC, PBAC), complex product management (variants, SKUs), and a snapshot-based order system.

- **Primary Technologies:** NestJS, TypeScript, PostgreSQL, Prisma, Zod, React Email.
- **Key Features:** 2FA, Multi-vendor shops, Hierarchical Categories, Snapshot SKU for orders, Media management, Direct Chat.

## Building and Running

- **Development:** `npm run start:dev`
- **Production Build:** `npm run build`
- **Execution:** `npm run start:prod`
- **Linting:** `npm run lint`
- **Testing:** `npm run test` or `npm run test:e2e`
- **Email Preview:** `npm run email` (using React Email)

## Project Architecture & Conventions

The project follows a standard NestJS module-based architecture with several custom layers:

### 1. Security & Guards

- **Global `AppGuard`:** Handles security dynamically based on metadata.
- **`EnableGuards` Decorator:** Used in controllers to activate specific guards.
  - Example: `@EnableGuards(['AccessToken'])`
- **Authentication:** Uses Access/Refresh Token (JWT) and optional 2FA (TOTP/Email OTP).

### 2. Data Validation & Types

- **Zod:** Used for all DTOs and environment variable validation.
- **Path Aliases:** Always use path aliases for imports:
  - `@common/*` -> `src/common/*`
  - `@module/*` -> `src/module/*`
  - `@shared/*` -> `src/shared/*`

### 3. Response & Error Handling

- **Success Responses:** Use `customResponse(data, pagination)` from `@common/utils/custom-response`.
- **Global Interceptor:** `ResponseInterceptor` ensures consistent response headers (sets status 200).
- **Global Filters:** `AllExceptionsFilter` and `ZodValidationFilter` handle errors uniformly.

### 4. Database (Prisma)

- **Schema Location:** `prisma/schema.prisma`
- **Snapshot Logic:** The `ProductSKUSnapshot` model is critical for preserving order integrity when products change.
- **Transactions:** Handled via `PrismaService` or `DatabaseService`.

## Core Directories

- `src/common/`: Shared constants, decorators, filters, guards, interceptors, schemas, types, and utils.
- `src/module/`: Core business modules (auth, user, role, permission, profile).
- `src/shared/`: Cross-cutting services (database, email, token, password).
- `prisma/`: Database schema, migrations, and seed scripts.

## Development Checklist

- [ ] Define Zod schemas in `*.schema.ts`.
- [ ] Create DTOs from schemas using `createZodDto` in `*.dto.ts`.
- [ ] Use `@EnableGuards` for protected endpoints.
- [ ] Wrap controller return values with `customResponse`.
- [ ] Update `prisma/schema.prisma` and run `npx prisma generate` for DB changes.
