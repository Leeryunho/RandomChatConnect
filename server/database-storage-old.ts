import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { eq, and, sql, desc, asc } from 'drizzle-orm';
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
  contentFilterLogs,
  type User, 
  type InsertUser, 
  type ChatSession, 
  type InsertChatSession,
  type MatchingQueueEntry,
  type InsertMatchingQueueEntry,
  type DatabaseActiveConnection,
  type InsertActiveConnection,
  type ChatMessage,
  type InsertChatMessage,
  type UserReport,
  type InsertUserReport,
  type UserProfile,
  type InsertUserProfile,
  type Friendship,
  type InsertFriendship,
  type ContentFilterLog,
  type InsertContentFilterLog,
  type QueueUser,
  type ActiveConnection
} from '@shared/schema';
import type { IStorage } from './storage';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const connection = neon(process.env.DATABASE_URL);
const db = drizzle(connection);

export class DatabaseStorage implements IStorage {
  constructor() {
    this.initializeTables();
  }

  private async initializeTables() {
    try {
      // Create tables if they don't exist (basic setup)
      await db.execute(sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
      console.log('Database initialized');
    } catch (error) {
      console.error('Database initialization error:', error);
    }
  }

  // User management
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async createChatSession(session: InsertChatSession): Promise<ChatSession> {
    const result = await db.insert(chatSessions).values({
      ...session,
      status: session.status || 'active'
    }).returning();
    return result[0];
  }

  async endChatSession(sessionId: number): Promise<void> {
    await db.update(chatSessions)
      .set({ 
        status: 'ended',
        endedAt: new Date()
      })
      .where(eq(chatSessions.id, sessionId));
  }

  // Enhanced queue management with database
  addToQueue(user: QueueUser): void {
    // Convert to async in a non-blocking way
    this.addToQueueAsync(user).catch(console.error);
  }

  private async addToQueueAsync(user: QueueUser): Promise<void> {
    // Remove existing entries for this user
    await this.removeFromQueueAsync(user.userId);
    
    const queueEntry: InsertMatchingQueueEntry = {
      userId: user.userId,
      socketId: user.socketId,
      myGender: user.myGender,
      targetGender: user.targetGender,
      priority: 0
    };
    
    await db.insert(matchingQueue).values(queueEntry);
    console.log(`큐에 사용자 추가 (DB): ${user.userId} (${user.myGender} -> ${user.targetGender})`);
  }

  removeFromQueue(userId: string): void {
    this.removeFromQueueAsync(userId).catch(console.error);
  }

  private async removeFromQueueAsync(userId: string): Promise<void> {
    await db.delete(matchingQueue).where(eq(matchingQueue.userId, userId));
  }

  findMatch(user: QueueUser): QueueUser | null {
    // Return a synthetic QueueUser for immediate processing
    // The actual database matching will be handled via the enhanced async system
    return null; // Enhanced matching system will handle this via events
  }

  // Enhanced real-time matching system
  async findMatchEnhanced(user: QueueUser, onMatchFound: (match: QueueUser) => void): Promise<boolean> {
    const match = await this.findMatchAsync(user);
    if (match) {
      // Convert database entry back to QueueUser format
      const queueMatch: QueueUser = {
        userId: match.userId,
        socketId: match.socketId,
        myGender: match.myGender as 'male' | 'female',
        targetGender: match.targetGender as 'male' | 'female' | 'any',
        joinedAt: match.joinedAt || new Date()
      };
      onMatchFound(queueMatch);
      return true; // Match found
    }
    return false; // No match found
  }

  private async findMatchAsync(user: QueueUser): Promise<MatchingQueueEntry | null> {
    // 1. Perfect gender match priority
    const perfectMatch = await db.select()
      .from(matchingQueue)
      .where(
        and(
          eq(matchingQueue.myGender, user.targetGender),
          eq(matchingQueue.targetGender, user.myGender)
        )
      )
      .orderBy(asc(matchingQueue.joinedAt))
      .limit(1);
    
    if (perfectMatch.length > 0) {
      const match = perfectMatch[0];
      await this.removeFromQueueAsync(match.userId);
      console.log(`완벽한 매치 발견 (DB): ${user.userId} <-> ${match.userId}`);
      return match;
    }
    
    // 2. Compatible match with 'any'
    const compatibleMatch = await db.select()
      .from(matchingQueue)
      .where(
        and(
          sql`(${matchingQueue.targetGender} = 'any' OR ${matchingQueue.targetGender} = ${user.myGender})`,
          sql`(${user.targetGender} = 'any' OR ${user.targetGender} = ${matchingQueue.myGender})`
        )
      )
      .orderBy(asc(matchingQueue.joinedAt))
      .limit(1);
    
    if (compatibleMatch.length > 0) {
      const match = compatibleMatch[0];
      await this.removeFromQueueAsync(match.userId);
      console.log(`호환 매치 발견 (DB): ${user.userId} <-> ${match.userId}`);
      return match;
    }
    
    console.log(`매치 없음, 큐에 대기 (DB): ${user.userId}`);
    return null;
  }

  getQueueSize(): number {
    this.getQueueSizeAsync().then(size => {
      console.log(`현재 큐 크기 (DB): ${size}`);
    }).catch(console.error);
    return 0; // Return estimated size for immediate response
  }

  private async getQueueSizeAsync(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(matchingQueue);
    return result[0]?.count || 0;
  }

  // Enhanced active connection management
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
    console.log(`활성 연결 추가 (DB): ${connection.user1} <-> ${connection.user2}`);
  }

