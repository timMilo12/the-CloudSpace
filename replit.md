# the-CloudSpace

## Overview

the-CloudSpace is a secure file and text sharing platform that enables users to create password-protected workspaces for organizing and sharing files and text snippets. The application features a modern glassmorphism UI design with a dark theme, built using React and Express with TypeScript.

Users can create workspaces with custom passwords, upload files, organize content in folders, and create text records with AI-generated names. The platform stores recently accessed workspaces in browser localStorage for quick access, with customizable retention periods.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool and development server.

**Routing**: Implemented using Wouter for lightweight client-side routing. Two main routes exist:
- `/` - Workspace access page for creating or accessing workspaces
- `/workspace/:workspaceName` - Main workspace view for file/folder management

**State Management**: TanStack Query (React Query) for server state management, form state handled by React Hook Form with Zod validation.

**UI Component Library**: Shadcn/ui components built on Radix UI primitives, configured with the "new-york" style preset. All components use TypeScript and are located in `client/src/components/ui/`.

**Design System**: Custom glassmorphism theme with:
- Backdrop blur effects for glass elements
- Dark base with colorful gradient backgrounds (purple-blue, pink-orange combinations)
- Tailwind CSS for styling with custom configuration for glass effects
- Custom color tokens defined in CSS variables for consistent theming
- Typography using Inter and Poppins fonts from Google Fonts

**Path Aliases**: 
- `@/` maps to `client/src/`
- `@shared/` maps to `shared/`
- `@assets/` maps to `attached_assets/`

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js.

**API Structure**: RESTful API endpoints under `/api` prefix:
- `/api/workspaces` - Workspace creation and management
- `/api/workspaces/access` - Workspace authentication
- `/api/folders` - Folder CRUD operations
- `/api/files` - File upload and management
- `/api/text-records` - Text snippet management

**File Upload**: Multer middleware for handling multipart/form-data with 10MB file size limit and in-memory storage.

**Authentication**: Password-based workspace access using bcrypt for password hashing (10 salt rounds). No traditional user authentication system - security is per-workspace.

**Development Server**: Custom Vite integration for HMR (Hot Module Replacement) during development, with middleware mode enabled.

### Data Storage Solutions

**Database**: PostgreSQL accessed via Neon serverless driver with WebSocket support.

**ORM**: Drizzle ORM for type-safe database operations with schema defined in `shared/schema.ts`.

**Schema Design**:
- `workspaces` - Password-protected shared spaces (UUID primary keys)
- `folders` - Hierarchical folder structure with parent-child relationships
- `files` - File metadata with Supabase storage URLs
- `textRecords` - Text snippets with AI-generated names

All tables use UUID primary keys and cascade deletion for referential integrity.

**File Storage**: Supabase for cloud file storage. Files are uploaded via the backend which then stores the public URL in the database.

**Client Storage**: Browser localStorage for recently accessed workspaces with customizable retention periods (1-365 days).

### External Dependencies

**Database Services**:
- Neon PostgreSQL - Serverless PostgreSQL database with WebSocket support
- Supabase - Cloud storage for uploaded files

**AI Services**:
- OpenAI API (GPT-5 model) - Generates descriptive names for text records based on content
- Graceful fallback to first line extraction when API key is not configured

**UI Framework Dependencies**:
- Radix UI - Headless component primitives for accessible UI components
- Tailwind CSS - Utility-first CSS framework
- Lucide React - Icon library

**Form & Validation**:
- React Hook Form - Form state management
- Zod - Schema validation with TypeScript integration
- @hookform/resolvers - Zod resolver for React Hook Form

**Build Tools**:
- Vite - Frontend build tool and dev server
- esbuild - Backend bundler for production builds
- TypeScript - Type safety across the stack

**Development Tools** (Replit-specific):
- @replit/vite-plugin-runtime-error-modal - Runtime error overlay
- @replit/vite-plugin-cartographer - Development tooling
- @replit/vite-plugin-dev-banner - Development environment banner