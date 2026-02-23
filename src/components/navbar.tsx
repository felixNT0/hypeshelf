"use client";

import { SignInButton, useAuth, UserButton } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { Plus } from "lucide-react";
import { api } from "../../convex/_generated/api";

interface NavbarProps {
  onOpenAddModal: () => void;
}

export function Navbar({ onOpenAddModal }: NavbarProps) {
  const { isSignedIn } = useAuth();
  const user = useQuery(api.users.viewer);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            HypeShelf
          </h1>
          <span className="hidden rounded-full bg-purple-100 px-2 py-0.5 text-[10px] font-bold text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 sm:inline-block">
            BETA
          </span>
        </div>

        <div className="flex items-center gap-4">
          {!isSignedIn ? (
            <SignInButton mode="modal">
              <button className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200">
                Sign in to add yours
              </button>
            </SignInButton>
          ) : (
            <>
              <button
                onClick={onOpenAddModal}
                className="hidden items-center gap-2 rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-purple-700 sm:flex"
              >
                <Plus className="h-4 w-4" />
                <span>Add Recommendation</span>
              </button>
              {/* Mobile Icon Button */}
              <button
                onClick={onOpenAddModal}
                className="flex items-center justify-center rounded-lg bg-purple-600 p-2 text-white transition-colors hover:bg-purple-700 sm:hidden"
                aria-label="Add Recommendation"
              >
                <Plus className="h-4 w-4" />
              </button>

              <div className="flex items-center gap-2">
                {user && user.role === "admin" && (
                  <span className="hidden text-xs font-semibold text-purple-600 dark:text-purple-400 sm:inline-block">
                    Admin
                  </span>
                )}
                <UserButton afterSignOutUrl="/" />
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
