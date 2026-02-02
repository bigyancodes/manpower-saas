# Manpower SaaS Platform - Implementation Plan

A comprehensive Multi-Tenant SaaS platform for Manpower/Recruitment agencies, featuring candidate management, document generation, processing workflows, and financial tracking.

## User Review Required

> [!IMPORTANT]
> **Technology Stack Decision**: This plan uses **NestJS + Next.js + PostgreSQL + Prisma**. Please confirm this stack is acceptable or specify alternatives.

> [!IMPORTANT]
> **Hosting Environment**: Will this be deployed on cloud hosting (Supabase/Vercel), VPS, or shared hosting? This affects architecture decisions.

> [!IMPORTANT]
> **MVP Scope Confirmation**: The MVP includes Phases 1-8 (Multi-tenant, CRM, Documents, Processing, Finance, Dashboards). Post-MVP features (Employee Management, Task Automation, Integrations) will be planned separately. Confirm this scope.

---

## Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Backend** | NestJS (Node.js) | Enterprise-grade, TypeScript, module system, guards/interceptors for multi-tenancy |
| **Frontend** | Next.js | Best-in-class React framework, great performance, file-based routing |
| **Database** | PostgreSQL | Multi-tenant support, JSONB for flexible data, robust |
| **ORM** | Prisma | Type-safe queries, migrations, excellent DX |
| **Authentication** | Supabase Auth (Passport Strategy) | Managed identities, handling login/signup/reset |
| **File Storage** | Local/S3-compatible | Document storage with signed URLs |
| **PDF Generation** | PDFKit + Handlebars | Template-based document generation |
| **Styling** | TailwindCSS | Rapid premium UI development |

---

## Database Architecture

### Multi-Tenancy Strategy: **Row-Level Isolation with `agencyId`**

Every data table includes an `agencyId` foreign key, ensuring complete data separation between agencies. All queries are automatically scoped via NestJS interceptors.

```mermaid
erDiagram
    Agency ||--o{ User : "has many"
    Agency ||--o{ Branch : "has many"
    Agency ||--o{ Candidate : "has many"
    Agency ||--o{ Employer : "has many"
    Agency ||--o{ DocumentTemplate : "has many"
    
    User }o--|| Branch : "belongs to"
    User }o--|| Role : "has"
    
    Candidate ||--o{ CandidateDocument : "has many"
    Candidate ||--o{ CandidateNote : "has many"
    Candidate ||--o{ ProcessingStep : "has many"
    Candidate }o--o{ JobOrder : "linked to"
    
    Employer ||--o{ JobOrder : "has many"
    Employer ||--o{ EmployerDocument : "has many"
    Employer ||--o{ Invoice : "has many"
    
    JobOrder ||--o{ CandidateJobOrder : "links"
    
    Candidate ||--o{ Payment : "has many"
```

---

## Proposed Changes

### Backend Core Structure

#### [NEW] `apps/api/` - NestJS Backend Application

```
apps/api/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── common/
│   │   ├── decorators/           # @CurrentUser, @Agency, @Roles
│   │   ├── guards/               # AuthGuard, RoleGuard, TenantGuard
│   │   ├── interceptors/         # TenantInterceptor (auto-scope queries)
│   │   ├── filters/              # Exception filters
│   │   └── dto/                  # Common DTOs
│   ├── config/
│   │   └── configuration.ts      # Env-based config
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   └── modules/
│       ├── auth/
│       ├── agencies/
│       ├── users/
│       ├── branches/
│       ├── candidates/
│       ├── employers/
│       ├── job-orders/
│       ├── documents/
│       ├── document-templates/
│       ├── processing/
│       ├── finance/
│       └── dashboard/
├── prisma/
│   └── schema.prisma
└── package.json
```

---

### Module 1: Multi-Tenant Core

#### [NEW] [schema.prisma](file:///home/neuro/projects/project/apps/api/prisma/schema.prisma)

Complete database schema with:
- **Agency**: Multi-tenant root entity with branding config
- **User**: Authentication with roles (OWNER, MANAGER, RECRUITER, DOCUMENT_OFFICER, ACCOUNTANT, VIEWER)
- **Branch**: Office locations per agency
- Row-level security via `agencyId` on all tables

