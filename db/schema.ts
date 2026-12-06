import { pgTable, serial, text, integer, timestamp, uniqueIndex, pgEnum } from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("role", ["passenger", "admin", "conductor"]);
export const bookingStatusEnum = pgEnum("booking_status", ["PENDING", "CONFIRMED", "EXPIRED", "BOARDED"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  role: roleEnum("role").default("passenger").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const routes = pgTable("routes", {
  id: serial("id").primaryKey(),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  distanceKm: integer("distance_km").notNull(),
  basePriceEtb: integer("base_price_etb").notNull(),
});

export const schedules = pgTable("schedules", {
  id: serial("id").primaryKey(),
  routeId: integer("route_id").references(() => routes.id, { onDelete: "cascade" }).notNull(),
  busNumber: text("bus_number").notNull(),
  busOperator: text("bus_operator").notNull(),
  departureTime: timestamp("departure_time").notNull(),
  totalSeats: integer("total_seats").default(44).notNull(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingCode: text("booking_code").notNull().unique(),
  scheduleId: integer("schedule_id").references(() => schedules.id, { onDelete: "cascade" }).notNull(),
  passengerName: text("passenger_name").notNull(),
  passengerPhone: text("passenger_phone").notNull(),
  totalAmountEtb: integer("total_amount_etb").notNull(),
  status: bookingStatusEnum("status").default("PENDING").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookedSeats = pgTable("booked_seats", {
  id: serial("id").primaryKey(),
  scheduleId: integer("schedule_id").references(() => schedules.id, { onDelete: "cascade" }).notNull(),
  bookingId: integer("booking_id").references(() => bookings.id, { onDelete: "cascade" }).notNull(),
  seatNumber: integer("seat_number").notNull(),
}, (table) => [uniqueIndex("unique_schedule_seat").on(table.scheduleId, table.seatNumber)]);
