import { NextRequest, NextResponse } from "next/server";

export const packages = [
  {
    id: "pkg_7",
    name: "7-Day Basic",
    duration: 7,
    price: 99,
    features: ["Unlimited Questions", "Take Exams", "View Explanations"],
    color: "#3b82f6",
  },
  {
    id: "pkg_15",
    name: "15-Day Standard",
    duration: 15,
    price: 199,
    features: ["Unlimited Questions", "Take Exams", "View Explanations", "Export as PDF"],
    color: "#8b5cf6",
    popular: true,
  },
  {
    id: "pkg_30",
    name: "30-Day Premium",
    duration: 30,
    price: 349,
    features: ["Unlimited Questions", "Take Exams", "View Explanations", "Export as PDF", "Question Analytics"],
    color: "#ec4899",
  },
];

export async function GET() {
  return NextResponse.json(packages);
}
