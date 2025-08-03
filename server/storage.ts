import { users, chatSessions, type User, type InsertUser, type ChatSession, type InsertChatSession, type QueueUser, type ActiveConnection } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  endChatSession(sessionId: number): Promise<void>;
  
  // Queue management
  addToQueue(user: QueueUser): void;
  removeFromQueue(userId: string): void;
  findMatch(user: QueueUser): QueueUser | null;
  getQueueSize(): number;
  
  // Active connections
  addActiveConnection(connection: ActiveConnection): void;
  removeActiveConnection(userId: string): void;
  getActiveConnection(userId: string): ActiveConnection | null;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private chatSessions: Map<number, ChatSession>;
  private queue: QueueUser[];
  private matchingQueue: Map<string, QueueUser>;
  private activeConnections: Map<string, ActiveConnection>;
  currentUserId: number;
  currentSessionId: number;

  constructor() {
    this.users = new Map();
    this.chatSessions = new Map();
    this.queue = [];
    this.matchingQueue = new Map();
    this.activeConnections = new Map();
    this.currentUserId = 1;
    this.currentSessionId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = this.currentSessionId++;
    const session: ChatSession = {
      ...insertSession,
      id,
      status: insertSession.status || "active",
      startedAt: new Date(),
      endedAt: null,
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async endChatSession(sessionId: number): Promise<void> {
    const session = this.chatSessions.get(sessionId);
    if (session) {
      session.status = "ended";
      session.endedAt = new Date();
    }
  }

  addToQueue(user: QueueUser): void {
    // Remove user if already in queue to avoid duplicates
    this.removeFromQueue(user.userId);
    
    this.queue.push(user);
    this.matchingQueue.set(user.userId, user);
  }

  removeFromQueue(userId: string): void {
    this.queue = this.queue.filter(user => user.userId !== userId);
    this.matchingQueue.delete(userId);
  }

  findMatch(user: QueueUser): QueueUser | null {
    const queueUsers = Array.from(this.matchingQueue.values());
    
    // First try to find exact gender matches for better compatibility
    for (const queueUser of queueUsers) {
      if (queueUser.userId === user.userId) continue;
      
      // Prioritize exact gender matches first
      const exactMatch = (user.targetGender === queueUser.myGender && 
                         queueUser.targetGender === user.myGender);
      
      if (exactMatch) {
        this.removeFromQueue(queueUser.userId);
        return queueUser;
      }
    }
    
    // Then try 'any' matches
    for (const queueUser of queueUsers) {
      if (queueUser.userId === user.userId) continue;
      
      const userWantsTarget = user.targetGender === "any" || 
                             user.targetGender === queueUser.myGender;
      const targetWantsUser = queueUser.targetGender === "any" || 
                             queueUser.targetGender === user.myGender;
      
      if (userWantsTarget && targetWantsUser) {
        this.removeFromQueue(queueUser.userId);
        return queueUser;
      }
    }
    
    return null;
  }

  getQueueSize(): number {
    return this.matchingQueue.size;
  }

  addActiveConnection(connection: ActiveConnection): void {
    this.activeConnections.set(connection.user1, connection);
    this.activeConnections.set(connection.user2, connection);
  }

  removeActiveConnection(userId: string): void {
    const connection = this.activeConnections.get(userId);
    if (connection) {
      this.activeConnections.delete(connection.user1);
      this.activeConnections.delete(connection.user2);
    }
  }

  getActiveConnection(userId: string): ActiveConnection | null {
    return this.activeConnections.get(userId) || null;
  }
}

export const storage = new MemStorage();
