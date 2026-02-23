import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { ExternalLink, Star, Trash2 } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";

interface RecommendationCardProps {
  rec: Doc<"recommendations"> & { authorName: string };
  currentUserId?: string;
  currentUserRole?: "admin" | "user";
}

export function RecommendationCard({
  rec,
  currentUserId,
  currentUserRole,
}: RecommendationCardProps) {
  const deleteRec = useMutation(api.recommendations.deleteRecommendation);
  const toggleStaffPick = useMutation(api.recommendations.toggleStaffPick);

  const isOwner = currentUserId === rec.userId;
  const isAdmin = currentUserRole === "admin";

  return (
    <div
      className={cn(
        "relative flex flex-col gap-3 rounded-xl border p-6 transition-all hover:shadow-md",
        rec.isStaffPick
          ? "border-purple-500/50 bg-purple-500/5 dark:border-purple-400/30 dark:bg-purple-400/10"
          : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950",
      )}
    >
      {/* Staff Pick Badge */}
      {rec.isStaffPick && (
        <div className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-purple-600 px-3 py-1 text-xs font-semibold text-white shadow-sm">
          <Star className="h-3 w-3 fill-current" />
          Staff Pick
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
              {rec.genre}
            </span>
            <span className="text-xs text-zinc-400">by {rec.authorName}</span>
          </div>
          <h3 className="font-bold text-xl text-zinc-900 dark:text-zinc-50 leading-tight">
            {rec.title}
          </h3>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <a
            href={rec.link}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
            title="Open Link"
          >
            <ExternalLink className="h-4 w-4" />
          </a>

          {isAdmin && (
            <button
              onClick={() => toggleStaffPick({ id: rec._id })}
              className={cn(
                "rounded-lg p-2 transition-colors",
                rec.isStaffPick
                  ? "text-purple-600 hover:bg-purple-100 dark:text-purple-400 dark:hover:bg-purple-900/30"
                  : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-50",
              )}
              title="Toggle Staff Pick"
            >
              <Star
                className={cn("h-4 w-4", rec.isStaffPick && "fill-current")}
              />
            </button>
          )}

          {(isOwner || isAdmin) && (
            <button
              onClick={() => {
                if (
                  confirm(
                    "Are you sure you want to delete this recommendation?",
                  )
                ) {
                  deleteRec({ id: rec._id });
                }
              }}
              className="rounded-lg p-2 text-zinc-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/10 dark:hover:text-red-400"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        {rec.blurb}
      </p>
    </div>
  );
}
