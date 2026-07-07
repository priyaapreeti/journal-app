export const runtime = "nodejs";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { monthRange } from "@/lib/date";
import { JournalEntry } from "@/models/JournalEntry";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const year = Number(searchParams.get("year"));
  const month = Number(searchParams.get("month"));

  if (!year || !month || month < 1 || month > 12) {
    return NextResponse.json(
      { error: "Valid year and month are required." },
      { status: 400 },
    );
  }

  const { start, end } = monthRange(year, month);

  await connectDB();

  const entries = await JournalEntry.find({
    userId: session.user.id,
    date: { $gte: start, $lte: end },
    $or: [{ title: { $ne: "" } }, { content: { $ne: "" } }],
  })
    .select("date title content")
    .lean();

  return NextResponse.json({
    dates: entries.map((entry) => entry.date),
    entries: Object.fromEntries(
      entries.map((entry) => [
        entry.date,
        { title: entry.title ?? "", content: entry.content ?? "" },
      ]),
    ),
  });
}
