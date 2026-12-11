import { z } from "zod";

/**
 * Common Zod validation primitives
 */
export const uuidSchema = z.string().uuid({ message: "Invalid UUID format" });

export const tokenSchema = z
  .string()
  .min(16, { message: "Token too short" })
  .max(128, { message: "Token too long" })
  .regex(/^[A-Za-z0-9_-]+$/, { message: "Invalid token characters" });

/**
 * Event creation and update schemas
 */
export const eventTypeSchema = z.enum([
  "Wedding",
  "Birthday",
  "Graduation",
  "Corporate",
  "School",
  "Other",
]);

export const eventStatusSchema = z.enum(["SCHEDULED", "ACTIVE", "CLOSED"]);

export const isoDateTimeSchema = z.string().refine((val) => !isNaN(Date.parse(val)), {
  message: "Invalid ISO datetime format",
});

export const eventInputSchema = z.object({
  name: z.string().trim().min(1).max(100),
  event_type: eventTypeSchema,
  event_code: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .regex(/^[A-Za-z0-9_-]+$/, {
      message: "Event code must be alphanumeric with optional dashes or underscores",
    }),
  start_time: isoDateTimeSchema,
  end_time: isoDateTimeSchema,
  avg_shoot_minutes: z.number().int().min(1).max(60).default(3),
  status: eventStatusSchema.optional().default("SCHEDULED"),
});

/**
 * Queue actions schema
 */
export const queueActionSchema = z.object({
  action: z.enum(["addGuest", "start", "remind", "finish", "cancel", "callNext"]),
  queueId: z.string().trim().optional(),
  guestToken: z.string().trim().optional(),
  fullName: z.string().trim().min(1).max(100).optional(),
  email: z.string().trim().email().max(120).optional().or(z.literal("")),
});

/**
 * Intake registration payload schema
 */
export const intakePayloadSchema = z.object({
  full_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(120),
  event_code: z.string().trim().max(20).optional().nullable(),
});
