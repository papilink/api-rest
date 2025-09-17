# REST Constructor - API Management Suite

## Overview

REST Constructor is a modern API management platform that allows users to design, build, and manage REST APIs through an intuitive visual interface. The application provides comprehensive tools for endpoint creation, resource schema management, live documentation generation, and API testing capabilities. Built with a full-stack TypeScript architecture, it offers both a powerful backend API and a responsive React frontend for seamless API development workflows.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing with programmatic navigation
- **State Management**: TanStack Query (React Query) for server state management, caching, and data synchronization
- **UI Components**: Shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations and schema management
- **Database Provider**: Neon Database (serverless PostgreSQL) for scalable cloud database hosting
- **Validation**: Zod schemas for runtime type validation and data integrity
- **Development**: TSX for TypeScript execution in development with hot reloading

### Data Storage Architecture
- **ORM**: Drizzle ORM providing type-safe database queries and migrations
- **Schema Design**: Four main entities - endpoints, resources, fields, and API request logs
- **Relationships**: Cascading foreign keys ensuring data consistency across related entities
- **Storage Abstraction**: Interface-based storage layer supporting both in-memory and database implementations
- **Migration System**: Drizzle Kit for database schema versioning and migration management

### Component Architecture
- **Design System**: Shadcn/ui components providing consistent styling and behavior
- **Layout**: Sidebar navigation with main content area for dashboard-style interface
- **Form Management**: React Hook Form with Zod resolvers for robust form validation
- **Real-time Updates**: Query invalidation and refetching for live data synchronization

### API Design Patterns
- **RESTful Structure**: Standard HTTP methods (GET, POST, PUT, DELETE) for CRUD operations
- **Error Handling**: Centralized error middleware with consistent error response format
- **Request Logging**: Comprehensive API request tracking with performance metrics
- **Validation Layer**: Input validation using Zod schemas at API boundaries

### Development Workflow
- **Type Safety**: End-to-end TypeScript with shared schemas between frontend and backend
- **Hot Reloading**: Vite development server with Express backend integration
- **Path Aliases**: Configured import aliases for clean module resolution
- **Build Process**: Separate build steps for client (Vite) and server (esbuild) bundling

## External Dependencies

### Core Frameworks
- **React**: Frontend framework with hooks and modern patterns
- **Express.js**: Backend web framework for API routes and middleware
- **Vite**: Build tool and development server for frontend assets

### Database & ORM
- **Neon Database**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: TypeScript ORM with schema definition and query building
- **Drizzle Kit**: Migration and schema management tools

### UI & Styling
- **Shadcn/ui**: Pre-built component library based on Radix UI
- **Radix UI**: Unstyled, accessible UI primitives
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **TypeScript**: Static type checking and enhanced developer experience
- **TSX**: TypeScript execution for development server
- **Wouter**: Lightweight routing library for React applications

### Validation & Forms
- **Zod**: Schema validation library for runtime type checking
- **React Hook Form**: Performant form library with minimal re-renders
- **Hookform Resolvers**: Integration between React Hook Form and Zod

### State Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Context**: Local state management for UI components

### Development Enhancement
- **Replit Plugins**: Development environment integration for live coding
- **PostCSS**: CSS processing with Tailwind CSS integration
- **Autoprefixer**: Automatic vendor prefix addition for cross-browser compatibility