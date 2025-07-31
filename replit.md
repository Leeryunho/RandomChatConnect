# Rest Express Application

## Overview

This is a full-stack video chat application built with React, Express, and WebRTC. The application enables users to connect with strangers for video chats with gender-based matching preferences. It features a modern frontend using shadcn/ui components and a WebSocket-powered backend for real-time communication.

**Latest Updates (January 30, 2025):**
- ✅ WebSocket 연결 안정화 완료 - 싱글톤 패턴 적용으로 중복 연결 문제 해결
- ✅ 매칭된 화면에서 내 얼굴과 상대방 얼굴 동시 표시하는 비디오 채팅 UI 완성
- ✅ 넘기기 버튼(다음 사용자) 및 신고 버튼 기능 구현
- ✅ 신고 기능 서버 연동 및 로깅 시스템 추가
- ✅ React StrictMode 제거로 개발 환경에서의 중복 실행 방지
- ✅ 모든 UI 요소 초소형으로 압축하여 모든 휴대폰 화면에 완전히 맞도록 최적화 완료
- ✅ GLEEBU 브랜드 적용 및 OG 이미지 설정 완료 - 소셜 미디어 공유 최적화
- ✅ 스마트폰 최적화: 비디오 화면 크기 조정 및 버튼 가시성 개선 - 모든 UI 요소 완전 표시
- ✅ 채팅 기능 구현: 실시간 텍스트 메시지 주고받기 및 채팅 화면 전환 기능 완성
- ✅ 개발자 정보 추가: 안전 모달에 "개발자: 이륜호" 표시 완료
- ✅ WebRTC 연결 속도 최적화: 500ms → 200ms로 단축 및 10초 타임아웃 추가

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