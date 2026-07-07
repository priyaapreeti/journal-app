import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { isValidDateKey } from "@/lib/date";
import { JournalEntry } from "@/models/JournalEntry";

type RouteContext = {
  params: Promise<{ date: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date } = await context.params;
  if (!isValidDateKey(date)) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  await connectDB();

  const entry = await JournalEntry.findOne({
    userId: session.user.id,
    date,
  }).lean();

  return NextResponse.json({
    title: entry?.title ?? "",
    content: entry?.content ?? "",
  });
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { date } = await context.params;
  if (!isValidDateKey(date)) {
    return NextResponse.json({ error: "Invalid date." }, { status: 400 });
  }

  const body = (await request.json()) as {
    title?: string;
    content?: string;
  };

  const title = body.title ?? "";
  const content = body.content ?? "";

  await connectDB();

  if (!title.trim() && !content.trim()) {
    await JournalEntry.deleteOne({ userId: session.user.id, date });
    return NextResponse.json({ title: "", content: "" });
  }

  const entry = await JournalEntry.findOneAndUpdate(
    { userId: session.user.id, date },
    { title, content },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  ).lean();

  return NextResponse.json({
    title: entry?.title ?? "",
    content: entry?.content ?? "",
  });
}
