import {
  pgTable,
  serial,
  text,
  integer,
  timestamp,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const busTypes = pgTable("bus_types", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  defaultSeats: integer("default_seats").notNull().default(44),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull().unique(),
  role: text("role").notNull().default("WORKER"), // "ADMIN" | "WORKER"
  stationOrBus: text("station_or_bus"),
  active: boolean("active").notNull().default(true),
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
  routeId: integer("route_id")
    .notNull()
    .references(() => routes.id, { onDelete: "cascade" }),
  busTypeId: integer("bus_type_id").references(() => busTypes.id, {
    onDelete: "set null",
  }),
  busNumber: text("bus_number").notNull(),
  busOperator: text("bus_operator").notNull(),
  departureTime: timestamp("departure_time").notNull(),
  totalSeats: integer("total_seats").notNull().default(44),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  bookingCode: text("booking_code").notNull().unique(),
  ristNumber: text("rist_number").notNull().unique(),
  scheduleId: integer("schedule_id")
    .notNull()
    .references(() => schedules.id, { onDelete: "cascade" }),
  passengerName: text("passenger_name").notNull(),
  passengerPhone: text("passenger_phone").notNull(),
  paymentMethod: text("payment_method").notNull().default("TELEBIRR"), // "TELEBIRR" | "CHAPA" | "CBE" | "OTHER_BANK"
  paymentRef: text("payment_ref").notNull().default("PAID-VERIFIED"),
  paymentStatus: text("payment_status").notNull().default("PAID"), // "PAID" | "PENDING"
  totalAmountEtb: integer("total_amount_etb").notNull(),
  status: text("status").notNull().default("CONFIRMED"), // "CONFIRMED" | "BOARDED" | "CANCELLED"
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookedSeats = pgTable(
  "booked_seats",
  {
    id: serial("id").primaryKey(),
    scheduleId: integer("schedule_id")
      .notNull()
      .references(() => schedules.id, { onDelete: "cascade" }),
    bookingId: integer("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    seatNumber: integer("seat_number").notNull(),
  },
  (table) => [
    uniqueIndex("unique_schedule_seat").on(table.scheduleId, table.seatNumber),
  ]
);