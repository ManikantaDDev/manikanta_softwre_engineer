import "server-only";

import { z } from "zod";
import {
  FILE_ASSET_CATEGORIES,
  FILE_ASSET_OWNER_TYPES,
} from "@/models/FileAsset";

const objectIdPattern = /^[a-f\d]{24}$/i;

export const fileCategorySchema = z.enum(FILE_ASSET_CATEGORIES);
export const fileOwnerTypeSchema = z.enum(FILE_ASSET_OWNER_TYPES);

export const fileUploadFieldsSchema = z
  .object({
    category: fileCategorySchema,
    ownerType: fileOwnerTypeSchema,
    ownerId: z
      .string()
      .trim()
      .min(1, "Owner ID is required")
      .max(100, "Owner ID is too long"),
  })
  .superRefine((data, ctx) => {
    if (data.category === "resume" || data.category === "profile-image") {
      if (data.ownerType !== "profile" || data.ownerId !== "profile") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ownerId"],
          message:
            "Resume and profile image files must belong to the profile owner",
        });
      }

      return;
    }

    if (data.category === "portfolio-image") {
      if (data.ownerType !== "project") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ownerType"],
          message: "Portfolio images must belong to a project",
        });
      }

      if (!objectIdPattern.test(data.ownerId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ownerId"],
          message: "Portfolio image owner ID must be a valid project ID",
        });
      }
    }
  });

export const fileListQuerySchema = z.object({
  category: fileCategorySchema.optional(),
  ownerType: fileOwnerTypeSchema.optional(),
  ownerId: z.string().trim().min(1).max(100).optional(),
  current: z.enum(["true", "false"]).optional(),
});

export const fileDeleteQuerySchema = z.object({
  key: z.string().trim().min(1, "File key is required").max(1024),
  ownerType: fileOwnerTypeSchema.optional(),
  ownerId: z.string().trim().min(1).max(100).optional(),
});
