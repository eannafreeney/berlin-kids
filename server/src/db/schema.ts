import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  date,
  jsonb,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";

// 1. CITIES TABLE
export const cities = pgTable("cities", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  timezone: varchar("timezone", { length: 100 }).notNull(),
});

// 2. CATEGORIES TABLE
export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  parentId: uuid("parent_id").references((): AnyPgColumn => categories.id, {
    onDelete: "cascade",
  }),
});

// 3. VENUES / PLACES TABLE
export const venues = pgTable("venues", {
  id: uuid("id").defaultRandom().primaryKey(),
  cityId: uuid("city_id")
    .notNull()
    .references(() => cities.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  address: varchar("address", { length: 500 }).notNull(),
  latitude: decimal("latitude", { precision: 9, scale: 6 }),
  longitude: decimal("longitude", { precision: 9, scale: 6 }),
  type: varchar("type", { length: 100 }).notNull(), // e.g., 'cinema', 'theatre'
  coverImage: varchar("cover_image", { length: 1000 }),
  workingHours: jsonb("working_hours"), // Handles flexible JSON schedules
});

// 4. EVENTS TABLE (Content only)
export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  categoryId: uuid("category_id")
    .notNull()
    .references(() => categories.id),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  ageRating: varchar("age_rating", { length: 10 }), // e.g., '16+'
  durationMinutes: integer("duration_minutes"),
  coverImage: varchar("cover_image", { length: 1000 }),
  backgroundImage: varchar("background_image", { length: 1000 }),
  isFeatured: boolean("is_featured").default(false).notNull(),
  scheduleType: varchar("schedule_type", { length: 50 }).notNull(), // 'session_based' or 'date_range'
  metadata: jsonb("metadata"), // Extensible fields for specific categories (cast, director, teams)
});

// 5. SCHEDULES TABLE (The Bridge between Event and Venue)
export const schedules = pgTable("schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .notNull()
    .references(() => events.id, { onDelete: "cascade" }),
  venueId: uuid("venue_id")
    .notNull()
    .references(() => venues.id, { onDelete: "cascade" }),
  hallName: varchar("hall_name", { length: 255 }), // Nullable for outdoor/single-hall events
  startTime: timestamp("start_time", { withTimezone: true }), // For movies/theatre
  endTime: timestamp("end_time", { withTimezone: true }),
  startDate: date("start_date"), // For long-running exhibitions/festivals
  endDate: date("end_date"),
  minPrice: decimal("min_price", { precision: 10, scale: 2 }),
  maxPrice: decimal("max_price", { precision: 10, scale: 2 }),
  ticketBuyUrl: varchar("ticket_buy_url", { length: 1000 }),
});

// CITIES RELATIONS
export const citiesRelations = relations(cities, ({ many }) => ({
  venues: many(venues),
}));

// VENUES RELATIONS
export const venuesRelations = relations(venues, ({ one, many }) => ({
  city: one(cities, { fields: [venues.cityId], references: [cities.id] }),
  schedules: many(schedules),
}));

// CATEGORIES RELATIONS
export const categoriesRelations = relations(categories, ({ one, many }) => ({
  parentCategory: one(categories, {
    fields: [categories.parentId],
    references: [categories.id],
    relationName: "subCategories",
  }),
  subCategories: many(categories, { relationName: "subCategories" }),
  events: many(events),
}));

// EVENTS RELATIONS
export const eventsRelations = relations(events, ({ one, many }) => ({
  category: one(categories, {
    fields: [events.categoryId],
    references: [categories.id],
  }),
  schedules: many(schedules),
}));

// SCHEDULES RELATIONS
export const schedulesRelations = relations(schedules, ({ one }) => ({
  event: one(events, { fields: [schedules.eventId], references: [events.id] }),
  venue: one(venues, { fields: [schedules.venueId], references: [venues.id] }),
}));
