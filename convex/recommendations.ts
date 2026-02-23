import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const recommendations = await ctx.db
      .query("recommendations")
      .withIndex("by_createdAt")
      .order("desc")
      .collect();

    // Join with user data to get author names
    const recommendationsWithAuthor = await Promise.all(
      recommendations.map(async (rec) => {
        const author = await ctx.db.get(rec.userId);
        return {
          ...rec,
          authorName: author?.name || "Unknown",
        };
      }),
    );

    return recommendationsWithAuthor;
  },
});

export const create = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated call to create recommendation");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    await ctx.db.insert("recommendations", {
      title: args.title,
      genre: args.genre,
      link: args.link,
      blurb: args.blurb,
      userId: user._id,
      isStaffPick: false,
      createdAt: Date.now(),
    });
  },
});

export const deleteRecommendation = mutation({
  args: { id: v.id("recommendations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated call to delete recommendation");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique();

    if (!user) {
      throw new Error("User not found");
    }

    const rec = await ctx.db.get(args.id);
    if (!rec) {
      throw new Error("Recommendation not found");
    }

    // Check permissions: Owner OR Admin
    if (rec.userId !== user._id && user.role !== "admin") {
      throw new Error(
        "Unauthorized: You can only delete your own recommendations unless you are an admin.",
      );
    }

    await ctx.db.delete(args.id);
  },
});

export const toggleStaffPick = mutation({
  args: { id: v.id("recommendations") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthenticated call to toggle staff pick");
    }

    const user = await ctx.db
      .query("users")
      .withIndex("by_token", (q) =>
        q.eq("tokenIdentifier", identity.tokenIdentifier),
      )
      .unique();

    if (!user || user.role !== "admin") {
      throw new Error("Unauthorized: Only admins can toggle Staff Picks.");
    }

    const rec = await ctx.db.get(args.id);
    if (!rec) {
      throw new Error("Recommendation not found");
    }

    await ctx.db.patch(args.id, { isStaffPick: !rec.isStaffPick });
  },
});
