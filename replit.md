# Overview

This is a Universal Degree Audit System (WayClearAI) designed to help students track academic progress across AA, BA, MA, and PhD programs. The application provides comprehensive degree audit, graduation planning, course management, and progress tracking tools with a modern, Gen Z-inspired design aesthetic.

# Recent Changes

## Major Bug Fixes and System Stabilization (September 2025)
- **Resolved 162+ TypeScript Errors**: Comprehensive fixes across multiple files to eliminate critical runtime issues
- **Fixed Missing Storage Methods**: Implemented missing collaborative learning features (course reviews, study groups, instructor ratings)
- **Enhanced Authentication Security**: Extended Express Request interface with proper authContext and sessionID properties
- **Fixed Schema Mismatches**: Resolved missing required properties like tenantId, uploadedBy in object creation for data consistency
- **Improved Multi-tenant Security**: Removed hardcoded tenant fallbacks and enforced proper authentication middleware
- **Centralized Type Definitions**: Moved Express interface augmentation to global server/types/express.d.ts for maintainability
- **System Now Stable**: All critical bugs resolved, application running healthy with proper API responses

## Timeline Component Debugging (Previous)
- **Fixed Critical Runtime Errors**: Resolved Timeline component crashes by adding missing `getAuthContext` import and fixing authentication property usage
- **Corrected API Data Mapping**: Fixed data mapping issue where Timeline was accessing `studentProgress.totalCreditsEarned` instead of `studentProgress.progress.totalCreditsEarned`
- **Resolved TanStack Query Configuration**: Fixed missing `queryFn` and incorrect query key format that prevented actual API data fetching
- **Authentication Integration**: Switched from `authContext?.userId` to `authContext?.studentId` for proper student progress API calls
- **Timeline Now Functional**: Component successfully displays real student data (13 credits, 3.85 GPA, Spring 2026 graduation) instead of zeros or mock data

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design system inspired by Discord/Spotify aesthetics
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **Drag & Drop**: DND Kit for course planning interface
- **Theme**: Dark/light mode support with system preference detection

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful API with `/api` prefix routing
- **Middleware**: Custom logging, JSON parsing, and error handling
- **Development**: Hot reloading with Vite integration in development mode

## Data Storage Solutions
- **Database**: PostgreSQL via Neon serverless
- **ORM**: Drizzle ORM with type-safe schema definitions
- **Connection**: Connection pooling with @neondatabase/serverless
- **Migrations**: Drizzle Kit for schema migrations
- **Storage Interface**: Abstract storage layer with in-memory fallback for development

## Core Data Models
- **Students**: Personal info, degree program, academic status, GPA tracking
- **Courses**: Course catalog with prerequisites, departments, credit hours
- **Degree Requirements**: Templated requirements by degree level and major
- **Student Enrollments**: Course completions, grades, transfer credits
- **Student Progress**: Calculated progress tracking and requirement fulfillment

## Authentication and Authorization
- Session-based authentication (ready for implementation)
- Session storage using connect-pg-simple with PostgreSQL
- Role-based access patterns prepared in storage interface

## UI/UX Design System
- **Color Scheme**: Electric purple primary with cyan accents
- **Typography**: Poppins for body text, Outfit for headers, JetBrains Mono for data
- **Components**: Card-based gaming UI with floating elements and hover animations
- **Layout**: Sidebar navigation with mobile-responsive design
- **Interactions**: Drag-and-drop course planning, animated progress indicators

## Key Features Architecture
- **Dashboard**: Student overview with progress visualization
- **Degree Requirements**: Interactive requirement tracking with completion status
- **Course Catalog**: Searchable course database with filtering
- **Course Planning**: Drag-and-drop semester planning with credit hour validation
- **Transcript**: Grade history and academic record display
- **Audit Report**: Comprehensive graduation requirement analysis

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting
- **Drizzle ORM**: Type-safe database operations and migrations

## UI Component Libraries
- **Radix UI**: Accessible component primitives for complex UI elements
- **Shadcn/ui**: Pre-built component library for consistent design
- **DND Kit**: Drag and drop functionality for course planning
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Build tool and development server
- **TypeScript**: Type safety across frontend and backend
- **TanStack Query**: Server state management and caching
- **Tailwind CSS**: Utility-first CSS framework

## Runtime Dependencies
- **Express.js**: Web server framework
- **React**: Frontend framework with hooks and context
- **Wouter**: Lightweight routing for React
- **Class Variance Authority**: Component variant management
- **Date-fns**: Date manipulation utilities

## Development Environment
- **ESBuild**: Production build bundling
- **PostCSS**: CSS processing with Tailwind
- **Replit**: Development environment integration