#### [NEW] [agencies.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/agencies/agencies.module.ts)

- Agency registration/onboarding
- White-label branding (logo, colors, name)
- Subscription management (tenant limits)

#### [NEW] [auth.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/auth/auth.module.ts)

- Supabase JWT Strategy (Passport)
- User Profile Syncing
- Role-based Guards

---

### Module 2: Candidate CRM

#### [NEW] [candidates.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/candidates/candidates.module.ts)

**Candidate Entity Fields:**
- Personal: name, email, phone, address, photo
- Documents: passport, citizenship, CV (with dedicated storage)
- Professional: skills (JSON), experience, education
- Status: Lead → Registered → Interview → Selected → Processing → Visa → Ticket → Deployed
- Tracking: notes, call history, tags, source

**Features:**
- Full CRUD with advanced filtering
- Duplicate detection (passport number, phone)
- Status pipeline transitions with audit log
- Document upload with virus scanning
- Bulk operations (import CSV, export)

---

### Module 3: Job Orders & Employers

#### [NEW] [employers.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/employers/employers.module.ts)

**Employer CRM:**
- Company profiles (country, industry, contacts)
- Document storage (demand letters, contracts)
- Invoice generation and tracking

#### [NEW] [job-orders.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/job-orders/job-orders.module.ts)

**Job Orders:**
- Position, salary, benefits, quota, requirements
- Link candidates to orders (many-to-many)
- Status tracking (Open, Filled, Closed)
- Quota management

---

### Module 4: Document Generator (Killer Feature)

#### [NEW] [document-templates.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/document-templates/document-templates.module.ts)

**Template System:**
- Template types: Offer Letter, Contract, NOC, Certificate, etc.
- Handlebars-based templating with placeholders
- Agency letterhead/stamp/signature configuration
- Version history with change tracking

#### [NEW] [documents.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/documents/documents.module.ts)

**Document Generation:**
- Auto-fill from candidate + employer data
- Generate PDF with letterhead overlay
- Generate DOCX for editing
- Bulk generation (batch 50+ documents)
- Digital signature placement

```typescript
// Example Template Variables
{
  candidate: { name, passport, address, ... },
  employer: { company, country, ... },
  job: { position, salary, ... },
  agency: { name, logo, address, stamp, ... }
}
```

---

### Module 5: Processing Workflow

#### [NEW] [processing.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/processing/processing.module.ts)

**Workflow Steps:**
1. Passport collection
2. Medical examination
3. Police clearance (PCC)
4. Insurance
5. Orientation/Training
6. MOFA/Attestation
7. Visa stamping
8. Ticketing
9. Departure

**Features:**
- Configurable step templates per agency
- Document upload per step
- Due dates with reminder triggers
- Auto-status progression on completion
- Timeline view with audit trail

---

### Module 6: Finance

#### [NEW] [finance.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/finance/finance.module.ts)

**Candidate Fees:**
- Fee structure per job order
- Payment tracking (paid/pending/installments)
- Receipt generation and upload

**Employer Billing:**
- Invoice generation
- Per-candidate / per-quota billing
- Payment tracking

**Expenses:**
- Expense categories (medical, travel, ads)
- Receipt uploads
- Agent commissions

**Reports:**
- Profit per job order
- Monthly P&L summary

---

### Module 7: Dashboard

#### [NEW] [dashboard.module.ts](file:///home/neuro/projects/project/apps/api/src/modules/dashboard/dashboard.module.ts)

**Analytics:**
- Pipeline counts by status
- Revenue vs expenses
- Recruiter leaderboard
- Employer performance
- Candidate source tracking

**Exports:**
- Excel (XLSX) export
- PDF report generation

---

### Frontend Application

#### [NEW] `apps/web/` - Next.js Frontend

```
apps/web/
├── src/
│   ├── app/                      # App Router
│   │   ├── (auth)/               # Auth group
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── (dashboard)/          # Dashboard layout group
│   │   │   ├── layout.tsx        # Dashboard Shell
│   │   │   ├── page.tsx          # Overview
│   │   │   ├── candidates/
│   │   │   ├── employers/
│   │   │   └── ...
│   │   ├── layout.tsx            # Root layout
│   │   └── page.tsx              # Landing page (if needed)
│   ├── components/
│   │   ├── ui/                   # Shadcn-style components
│   │   └── ...
│   ├── lib/
│   │   ├── api.ts                # API client
│   │   └── utils.ts
│   └── styles/
│       └── globals.css
├── public/
├── next.config.ts
└── package.json
```

