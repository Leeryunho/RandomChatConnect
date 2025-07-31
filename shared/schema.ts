import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: serial("id").primaryKey(),
  user1Id: text("user1_id").notNull(),
  user2Id: text("user2_id").notNull(),
  status: text("status").notNull().default("active"), // active, ended
  startedAt: timestamp("started_at").defaultNow(),
  endedAt: timestamp("ended_at"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertChatSessionSchema = createInsertSchema(chatSessions).pick({
  user1Id: true,
  user2Id: true,
  status: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type ChatSession = typeof chatSessions.$inferSelect;

// WebSocket message types
export const wsMessageSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("join_queue"),
    data: z.object({
      myGender: z.enum(["male", "female"]),
      targetGender: z.enum(["male", "female", "any"]),
      userId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("leave_queue"),
    data: z.object({
      userId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("webrtc_offer"),
    data: z.object({
      offer: z.any(),
      targetUserId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("webrtc_answer"),
    data: z.object({
      answer: z.any(),
      targetUserId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("webrtc_ice_candidate"),
    data: z.object({
      candidate: z.any(),
      targetUserId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("disconnect_peer"),
    data: z.object({
      targetUserId: z.string(),
    }),
  }),
  z.object({
    type: z.literal("report_user"),
    data: z.object({
      reportedUserId: z.string(),
      reporterUserId: z.string(),
      reason: z.string().optional(),
    }),
  }),
  z.object({
    type: z.literal("chat_message"),
    data: z.object({
      targetUserId: z.string(),
      message: z.string(),
    }),
  }),
]);

export type WSMessage = z.infer<typeof wsMessageSchema>;

export interface QueueUser {
  userId: string;
  socketId: string;
  myGender: "male" | "female";
  targetGender: "male" | "female" | "any";
  joinedAt: Date;
}

export interface ActiveConnection {
  user1: string;
  user2: string;
  startedAt: Date;
}
