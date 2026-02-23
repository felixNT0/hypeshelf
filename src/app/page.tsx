"use client";

import { AddRecommendationModal } from "@/components/add-recommendation-modal";
import { Navbar } from "@/components/navbar";
import { RecommendationCard } from "@/components/recommendation-card";
import { useMutation, useQuery } from "convex/react";
import { Loader2, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../../convex/_generated/api";

export default function Home() {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const recommendations = useQuery(api.recommendations.list);
  const user = useQuery(api.users.viewer);
  const storeUser = useMutation(api.users.store);

  // Sync user to Convex on load if authenticated
  useEffect(() => {
    // Only try to store if we interpret we are logged in from the query side or auth side
    // Actually, `store` checks auth internally, so calling it is safe-ish,
    // but better check if we have a token.
    // Since `user` query returns null if not auth, we can try to store if `user` is null but Clerk is loaded?
    // Simplified: Just call it. If not auth, it throws/fails silently or we catch.
    const syncUser = async () => {
      try {
        await storeUser();
      } catch (e) {
        // Not authenticated or other error
      }
    };
    syncUser();
  }, [storeUser]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

      <main className="mx-auto max-w-5xl px-6 py-12">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl">
            Collect and share the stuff you’re{" "}
            <span className="text-purple-600 dark:text-purple-400">hyped</span>{" "}
            about.
          </h2>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
            A community-curated shelf of the best movies, books, and games.
          </p>
        </div>

        {recommendations === undefined ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
          </div>
        ) : recommendations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="rounded-full bg-zinc-100 p-4 dark:bg-zinc-900">
              <Plus className="h-8 w-8 text-zinc-400" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              No hype yet
            </h3>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">
              Be the first to share something awesome.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((rec) => (
              <RecommendationCard
                key={rec._id}
                rec={rec}
                currentUserId={user?._id}
                currentUserRole={user?.role}
              />
            ))}
          </div>
        )}
      </main>

      <AddRecommendationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
