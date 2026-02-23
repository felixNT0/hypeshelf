import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    tokenIdentifier: v.string(), // Clerk ID
    name: v.string(),
    email: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user")),
  }).index("by_token", ["tokenIdentifier"]),

  recommendations: defineTable({
    title: v.string(),
    genre: v.union(
      v.literal("horror"),
      v.literal("action"),
      v.literal("comedy"),
      v.literal("documentary"),
      v.literal("scifi"),
      v.literal("drama"),
      v.literal("other"),
    ),
    link: v.string(),
    blurb: v.string(),
    userId: v.id("users"),
    isStaffPick: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_createdAt", ["createdAt"]),
});