  removeActiveConnection(userId: string): void {
    this.removeActiveConnectionAsync(userId).catch(console.error);
  }

  private async removeActiveConnectionAsync(userId: string): Promise<void> {
    await db.delete(activeConnections)
      .where(
        sql`${activeConnections.user1Id} = ${userId} OR ${activeConnections.user2Id} = ${userId}`
      );
    console.log(`활성 연결 제거 (DB): ${userId}`);
  }

  getActiveConnection(userId: string): ActiveConnection | null {
    this.getActiveConnectionAsync(userId).catch(console.error);
    return null; // Will be handled asynchronously
  }

  private async getActiveConnectionAsync(userId: string): Promise<DatabaseActiveConnection | null> {
    const result = await db.select()
      .from(activeConnections)
      .where(
        sql`${activeConnections.user1Id} = ${userId} OR ${activeConnections.user2Id} = ${userId}`
      )
      .limit(1);
    
    return result[0] || null;
  }

  // Statistics and monitoring
  async updateServerStats(stats: {
    onlineUsers: number;
    queueSize: number;
    activeConnections: number;
    serverLoad: number;
  }): Promise<void> {
    await db.insert(serverStats).values(stats);
  }

  async getServerStats(limit: number = 100): Promise<typeof serverStats.$inferSelect[]> {
    return await db.select()
      .from(serverStats)
      .orderBy(desc(serverStats.timestamp))
      .limit(limit);
  }

  // 1. 채팅 메시지 히스토리 저장
  async saveChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    // 기본 텍스트 필터링 적용
    const filteredMessage = await this.filterTextContent(message.message, message.senderId);
    
    const result = await db.insert(chatMessages).values({
      ...message,
      message: filteredMessage.content,
      isFiltered: filteredMessage.isFiltered,
      filterReason: filteredMessage.reason
    }).returning();
    
