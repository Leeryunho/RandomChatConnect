import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { eq, and, sql, desc, asc, not } from 'drizzle-orm';
import type { IStorage } from './storage';
import { 
  users, 
  chatSessions, 
  matchingQueue, 
  activeConnections,
  serverStats,
  chatMessages,
  userReports,
  userProfiles,
  friendships,
  contentFilterLogs
} from '@shared/schema';

// Import types carefully
import type { 
  User, 
  InsertUser, 
  ChatSession, 
  InsertChatSession,
  MatchingQueueEntry,
  InsertMatchingQueueEntry,
  DatabaseActiveConnection,
  InsertActiveConnection,
  ChatMessage,
  InsertChatMessage,
  UserReport,
  InsertUserReport,
  UserProfile,
  InsertUserProfile,
  Friendship,
  InsertFriendship,
  ContentFilterLog,
  InsertContentFilterLog,
  QueueUser,
  ActiveConnection
} from '@shared/schema';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const connection = neon(process.env.DATABASE_URL);
const db = drizzle(connection);

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, parseInt(id)));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await db.insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [updatedUser] = await db.update(users)
      .set(updates)
      .where(eq(users.id, parseInt(id)))
      .returning();
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, parseInt(id)));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // Chat session operations
  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const [newSession] = await db.insert(chatSessions).values(session).returning();
    return newSession;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, parseInt(id)));
    return session;
  }

  async getAllChatSessions(): Promise<ChatSession[]> {
    return await db.select().from(chatSessions);
  }

  async endChatSession(sessionId: number): Promise<void> {
    await db.update(chatSessions)
      .set({ 
        status: 'ended', 
        endedAt: new Date() 
      })
      .where(eq(chatSessions.id, sessionId));
  }

  // Queue management
  addToQueue(user: QueueUser): void {
    this.addToQueueAsync(user).catch(console.error);
  }

  private async addToQueueAsync(user: QueueUser): Promise<void> {
    const queueEntry: InsertMatchingQueueEntry = {
      userId: user.userId,
      socketId: user.socketId,
      myGender: user.myGender,
      targetGender: user.targetGender,
      // joinedAt은 데이터베이스에서 자동으로 설정됨 (defaultNow)
    };
    
    await db.insert(matchingQueue).values(queueEntry);
    console.log(`사용자를 큐에 추가 (DB): ${user.userId}`);
  }

  removeFromQueue(userId: string): void {
    this.removeFromQueueAsync(userId).catch(console.error);
  }

  private async removeFromQueueAsync(userId: string): Promise<void> {
    await db.delete(matchingQueue).where(eq(matchingQueue.userId, userId));
  }

  findMatch(user: QueueUser): QueueUser | null {
    return null; // Enhanced matching system will handle this
  }

  // Enhanced real-time matching system
  async findMatchEnhanced(user: QueueUser, onMatchFound: (match: QueueUser) => void): Promise<boolean> {
    console.log(`🎯 [Enhanced 매칭] ${user.userId} 매칭 검색 시작...`);
    
    const match = await this.findMatchAsync(user);
    
    if (match) {
      console.log(`🎯 [Enhanced 매칭] 매치 발견! ${user.userId} <-> ${match.userId}`);
      const queueMatch: QueueUser = {
        userId: match.userId,
        socketId: match.socketId,
        myGender: match.myGender as 'male' | 'female',
        targetGender: match.targetGender as 'male' | 'female' | 'any',
        joinedAt: match.joinedAt || new Date()
      };
      onMatchFound(queueMatch);
      return true;
    }
    
    console.log(`🎯 [Enhanced 매칭] ${user.userId} 매치 없음 - 큐에서 대기`);
    return false;
  }

  private async findMatchAsync(user: QueueUser): Promise<MatchingQueueEntry | null> {
    console.log(`🔍 [매칭 검색 시작] ${user.userId}: ${user.myGender} 찾는 성별: ${user.targetGender}`);
    
    // Enhanced matching logic with "any" support
    // 1. 정확한 매치 찾기 (기존 로직)
    console.log(`🔍 [1단계] 정확한 매치 검색...`);
    let compatibleMatch = await db.select()
      .from(matchingQueue)
      .where(
        and(
          not(eq(matchingQueue.userId, user.userId)),
          eq(matchingQueue.myGender, user.targetGender),
          eq(matchingQueue.targetGender, user.myGender)
        )
      )
      .orderBy(asc(matchingQueue.joinedAt))
      .limit(1);
    
    console.log(`🔍 [1단계 결과] 정확한 매치 발견: ${compatibleMatch.length}개`);
    
    // 2. "any" 옵션 지원 매칭
    if (compatibleMatch.length === 0) {
      console.log(`🔍 [2단계] "any" 매칭 검색 시작...`);
      
      // 내가 "any"를 선택한 경우: 나를 찾는 사람들 찾기
      if (user.targetGender === 'any') {
        console.log(`🔍 [2-A] 내가 "any" 선택 - 나(${user.myGender})를 찾는 사람들 검색`);
        compatibleMatch = await db.select()
          .from(matchingQueue)
          .where(
            and(
              not(eq(matchingQueue.userId, user.userId)),
              eq(matchingQueue.targetGender, user.myGender)
            )
          )
          .orderBy(asc(matchingQueue.joinedAt))
          .limit(1);
        console.log(`🔍 [2-A 결과] 나를 찾는 사람 발견: ${compatibleMatch.length}개`);
      }
      
      // 상대방이 "any"를 선택한 경우: "any"를 선택한 사람들 찾기
      if (compatibleMatch.length === 0) {
        compatibleMatch = await db.select()
          .from(matchingQueue)
          .where(
            and(
              not(eq(matchingQueue.userId, user.userId)),
              eq(matchingQueue.myGender, user.targetGender),
              eq(matchingQueue.targetGender, 'any')
            )
          )
          .orderBy(asc(matchingQueue.joinedAt))
          .limit(1);
      }
      
      // 둘 다 "any"인 경우: 성별만 다르면 매칭
      if (compatibleMatch.length === 0 && user.targetGender === 'any') {
        compatibleMatch = await db.select()
          .from(matchingQueue)
          .where(
            and(
              not(eq(matchingQueue.userId, user.userId)),
              not(eq(matchingQueue.myGender, user.myGender)),
              eq(matchingQueue.targetGender, 'any')
            )
          )
          .orderBy(asc(matchingQueue.joinedAt))
          .limit(1);
      }
    }
    
    if (compatibleMatch.length > 0) {
      const match = compatibleMatch[0];
      await this.removeFromQueueAsync(match.userId);
      console.log(`💫 Enhanced 매치 발견 (DB): ${user.userId} <-> ${match.userId} (any 지원)`);
      return match;
    }
    
    return null;
  }

  getQueueSize(): number {
    this.getQueueSizeAsync().catch(console.error);
    return 0;
  }

  private async getQueueSizeAsync(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(matchingQueue);
    return result[0]?.count || 0;
  }

  // Active connection management
  addActiveConnection(connection: ActiveConnection): void {
    this.addActiveConnectionAsync(connection).catch(console.error);
  }

  private async addActiveConnectionAsync(connection: ActiveConnection): Promise<void> {
    const dbConnection: InsertActiveConnection = {
      user1Id: connection.user1,
      user2Id: connection.user2,
      connectionData: {
        startedAt: connection.startedAt.toISOString(),
        status: 'active'
      }
    };
    
    await db.insert(activeConnections).values(dbConnection);
  }

  removeActiveConnection(userId: string): void {
    this.removeActiveConnectionAsync(userId).catch(console.error);
  }

  private async removeActiveConnectionAsync(userId: string): Promise<void> {
    await db.delete(activeConnections)
      .where(
        sql`${activeConnections.user1Id} = ${userId} OR ${activeConnections.user2Id} = ${userId}`
      );
  }

  getActiveConnection(userId: string): ActiveConnection | null {
    return null;
  }

  // Additional enhanced methods for completeness
  async filterTextContent(content: string, userId: string): Promise<{
    content: string;
    isFiltered: boolean;
    reason?: string;
  }> {
    const badWords = ['욕설', '비속어'];
    let filteredContent = content;
    let isFiltered = false;

    for (const word of badWords) {
      if (content.includes(word)) {
        filteredContent = content.replace(new RegExp(word, 'g'), '*'.repeat(word.length));
        isFiltered = true;
      }
    }

    return { content: filteredContent, isFiltered };
  }
}