**UI Features:**
- Premium glassmorphic design system
- Dark mode support
- Responsive sidebar navigation
- Real-time notifications
- Drag-and-drop pipeline boards
- Bulk action toolbars

---

## Project Structure Summary

```
project/
├── apps/
│   ├── api/                      # NestJS Backend
│   │   ├── src/
│   │   ├── prisma/
│   │   └── package.json
│   └── web/                      # React Frontend
│       ├── src/
│       └── package.json
├── packages/
│   └── shared/                   # Shared types/utilities
│       ├── types/
│       └── utils/
├── docker-compose.yml            # Local development
├── package.json                  # Workspace root
└── README.md
```

---

## Implementation Phases

### Phase 1: Foundation (Week 1)
- [x] Project setup with monorepo structure
- [ ] Database schema design and migrations
- [ ] Authentication system
- [ ] Multi-tenant interceptors

### Phase 2: Core CRM (Week 2-3)
- [ ] Agency management
- [ ] User & role management
- [ ] Candidate CRUD + pipeline
- [ ] Employer & job order management

### Phase 3: Document System (Week 3-4)
- [ ] Template management
- [ ] Auto-fill engine
- [ ] PDF generation
- [ ] Bulk generation

### Phase 4: Workflows & Finance (Week 4-5)
- [ ] Processing checklist
- [ ] Payment tracking
- [ ] Invoice generation
- [ ] Dashboard analytics

### Phase 5: Polish & Deploy (Week 6)
- [ ] UI refinements
- [ ] Testing
- [ ] Documentation
- [ ] Deployment

---

## Verification Plan

### Automated Tests

Since this is a greenfield project, we will establish test infrastructure from the start:

**Backend Unit Tests (Jest):**
```bash
cd apps/api && npm run test
```
- Service layer tests for business logic
- Guard and interceptor tests for multi-tenancy
- Document generation tests

**Backend E2E Tests (Supertest):**
```bash
cd apps/api && npm run test:e2e
```
- Authentication flows
- CRUD operations with tenant isolation
- Document generation workflows

**Frontend Tests (Vitest):**
```bash
cd apps/web && npm run test
```
- Component unit tests
- Integration tests for API hooks

### Manual Verification

1. **Multi-Tenant Isolation Test:**
   - Create two agencies via API
   - Login as users from each agency
   - Verify data is completely isolated

2. **Candidate Pipeline Test:**
   - Create candidate, progress through statuses
   - Upload documents at each stage
   - Verify audit trail

3. **Document Generation Test:**
   - Create template with placeholders
   - Generate PDF for candidate
   - Verify auto-filled data is correct

4. **Bulk Operations Test:**
   - Select 10+ candidates
   - Generate documents in batch
   - Verify all PDFs generated correctly

### Browser Testing

We will use the browser tool to verify:
- Login/registration flows
- Dashboard renders correctly
- Document preview works
- File uploads succeed

---

## Security Considerations

| Feature | Implementation |
|---------|----------------|
| **Data Isolation** | TenantGuard validates agencyId on every request |
| **Password Security** | Handled securely by Supabase Auth |
| **JWT Tokens** | Supabase issued (verified by NestJS) |
| **File Security** | Signed URLs for document access |
| **Audit Logging** | All changes logged with user/timestamp |
| **Role-Based Access** | Guards enforce permissions per endpoint |
| **Input Validation** | class-validator DTOs on all inputs |

---

## Questions for User

1. **Database**: Should I use Supabase (hosted PostgreSQL) or set up a standalone PostgreSQL instance?

2. **File Storage**: Prefer local storage, S3, or Supabase Storage for documents?

3. **SMS/WhatsApp Integration**: Any specific provider preferences for communication features?

4. **Domain**: Any existing domain for white-label custom domains feature?

5. **Existing Data**: Do you have any existing candidate/employer data to migrate?

Please review this plan and let me know:
- ✅ Approve to proceed with implementation
- 🔄 Any modifications needed
- ❓ Questions about specific features
