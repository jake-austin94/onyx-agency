import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const requests = sqliteTable("consultation_requests", {
  id: text("request_id").primaryKey(),
  created: text("received_at").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company").notNull(),
  brief: text("brief").notNull(),
  date: text("preferred_date").notNull(),
  time: text("uk_time_window").notNull(),
  status: text("status").default("New").notNull(),
});
export const counts = sqliteTable("engagement_totals", {
  event: text("event").primaryKey(),
  count: integer("total").notNull().default(0),
});
export const settings = sqliteTable("site_content", {
  key: text("content_key").primaryKey(),
  value: text("content_value").notNull(),
});
