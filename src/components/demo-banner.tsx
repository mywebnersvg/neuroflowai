import { Sparkles } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="mb-4 sm:mb-6 flex items-start gap-2 sm:gap-3 rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2.5 sm:px-4 sm:py-3">
      <Sparkles className="h-5 w-5 shrink-0 text-purple-400 mt-0.5" />
      <div>
        <p className="text-sm font-medium text-purple-200">Client demo mode</p>
        <p className="text-xs text-gray-400 mt-1">
          Data is saved to your account when MongoDB is running. Without it, chats, files,
          and keys are stored in this browser until you connect a database.
        </p>
      </div>
    </div>
  );
}
