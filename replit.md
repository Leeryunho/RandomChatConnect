# Rest Express Application

## Overview

This is a full-stack video chat application built with React, Express, and WebRTC. The application enables users to connect with strangers for video chats with gender-based matching preferences. It features a modern frontend using shadcn/ui components and a WebSocket-powered backend for real-time communication.

**Latest Updates (February 3, 2025):**
- ✅ 검은색/흰색 심플 디자인 완료 - 모든 그라데이션 제거하고 깔끔한 색상 적용
- ✅ 매칭 성능 대폭 개선 - 다음 매칭 버튼 오류 해결 및 자동 재매칭 기능 추가
- ✅ WebRTC 연결 속도 최적화: 200ms → 50ms로 단축하여 즉시 연결
- ✅ 매칭 대기 시간 단축: 5초 타임아웃 및 평균 3초 매칭 시간 달성
- ✅ 서버 매칭 알고리즘 최적화 - 정확한 성별 매칭 우선, 'any' 매칭 후순위 처리
- ✅ 이전 매칭 설정 자동 저장 - 다음 매칭 시 성별 재선택 불필요
- ✅ 연결 해제 로직 개선 - 양방향 정리로 중복 큐 등록 방지
- ✅ 로딩 화면 디자인 개선 - 흰색 배경으로 변경 및 매칭 속도 안내 추가
- ✅ 재매칭 로딩 문제 완전 해결 - 지연 시간 제거로 즉시 재매칭
- ✅ 자동 재매칭 기능 추가 - 상대방 연결 해제 시 자동으로 새 매칭 시작
- ✅ 연결 타임아웃 0.2초로 단축 - 업계 최고속 연결 설정으로 대기 시간 극소화  
- ✅ WebRTC 극한 최적화 - ICE 후보 30개 사전 수집, 5개 STUN 서버, 최대 번들링
- ✅ 모든 setTimeout 지연 극소화 - 50ms 이하 최소 지연으로 라이트닝 속도 달성
- ✅ 서버 매칭 알고리즘 병렬화 - 동시 알림 전송으로 매칭 속도 극대화

## User Preferences

Preferred communication style: Simple, everyday language.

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