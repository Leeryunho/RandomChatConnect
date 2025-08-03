import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { wsMessageSchema, type QueueUser, type ActiveConnection } from "@shared/schema";
import { nanoid } from "nanoid";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  // Store WebSocket connections
  const connections = new Map<string, WebSocket>();
  const userSockets = new Map<string, string>(); // userId -> socketId
  const onlineUsers = new Set<string>(); // Track online users

  wss.on('connection', (ws: WebSocket) => {
    const socketId = nanoid();
    connections.set(socketId, ws);
    
    console.log(`New WebSocket connection: ${socketId}`);
    
    // Send connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'connection_established',
        data: { socketId, onlineCount: onlineUsers.size }
      }));
    }

    ws.on('message', async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());
        const validatedMessage = wsMessageSchema.parse(message);

        switch (validatedMessage.type) {
          case 'join_queue': {
            const { myGender, targetGender, userId } = validatedMessage.data;
            
            // Store socket mapping and mark user as online
            userSockets.set(userId, socketId);
            onlineUsers.add(userId);
            
            console.log(`User ${userId} joined. Online: ${onlineUsers.size}`);
            
            // Remove user from any existing queue entry or active connection
            storage.removeFromQueue(userId);
            storage.removeActiveConnection(userId);
            
            const queueUser: QueueUser = {
              userId,
              socketId,
              myGender,
              targetGender,
              joinedAt: new Date(),
            };

            // 초고속 매칭 시스템 - 즉시 매치 찾기
            const match = storage.findMatch(queueUser);
            
            if (match) {
              // 즉시 매치 생성 및 연결!
              const connection: ActiveConnection = {
                user1: userId,
                user2: match.userId,
                startedAt: new Date(),
              };
              
              storage.addActiveConnection(connection);
              
              // 동시 알림 전송 (지연 없음)
              const userSocket = connections.get(socketId);
              const matchSocket = connections.get(match.socketId);
              
              console.log(`LIGHTNING MATCH: ${userId} <-> ${match.userId} - INSTANT CONNECTION!`);
              
              // 즉시 매치 알림 전송
              const matchData1 = JSON.stringify({
                type: 'match_found',
                data: { 
                  peerId: match.userId, 
                  isInitiator: true,
                  onlineCount: onlineUsers.size
                }
              });
              
              const matchData2 = JSON.stringify({
                type: 'match_found',
                data: { 
                  peerId: userId, 
                  isInitiator: false,
                  onlineCount: onlineUsers.size
                }
              });
              
              // 병렬 전송으로 최대 속도
              if (userSocket && userSocket.readyState === WebSocket.OPEN) {
                userSocket.send(matchData1);
              }
              
              if (matchSocket && matchSocket.readyState === WebSocket.OPEN) {
                matchSocket.send(matchData2);
              }
            } else {
              // 큐에 추가 (최적화된 대기)
              storage.addToQueue(queueUser);
              
              console.log(`FAST QUEUE: User ${userId} added. Queue: ${storage.getQueueSize()}`);
              
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                  type: 'queue_joined',
                  data: { 
                    position: storage.getQueueSize(),
                    onlineCount: onlineUsers.size,
                    waitingInQueue: storage.getQueueSize()
                  }
                }));
              }
            }
            
            // Broadcast updated online count
            broadcastOnlineCount();
            break;
          }

          case 'leave_queue': {
            const { userId } = validatedMessage.data;
            storage.removeFromQueue(userId);
            onlineUsers.delete(userId);
            userSockets.delete(userId);
            
            // Broadcast updated online count
            broadcastOnlineCount();
            
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({
                type: 'queue_left',
                data: { onlineCount: onlineUsers.size }
              }));
            }
            break;
          }

          case 'webrtc_offer': {
            const { offer, targetUserId } = validatedMessage.data;
            const targetSocketId = userSockets.get(targetUserId);
            const targetSocket = targetSocketId ? connections.get(targetSocketId) : null;
            
            if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
              targetSocket.send(JSON.stringify({
                type: 'webrtc_offer',
                data: { offer, fromUserId: getUserIdBySocket(socketId) }
              }));
            }
            break;
          }

          case 'webrtc_answer': {
            const { answer, targetUserId } = validatedMessage.data;
            const targetSocketId = userSockets.get(targetUserId);
            const targetSocket = targetSocketId ? connections.get(targetSocketId) : null;
            
            if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
              targetSocket.send(JSON.stringify({
                type: 'webrtc_answer',
                data: { answer, fromUserId: getUserIdBySocket(socketId) }
              }));
            }
            break;
          }

          case 'webrtc_ice_candidate': {
            const { candidate, targetUserId } = validatedMessage.data;
            const targetSocketId = userSockets.get(targetUserId);
            const targetSocket = targetSocketId ? connections.get(targetSocketId) : null;
            
            if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
              targetSocket.send(JSON.stringify({
                type: 'webrtc_ice_candidate',
                data: { candidate, fromUserId: getUserIdBySocket(socketId) }
              }));
            }
            break;
          }

          case 'disconnect_peer': {
            const { targetUserId } = validatedMessage.data;
            const userId = getUserIdBySocket(socketId);
            
            if (userId) {
              // Remove both users from active connections
              storage.removeActiveConnection(userId);
              storage.removeActiveConnection(targetUserId);
              
              // Remove from queue in case they were queuing
              storage.removeFromQueue(userId);
              storage.removeFromQueue(targetUserId);
              
              const targetSocketId = userSockets.get(targetUserId);
              const targetSocket = targetSocketId ? connections.get(targetSocketId) : null;
              
              // Notify target user about disconnection
              if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
                targetSocket.send(JSON.stringify({
                  type: 'peer_disconnected',
                  data: { fromUserId: userId }
                }));
              }
              
              console.log(`Peer disconnection: ${userId} -> ${targetUserId}`);
            }
            break;
          }

          case 'report_user': {
            const { reportedUserId, reporterUserId, reason } = validatedMessage.data;
            
            console.log(`User ${reporterUserId} reported user ${reportedUserId}${reason ? ` for: ${reason}` : ''}`);
            
            // Send confirmation to reporter
            ws.send(JSON.stringify({
              type: 'report_submitted',
              data: { message: '신고가 접수되었습니다.' }
            }));
            
            break;
          }

          case 'chat_message': {
            const { message, targetUserId } = validatedMessage.data;
            const targetSocketId = userSockets.get(targetUserId);
            const targetSocket = targetSocketId ? connections.get(targetSocketId) : null;
            
            if (targetSocket && targetSocket.readyState === WebSocket.OPEN) {
              targetSocket.send(JSON.stringify({
                type: 'chat_message',
                data: { message, fromUserId: getUserIdBySocket(socketId) }
              }));
            }
            break;
          }
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({
            type: 'error',
            data: { message: 'Invalid message format' }
          }));
        }
      }
    });

    ws.on('close', () => {
      console.log(`WebSocket connection closed: ${socketId}`);
      
      // Clean up user data
      const userId = getUserIdBySocket(socketId);
      if (userId) {
        storage.removeFromQueue(userId);
        storage.removeActiveConnection(userId);
        userSockets.delete(userId);
        onlineUsers.delete(userId);
        
        // Notify peer if in active connection
        const connection = storage.getActiveConnection(userId);
        if (connection) {
          const otherUserId = connection.user1 === userId ? connection.user2 : connection.user1;
          const otherSocketId = userSockets.get(otherUserId);
          const otherSocket = otherSocketId ? connections.get(otherSocketId) : null;
          
          if (otherSocket && otherSocket.readyState === WebSocket.OPEN) {
            otherSocket.send(JSON.stringify({
              type: 'peer_disconnected',
              data: { fromUserId: userId }
            }));
          }
        }
        
        // Broadcast updated online count
        broadcastOnlineCount();
      }
      
      connections.delete(socketId);
    });

    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  // Helper function to get userId by socketId
  function getUserIdBySocket(socketId: string): string | undefined {
    const entries = Array.from(userSockets.entries());
    for (const [userId, userSocketId] of entries) {
      if (userSocketId === socketId) {
        return userId;
      }
    }
    return undefined;
  }

  // Broadcast online count to all connected users
  function broadcastOnlineCount() {
    const onlineCountMessage = JSON.stringify({
      type: 'online_count_update',
      data: { 
        onlineCount: onlineUsers.size,
        queueSize: storage.getQueueSize()
      }
    });

    const connectionEntries = Array.from(connections.entries());
    for (const [socketId, ws] of connectionEntries) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(onlineCountMessage);
      }
    }
  }

  // Periodic cleanup and status broadcast
  setInterval(() => {
    // Clean up closed connections
    const connectionEntries = Array.from(connections.entries());
    for (const [socketId, ws] of connectionEntries) {
      if (ws.readyState === WebSocket.CLOSED) {
        const userId = getUserIdBySocket(socketId);
        if (userId) {
          onlineUsers.delete(userId);
          userSockets.delete(userId);
          storage.removeFromQueue(userId);
          storage.removeActiveConnection(userId);
        }
        connections.delete(socketId);
      }
    }
    
    // Broadcast current status
    broadcastOnlineCount();
  }, 30000); // Every 30 seconds

  return httpServer;
}
