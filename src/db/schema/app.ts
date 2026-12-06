import {
  date,
  index,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import type { TechStackItem } from "@/lib/tech-stack";

export const projectStatusEnum = pgEnum("project_status", [
  "idea",
  "building",
  "live",
  "paused",
  "done",
]);

export const projectSizeEnum = pgEnum("project_size", [
  "small",
  "medium",
  "big",
]);

export const serviceKindEnum = pgEnum("service_kind", [
  "host",
  "database",
  "auth",
  "payments",
  "ai",
  "email",
  "monitoring",
  "domain",
  "other",
]);

export const stackLayerEnum = pgEnum("stack_layer", [
  "frontend_framework",
  "frontend_host",
  "backend_host",
  "database",
  "auth",
  "payments",
  "ai_provider",
  "email",
  "error_tracking",
  "uptime_monitor",
  "domain_dns",
  "analytics",
  "other",
]);

export const planTierEnum = pgEnum("plan_tier", ["free", "paid", "unknown"]);

export const stackEntryStateEnum = pgEnum("stack_entry_state", [
  "planned",
  "actual",
]);

export const importantDateTypeEnum = pgEnum("important_date_type", [
  "domain_expiry",
  "plan_review",
  "other",
]);

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    status: projectStatusEnum("status").notNull().default("idea"),
    size: projectSizeEnum("size").notNull().default("medium"),
    category: text("category").notNull().default(""),
    liveUrl: text("live_url"),
    repoUrl: text("repo_url"),
    notes: text("notes").notNull().default(""),
    techStack: jsonb("tech_stack")
      .$type<TechStackItem[]>()
      .notNull()
      .default([]),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("projects_user_status_idx").on(table.userId, table.status)],
);

export const services = pgTable(
  "services",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    normalizedName: text("normalized_name").notNull(),
    kind: serviceKindEnum("kind").notNull().default("other"),
    websiteUrl: text("website_url"),
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("services_user_normalized_name_uidx").on(
      table.userId,
      table.normalizedName,
    ),
  ],
);

export const stackEntries = pgTable(
  "stack_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "restrict" }),
    layer: stackLayerEnum("layer").notNull(),
    customLayerLabel: text("custom_layer_label"),
    plan: planTierEnum("plan").notNull().default("unknown"),
    state: stackEntryStateEnum("state").notNull().default("actual"),
    notes: text("notes").notNull().default(""),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    index("stack_entries_project_idx").on(table.projectId),
    index("stack_entries_service_idx").on(table.serviceId),
  ],
);

export const importantDates = pgTable(
  "important_dates",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    projectId: uuid("project_id").references(() => projects.id, {
      onDelete: "set null",
    }),
    serviceId: uuid("service_id").references(() => services.id, {
      onDelete: "set null",
    }),
    type: importantDateTypeEnum("type").notNull().default("other"),
    date: date("date", { mode: "string" }).notNull(),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [index("important_dates_user_date_idx").on(table.userId, table.date)],
);

export const agentTokens = pgTable(
  "agent_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    tokenPrefix: text("token_prefix").notNull(),
    tokenHash: text("token_hash").notNull(),
    lastUsedAt: timestamp("last_used_at"),
    revokedAt: timestamp("revoked_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("agent_tokens_hash_uidx").on(table.tokenHash),
    index("agent_tokens_user_idx").on(table.userId),
  ],
);
