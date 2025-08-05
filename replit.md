# Overview

This is a full-stack study assistant application built with React and Express that provides AI-powered educational tools. The application offers three main features: personalized study topic recommendations, text summarization with different styles and lengths, and dynamic quiz generation. Users can input their subject matter and skill level to receive tailored study suggestions, summarize lengthy texts into digestible formats, and create quizzes from topics or content to test their knowledge.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/UI components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming support
- **State Management**: React Hook Form for form handling, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Component Structure**: Modular design with reusable UI components in `/client/src/components/ui/`

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful endpoints organized by feature (`/api/study-topics`, `/api/summaries`, `/api/quizzes`)
- **Data Validation**: Zod schemas for request validation and type safety
- **Storage**: Memory-based storage implementation with interface for future database integration
- **Development Setup**: Vite middleware integration for seamless development experience

## Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: PostgreSQL with Neon serverless driver
- **Schema Management**: Centralized schema definitions in `/shared/schema.ts`
- **Migration**: Drizzle Kit for database migrations
- **Current Implementation**: In-memory storage with interface design for easy database migration

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: CORS configuration and request logging middleware
- **Current State**: Basic session infrastructure in place, ready for authentication implementation

## External Dependencies
- **AI Service**: OpenAI GPT-4o integration for generating study topics, text summaries, and quiz questions
- **Database**: Neon PostgreSQL serverless database
- **Development Tools**: Replit-specific plugins for development environment integration
- **Form Validation**: Hookform resolvers with Zod for type-safe form validation
- **Date Handling**: date-fns for date manipulation and formatting