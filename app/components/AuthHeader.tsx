"use client";

import { signOut, useSession } from "next-auth/react";

export default function AuthHeader() {
  const { data: session } = useSession();

  return (
    <div className="flex items-center gap-4">
      {session?.user?.name && (
        <p className="text-sm text-stone-500">Hi, {session.user.name}</p>
      )}
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
      >
        Sign out
      </button>
    </div>
  );
}
