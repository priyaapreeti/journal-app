"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Calendar from "./components/Calendar";
import JournalEditor from "./components/JournalEditor";
import AuthHeader from "./components/AuthHeader";
import { dateKey } from "@/lib/date";

type JournalEntry = {
  title: string;
  content: string;
};

type SaveStatus = "idle" | "saving" | "saved" | "error";

export default function Home() {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [entries, setEntries] = useState<Record<string, JournalEntry>>({});
  const [entryDates, setEntryDates] = useState<string[]>([]);
  const [loadingMonth, setLoadingMonth] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const key = dateKey(selectedDate);
  const currentEntry = entries[key] ?? { title: "", content: "" };

  const loadMonth = useCallback(async (monthDate: Date) => {
    setLoadingMonth(true);
    try {
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth() + 1;
      const response = await fetch(`/api/entries?year=${year}&month=${month}`);

      if (!response.ok) throw new Error("Failed to load entries");

      const data = (await response.json()) as {
        dates: string[];
        entries: Record<string, JournalEntry>;
      };

      setEntryDates(data.dates);
      setEntries((prev) => ({ ...prev, ...data.entries }));
    } catch {
      setSaveStatus("error");
    } finally {
      setLoadingMonth(false);
    }
  }, []);

  useEffect(() => {
    loadMonth(viewMonth);
  }, [viewMonth, loadMonth]);

  const persistEntry = useCallback(
    async (date: string, entry: JournalEntry) => {
      setSaveStatus("saving");

      try {
        const response = await fetch(`/api/entries/${date}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(entry),
        });

        if (!response.ok) throw new Error("Failed to save entry");

        const hasContent = entry.title.trim() || entry.content.trim();
        setEntryDates((prev) => {
          if (hasContent) {
            return prev.includes(date) ? prev : [...prev, date];
          }
          return prev.filter((item) => item !== date);
        });
        setSaveStatus("saved");
      } catch {
        setSaveStatus("error");
      }
    },
    [],
  );

  const updateEntry = useCallback(
    (field: keyof JournalEntry, value: string) => {
      setEntries((prev) => {
        const existing = prev[key] ?? { title: "", content: "" };
        const nextEntry = {
          title: field === "title" ? value : existing.title,
          content: field === "content" ? value : existing.content,
        };

        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        saveTimerRef.current = setTimeout(() => {
          persistEntry(key, nextEntry);
        }, 500);

        return { ...prev, [key]: nextEntry };
      });
    },
    [key, persistEntry],
  );

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f4f0e8] text-stone-900">
      <header className="border-b border-stone-200/80 bg-[#faf7f2]/90 px-6 py-5 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="font-serif text-2xl tracking-tight text-stone-900">
              Journal
            </h1>
            <p className="mt-0.5 text-sm text-stone-500">
              Pick a day, write your thoughts
            </p>
          </div>
          <AuthHeader />
        </div>
      </header>

      <main className="mx-auto max-w-6xl p-6">
        <div className="grid min-h-[calc(100vh-8.5rem)] grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="rounded-2xl border border-stone-200/80 bg-[#faf7f2] p-5 shadow-sm">
            <Calendar
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              viewMonth={viewMonth}
              onViewMonthChange={setViewMonth}
              entryDates={entryDates}
              loading={loadingMonth}
            />
          </aside>

          <section className="rounded-2xl border border-stone-200/80 bg-[#fffdf9] p-6 shadow-sm md:p-8">
            <JournalEditor
              selectedDate={selectedDate}
              title={currentEntry.title}
              content={currentEntry.content}
              onTitleChange={(value) => updateEntry("title", value)}
              onContentChange={(value) => updateEntry("content", value)}
              saveStatus={saveStatus}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
