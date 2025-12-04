import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, bigint } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Leads table - captures potential customers from landing page
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  
  // Contact info
  nome: varchar("nome", { length: 255 }).notNull(),
  telefone: varchar("telefone", { length: 20 }).notNull(),
  email: varchar("email", { length: 320 }),
  
  // Event info
  dataEvento: bigint("dataEvento", { mode: "number" }),
  quantidadeConvidados: int("quantidadeConvidados"),
  temaFesta: varchar("temaFesta", { length: 255 }),
  
  // Visit scheduling
  querAgendarVisita: boolean("querAgendarVisita").default(false),
  dataVisitaPreferencia: bigint("dataVisitaPreferencia", { mode: "number" }),
  
  // Lead management
  status: mysqlEnum("status", [
    "novo",
    "contatado", 
    "visita_agendada",
    "visitou",
    "proposta_enviada",
    "fechou_contrato",
    "perdido"
  ]).default("novo").notNull(),
  
  // Tracking/Source
  origem: varchar("origem", { length: 100 }).default("landing_page"),
  utmSource: varchar("utmSource", { length: 100 }),
  utmMedium: varchar("utmMedium", { length: 100 }),
  utmCampaign: varchar("utmCampaign", { length: 100 }),
  utmContent: varchar("utmContent", { length: 100 }),
  utmTerm: varchar("utmTerm", { length: 100 }),
  
  // Notes
  observacoes: text("observacoes"),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Lead interactions - history of contacts and notes
 */
export const leadInteractions = mysqlTable("lead_interactions", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId").notNull(),
  userId: int("userId"),
  
  tipo: mysqlEnum("tipo", [
    "ligacao",
    "whatsapp",
    "email",
    "visita",
    "nota",
    "status_change"
  ]).notNull(),
  
  descricao: text("descricao"),
  statusAnterior: varchar("statusAnterior", { length: 50 }),
  statusNovo: varchar("statusNovo", { length: 50 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LeadInteraction = typeof leadInteractions.$inferSelect;
export type InsertLeadInteraction = typeof leadInteractions.$inferInsert;

/**
 * Tracking events - for analytics and conversion tracking
 */
export const trackingEvents = mysqlTable("tracking_events", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId"),
  
  eventType: varchar("eventType", { length: 100 }).notNull(),
  eventData: text("eventData"),
  
  pageUrl: varchar("pageUrl", { length: 500 }),
  referrer: varchar("referrer", { length: 500 }),
  
  utmSource: varchar("utmSource", { length: 100 }),
  utmMedium: varchar("utmMedium", { length: 100 }),
  utmCampaign: varchar("utmCampaign", { length: 100 }),
  
  userAgent: varchar("userAgent", { length: 500 }),
  ipAddress: varchar("ipAddress", { length: 45 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TrackingEvent = typeof trackingEvents.$inferSelect;
export type InsertTrackingEvent = typeof trackingEvents.$inferInsert;
