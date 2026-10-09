import { createInsertSchema } from "drizzle-zod";
import { index, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const communityProjectsTable = pgTable("community_projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  lead: text("lead").notNull(),
  category: text("category").notNull().default(""),
  link: text("link"),
  ownerClerkUserId: text("owner_clerk_user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("community_projects_created_at_idx").on(table.createdAt),
  index("community_projects_owner_idx").on(table.ownerClerkUserId),
]);

export const insertCommunityProjectSchema = createInsertSchema(communityProjectsTable)
  .omit({ id: true, createdAt: true, ownerClerkUserId: true });
export type InsertCommunityProject = z.infer<typeof insertCommunityProjectSchema>;
export type CommunityProjectRecord = typeof communityProjectsTable.$inferSelect;
