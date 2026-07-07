"use client";

type SaveStatus = "idle" | "saving" | "saved" | "error";

type JournalEditorProps = {
  selectedDate: Date;
  title: string;
  content: string;
  onTitleChange: (value: string) => void;
  onContentChange: (value: string) => void;
  saveStatus: SaveStatus;
};

function formatDateLabel(date: Date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function saveStatusLabel(status: SaveStatus) {
  switch (status) {
    case "saving":
      return "Saving...";
    case "saved":
      return "Saved";
    case "error":
      return "Save failed";
    default:
      return "";
  }
}

export default function JournalEditor({
  selectedDate,
  title,
  content,
  onTitleChange,
  onContentChange,
  saveStatus,
}: JournalEditorProps) {
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;
  const statusLabel = saveStatusLabel(saveStatus);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-6 border-b border-stone-200/80 pb-5">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-800/70">
          Journal entry
        </p>
        <p className="mt-1 text-sm text-stone-500">{formatDateLabel(selectedDate)}</p>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Title (optional)"
        className="mb-4 w-full border-none bg-transparent text-2xl font-medium text-stone-900 placeholder:text-stone-300 focus:outline-none"
      />

      <textarea
        value={content}
        onChange={(e) => onContentChange(e.target.value)}
        placeholder="What's on your mind today?"
        className="min-h-[420px] flex-1 resize-none border-none bg-transparent text-base leading-relaxed text-stone-800 placeholder:text-stone-300 focus:outline-none"
      />

      <div className="mt-4 flex items-center justify-between border-t border-stone-200/80 pt-4 text-xs text-stone-400">
        <span>{wordCount} {wordCount === 1 ? "word" : "words"}</span>
        {statusLabel && (
          <span className={saveStatus === "error" ? "text-red-500" : ""}>
            {statusLabel}
          </span>
        )}
      </div>
    </div>
  );
}
