import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const DATA_PATH = path.join(process.cwd(), "data", "questions.json");

function readQuestions() {
  try {
    const data = fs.readFileSync(DATA_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeQuestions(questions: unknown[]) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(questions, null, 2));
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const questions = readQuestions();
  const filtered = questions.filter((q: { id: string }) => q.id !== id);

  if (filtered.length === questions.length) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  writeQuestions(filtered);
  return NextResponse.json({ success: true });
}
