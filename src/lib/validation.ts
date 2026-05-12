import { z } from "zod";
import {
  BOARDS,
  DEFAULT_SPACE_NAMES,
  GROUPS,
  POST_TYPES,
  PREPARING_FOR,
  RESOURCE_TYPES,
  SUBJECTS,
} from "@/lib/constants";

export const authSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address."),
});

export const updatePasswordSchema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export const onboardingSchema = z.object({
  preparingFor: z.enum(PREPARING_FOR),
  board: z.enum(BOARDS),
  group: z.enum(GROUPS),
  subjects: z.array(z.enum(SUBJECTS)).min(1, "Choose at least one subject."),
});

export const createPostSchema = z.object({
  title: z.string().trim().min(8, "Title needs at least 8 characters.").max(300),
  postType: z.enum(POST_TYPES.map((item) => item.value) as [string, ...string[]]),
  subspaceId: z.string().min(1, "Choose a subspace."),
  flair: z.string().max(40).optional(),
  resourceType: z
    .enum(RESOURCE_TYPES.map((item) => item.value) as [string, ...string[]])
    .optional(),
  body: z.string().min(2, "Body is required."),
  linkUrl: z.string().url("Enter a valid URL.").optional().or(z.literal("")),
  embeds: z.string().optional().or(z.literal("")),
  resourceSubject: z.string().max(80).optional().or(z.literal("")),
  resourceLevel: z.string().max(80).optional().or(z.literal("")),
});

export const createSpaceSchema = z.object({
  name: z.string().trim().min(3).max(60),
  description: z.string().trim().min(20).max(500),
  categories: z.string().transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 3),
  ).pipe(z.array(z.enum(DEFAULT_SPACE_NAMES)).min(1).max(3)),
  subjectTags: z.string().transform((value) =>
    value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 8),
  ).pipe(z.array(z.enum(SUBJECTS)).min(1).max(8)),
  visibility: z.enum(["public", "private", "restricted"]),
  postingMode: z.enum(["open", "approval_required", "mods_only"]),
  joinMode: z.enum(["open", "request_required", "invite_only"]),
  joinQuestions: z.array(z.string().trim().min(3).max(160)).max(5).default([]),
});

export const joinRequestSchema = z.object({
  subspaceId: z.string().min(1),
  answers: z.array(z.string().max(500)).max(5),
});

export const preferencesSchema = z.object({
  theme: z.enum(["dark", "light", "system"]),
  compactMode: z.boolean(),
  lowDataMode: z.boolean(),
  autoplayEmbeds: z.boolean(),
  reduceMotion: z.boolean(),
  feedDefaultSort: z.enum(["best", "hot", "new", "top", "top_today", "top_week", "top_month", "top_all", "following", "unanswered", "solved", "saved"]),
  contentDensity: z.enum(["compact", "comfortable"]),
});
