"use client";

import { useCallback, useEffect, useState } from "react";
import Calendar from "./components/Calendar";
import JournalEditor from "./components/JournalEditor";

type JournalEntry = {
  title: string;
  content: string;
};

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function loadEntries(): Record<string, JournalEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("journal-entries");
    return raw ? (JSON.parse(raw) as Record<string, JournalEntry>) : {};
  } catch {
    return {};
  }
}

export default function Home() {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [entries, setEntries] = useState<Record<string, JournalEntry>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setEntries(loadEntries());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem("journal-entries", JSON.stringify(entries));
  }, [entries, hydrated]);

  const key = dateKey(selectedDate);
  const currentEntry = entries[key] ?? { title: "", content: "" };

  const updateEntry = useCallback(
    (field: keyof JournalEntry, value: string) => {
      setEntries((prev) => ({
        ...prev,
        [key]: {
          title: field === "title" ? value : (prev[key]?.title ?? ""),
          content: field === "content" ? value : (prev[key]?.content ?? ""),
        },
      }));
    },
    [key],
  );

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
            />
          </aside>

          <section className="rounded-2xl border border-stone-200/80 bg-[#fffdf9] p-6 shadow-sm md:p-8">
            <JournalEditor
              selectedDate={selectedDate}
              title={currentEntry.title}
              content={currentEntry.content}
              onTitleChange={(value) => updateEntry("title", value)}
              onContentChange={(value) => updateEntry("content", value)}
            />
          </section>
        </div>
      </main>
    </div>
  );
}
