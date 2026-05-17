import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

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

export async function GET() {
  const questions = readQuestions();
  return NextResponse.json(questions);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { question, options, correctIndex, explanation, category } = body;

  if (!question || !options || options.length !== 4 || correctIndex === undefined || !explanation) {
    return NextResponse.json({ error: "Invalid question data" }, { status: 400 });
  }

  const questions = readQuestions();
  const newQuestion = {
    id: uuidv4(),
    question,
    options,
    correctIndex,
    explanation,
    category: category || "General",
    createdAt: new Date().toISOString(),
  };

  questions.push(newQuestion);
  writeQuestions(questions);

  return NextResponse.json(newQuestion, { status: 201 });
}
