"use client";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type CalendarProps = {
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  viewMonth: Date;
  onViewMonthChange: (date: Date) => void;
  entryDates: string[];
  loading?: boolean;
};

export default function Calendar({
  selectedDate,
  onSelectDate,
  viewMonth,
  onViewMonthChange,
  entryDates,
  loading = false,
}: CalendarProps) {
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const today = new Date();
  const entryDateSet = new Set(entryDates);

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const monthLabel = viewMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const prevMonth = () => {
    onViewMonthChange(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    onViewMonthChange(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    const now = new Date();
    onViewMonthChange(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(now);
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={prevMonth}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
        >
          ‹
        </button>
        <h2 className="text-sm font-semibold tracking-wide text-stone-800">
          {monthLabel}
        </h2>
        <button
          type="button"
          onClick={nextMonth}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-stone-500 transition hover:bg-stone-100 hover:text-stone-800"
        >
          ›
        </button>
      </div>

      <div className={`grid grid-cols-7 gap-1 text-center ${loading ? "opacity-60" : ""}`}>
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="py-1 text-[11px] font-medium uppercase tracking-wider text-stone-400"
          >
            {day}
          </div>
        ))}

        {cells.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />;
          }

          const cellDate = new Date(year, month, day);
          const cellKey = localDateKey(cellDate);
          const isSelected = isSameDay(cellDate, selectedDate);
          const isToday = isSameDay(cellDate, today);
          const hasEntry = entryDateSet.has(cellKey);

          return (
            <button
              key={day}
              type="button"
              onClick={() => onSelectDate(cellDate)}
              className={[
                "relative flex h-9 w-full items-center justify-center rounded-lg text-sm transition",
                isSelected
                  ? "bg-amber-700 font-medium text-white shadow-sm"
                  : isToday
                    ? "bg-amber-50 font-medium text-amber-900 ring-1 ring-amber-200"
                    : hasEntry
                      ? "bg-amber-100/80 font-medium text-amber-950 ring-1 ring-amber-200/70"
                      : "text-stone-700 hover:bg-stone-100",
              ].join(" ")}
            >
              {day}
              {hasEntry && !isSelected && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-amber-600" />
              )}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={goToToday}
        className="mt-1 w-full rounded-lg border border-stone-200 py-2 text-xs font-medium text-stone-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900"
      >
        Today
      </button>
    </div>
  );
}
