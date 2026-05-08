export const MIGRATION_REQUIRED_MESSAGE =
  "Database tables are missing. Run supabase/migrations/001_initial_schema.sql in the Supabase SQL Editor, then refresh the app.";

export const SUPABASE_UNREACHABLE_MESSAGE =
  "Supabase is unreachable. Check NEXT_PUBLIC_SUPABASE_URL in .env.local and make sure the project is active.";

export function isMissingSupabaseTableError(error?: { message?: string; code?: string } | null) {
  const message = error?.message?.toLowerCase() || "";
  return (
    error?.code === "PGRST205" ||
    message.includes("schema cache") ||
    message.includes("could not find the table") ||
    message.includes("relation") && message.includes("does not exist")
  );
}

export function formatSupabaseError(error: unknown) {
  const message =
    typeof error === "string"
      ? error
      : error instanceof Error
        ? error.message
        : typeof error === "object" && error && "message" in error
          ? String((error as { message?: unknown }).message || "")
          : "";

  if (!message) return "Something went wrong.";

  const lower = message.toLowerCase();
  if (
    message.includes("<!DOCTYPE") ||
    message.includes("<html") ||
    lower.includes("cloudflare") ||
    lower.includes("failed to fetch") ||
    lower.includes("fetch failed")
  ) {
    return SUPABASE_UNREACHABLE_MESSAGE;
  }

  if (isMissingSupabaseTableError({ message })) {
    return MIGRATION_REQUIRED_MESSAGE;
  }

  return message.length > 240 ? `${message.slice(0, 240).trim()}...` : message;
}
