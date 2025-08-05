# Rest Express Application

## Overview

This is a full-stack video chat application built with React, Express, and WebRTC. The application enables users to connect with strangers for video chats with gender-based matching preferences. It features a modern frontend using shadcn/ui components and a WebSocket-powered backend for real-time communication.

**Latest Updates (February 5, 2025):**
- ✅ **MAJOR: PostgreSQL 데이터베이스 완전 통합** - 메모리 기반에서 데이터베이스 기반 저장소로 완전 전환
- ✅ **대용량 확장성 구현** - 300명 → 수천명 동시 사용자 지원 가능한 아키텍처
- ✅ **Enhanced Async 매칭 시스템** - 데이터베이스 기반 실시간 사용자 매칭 최적화
- ✅ **Drizzle ORM 마이그레이션** - users, matching_queue, active_connections, chat_sessions, server_stats 테이블 구성
- ✅ **하이브리드 저장소 시스템** - 환경에 따라 Database/Memory 저장소 자동 선택
- ✅ **실시간 서버 통계** - 데이터베이스 기반 성능 모니터링 및 로드 추적
- ✅ **검은 화면 문제 완전 해결** - useEffect cleanup 함수 최적화로 로컬 스트림 안정화
- ✅ **재매칭 연결중 멈춤 완전 해결** - 피어 연결 완전 정리 후 재초기화 로직 구현
- ✅ **WebRTC 연결 속도 대폭 향상** - Offer/Answer 교환 시간 500ms → 200ms 단축
- ✅ **연결 타임아웃 최적화** - 3초 → 2초로 단축하여 빠른 연결 완료 처리
- ✅ **로컬 스트림 보호 시스템** - 컴포넌트 리렌더링 시에도 카메라 스트림 유지
- ✅ **한국어 인터페이스 완성** - 모든 UI 요소 한국어 현지화 및 모바일 최적화

## User Preferences

Preferred communication style: Simple, everyday language.
Infrastructure concerns: User is aware that scaling beyond 300 concurrent users requires paid upgrades.

## System Architecture

The application follows a monorepo structure with separate client and server directories:

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with shadcn/ui component library
- **State Management**: TanStack Query for server state management
- **Build Tool**: Vite for development and build processes
- **Real-time Communication**: WebSocket client and WebRTC for video/audio

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Real-time**: WebSocket server using 'ws' library
- **Database**: PostgreSQL with Drizzle ORM
- **Session Storage**: PostgreSQL-based session storage
- **Build**: ESBuild for production bundling

## Key Components

### Database Layer
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Schema**: Located in `shared/schema.ts` with users and chat sessions tables
- **Migrations**: Managed through Drizzle Kit with output to `./migrations`

### WebSocket Communication
- **Message Types**: Structured message schema for join queue, WebRTC signaling, chat events, and user reporting
- **Connection Management**: Singleton WebSocket manager preventing duplicate connections
- **Matching Logic**: Queue-based matching system with gender preferences
- **Stability**: Automatic reconnection with exponential backoff and connection state management

### WebRTC Implementation
- **Video/Audio Streams**: Custom hook for managing local and remote media streams
- **Peer Connection**: ICE server configuration for STUN/TURN connectivity
- **Screen Sharing**: Built-in screen capture capabilities
- **Controls**: Toggle audio, video, and screen sharing functionality

### UI Components
- **Safety Modal**: User agreement and safety guidelines
- **Gender Selection**: Interface for setting matching preferences
- **Video Chat**: Main video interface with local and remote streams displayed simultaneously
- **Video Controls**: Media control buttons and chat management
- **Chat Actions**: Next user button for skipping matches and report button for user safety

## Data Flow

1. **User Onboarding**: Safety modal → Gender selection → Queue joining
2. **Matching Process**: WebSocket connection → Queue management → Peer matching
3. **WebRTC Establishment**: Offer/Answer exchange → ICE candidate exchange → Media stream connection
4. **Chat Session**: Real-time video/audio communication with controls
5. **Session Management**: User can skip to next match or end chat

## External Dependencies

### Frontend
- **UI Framework**: Radix UI primitives with shadcn/ui styling
- **Media Handling**: Browser WebRTC APIs
- **Networking**: Native WebSocket and Fetch APIs
- **Utilities**: Lucide React icons, date-fns, clsx, nanoid

### Backend
- **Database**: Neon serverless PostgreSQL
- **WebSocket**: 'ws' library for WebSocket server
- **Session Storage**: connect-pg-simple for PostgreSQL session store
- **Development**: tsx for TypeScript execution

### Build & Development
- **Bundling**: Vite for frontend, ESBuild for backend
- **Development**: Hot reload with Vite dev server
- **TypeScript**: Strict typing across the entire stack
- **Linting**: Configured for monorepo structure

## Deployment Strategy

The application is configured for deployment with:

### Production Build
- **Frontend**: Vite builds to `dist/public` directory
- **Backend**: ESBuild bundles server to `dist/index.js`
- **Static Serving**: Express serves built frontend in production

### Environment Configuration
- **Database**: Requires `DATABASE_URL` environment variable
- **Session**: Uses PostgreSQL for session persistence
- **WebSocket**: Configured for both development and production protocols

### Development vs Production
- **Development**: Separate dev servers with hot reload
- **Production**: Single Express server serving both API and static files
- **Asset Handling**: Vite handles asset optimization and bundling

The architecture supports both development and production environments with appropriate error handling, logging, and WebSocket connection management for real-time features.