    return result[0];
  }

  async getChatHistory(sessionId: number, limit: number = 50): Promise<ChatMessage[]> {
    return await db.select()
      .from(chatMessages)
      .where(eq(chatMessages.sessionId, sessionId))
      .orderBy(desc(chatMessages.timestamp))
      .limit(limit);
  }

  // 2. 신고 시스템
  async createUserReport(report: InsertUserReport): Promise<UserReport> {
    const result = await db.insert(userReports).values(report).returning();
    console.log(`🚨 사용자 신고 접수: ${report.reporterId} → ${report.reportedUserId} (${report.reason})`);
    return result[0];
  }

  async getUserReports(userId: string): Promise<UserReport[]> {
    return await db.select()
      .from(userReports)
      .where(eq(userReports.reportedUserId, userId))
      .orderBy(desc(userReports.timestamp));
  }

  async updateReportStatus(reportId: number, status: string, reviewedBy: string): Promise<void> {
    await db.update(userReports)
      .set({ 
        status, 
        reviewedBy, 
        reviewedAt: new Date() 
      })
      .where(eq(userReports.id, reportId));
  }

  // 3. 사용자 프로필 기능
  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const result = await db.insert(userProfiles).values(profile).returning();
    return result[0];
  }

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    const result = await db.select()
      .from(userProfiles)
      .where(eq(userProfiles.userId, userId))
      .limit(1);
    return result[0] || null;
  }

  async updateUserProfile(userId: string, updates: Partial<InsertUserProfile>): Promise<void> {
    await db.update(userProfiles)
      .set({ ...updates, lastActive: new Date() })
      .where(eq(userProfiles.userId, userId));
  }

  // 4. 친구 시스템
  async sendFriendRequest(requesterId: string, receiverId: string): Promise<Friendship> {
    const result = await db.insert(friendships).values({
      requesterId,
      receiverId,
      status: 'pending'
    }).returning();
    
    console.log(`👥 친구 요청: ${requesterId} → ${receiverId}`);
    return result[0];
  }

  async respondToFriendRequest(requestId: number, status: 'accepted' | 'rejected'): Promise<void> {
    await db.update(friendships)
      .set({ 
        status, 
        respondedAt: new Date() 
      })
      .where(eq(friendships.id, requestId));
  }

  async getFriends(userId: string): Promise<Friendship[]> {
    return await db.select()
      .from(friendships)
      .where(
        and(
          sql`(${friendships.requesterId} = ${userId} OR ${friendships.receiverId} = ${userId})`,
          eq(friendships.status, 'accepted')
        )
      );
  }

  // 5. 콘텐츠 필터링 시스템
  private async filterTextContent(content: string, userId: string): Promise<{
    content: string;
    isFiltered: boolean;
    reason?: string;
  }> {
    const profanityWords = ['욕설1', '욕설2', '비속어1', '비속어2']; // 실제로는 더 포괄적인 목록 사용
    const personalInfoPattern = /\b\d{3}-\d{3,4}-\d{4}\b|\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;
    
    let filteredContent = content;
    let isFiltered = false;
    let reason = '';
    
    // 욕설 필터링
    for (const word of profanityWords) {
      if (content.includes(word)) {
        filteredContent = filteredContent.replace(new RegExp(word, 'gi'), '***');
        isFiltered = true;
        reason = 'profanity';
      }
    }
    
    // 개인정보 필터링
    if (personalInfoPattern.test(content)) {
      filteredContent = filteredContent.replace(personalInfoPattern, '***');
      isFiltered = true;
      reason = reason ? `${reason}, personal_info` : 'personal_info';
    }
    
    // 필터링 로그 저장
    if (isFiltered) {
      await this.logContentFilter({
        userId,
        contentType: 'text',
        content,
        filterType: reason,
        riskScore: '0.8',
        action: 'filtered'
      });
    }
    
    return { content: filteredContent, isFiltered, reason };
  }

  private async logContentFilter(log: InsertContentFilterLog): Promise<void> {
    await db.insert(contentFilterLogs).values(log);
    console.log(`🛡️ 콘텐츠 필터링: ${log.userId} - ${log.filterType}`);
  }

  // 통계 대시보드용 데이터 조회
  async getFilteringStats(days: number = 7): Promise<any> {
    const daysAgo = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const stats = await db.select({
      filterType: contentFilterLogs.filterType,
      count: sql<number>`count(*)`
    })
    .from(contentFilterLogs)
    .where(sql`${contentFilterLogs.timestamp} > ${daysAgo}`)
    .groupBy(contentFilterLogs.filterType);
    
    return stats;
  }

  async getReportStats(days: number = 7): Promise<any> {
    const daysAgo = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    
    const stats = await db.select({
      reason: userReports.reason,
      status: userReports.status,
      count: sql<number>`count(*)`
    })
    .from(userReports)
    .where(sql`${userReports.timestamp} > ${daysAgo}`)
    .groupBy(userReports.reason, userReports.status);
    
    return stats;
  }

  // Cleanup old records
  async cleanupOldRecords(): Promise<void> {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    // Remove stale queue entries (older than 1 hour)
    await db.delete(matchingQueue)
      .where(sql`${matchingQueue.joinedAt} < ${oneHourAgo}`);
    
    // Remove old server stats (older than 1 day)
    await db.delete(serverStats)
      .where(sql`${serverStats.timestamp} < ${oneDayAgo}`);
      
    // Remove old content filter logs (older than 1 week)
    await db.delete(contentFilterLogs)
      .where(sql`${contentFilterLogs.timestamp} < ${oneWeekAgo}`);
    
    console.log('Old records cleaned up');
  }
}