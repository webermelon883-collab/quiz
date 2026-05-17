import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const PURCHASES_PATH = path.join(process.cwd(), "data", "purchases.json");

interface Purchase {
  id: string;
  deviceId: string;
  packageId: string;
  amount: number;
  transactionId: string;
  status: "pending" | "completed" | "failed";
  purchasedAt: string;
  expiresAt: string;
}

function readPurchases(): Purchase[] {
  try {
    const data = fs.readFileSync(PURCHASES_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writePurchases(purchases: Purchase[]) {
  fs.writeFileSync(PURCHASES_PATH, JSON.stringify(purchases, null, 2));
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const deviceId = searchParams.get("deviceId");

  if (!deviceId) {
    return NextResponse.json({ error: "deviceId required" }, { status: 400 });
  }

  const purchases = readPurchases();
  const activePurchases = purchases.filter(
    (p) =>
      p.deviceId === deviceId &&
      p.status === "completed" &&
      new Date(p.expiresAt) > new Date()
  );

  return NextResponse.json(activePurchases);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { deviceId, packageId, amount, transactionId } = body;

  if (!deviceId || !packageId || !amount || !transactionId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const purchases = readPurchases();
  const durationDays = parseInt(packageId.split("_")[1]) || 7;
  const purchasedAt = new Date();
  const expiresAt = new Date(purchasedAt.getTime() + durationDays * 24 * 60 * 60 * 1000);

  const newPurchase: Purchase = {
    id: `purch_${Date.now()}`,
    deviceId,
    packageId,
    amount,
    transactionId,
    status: "completed",
    purchasedAt: purchasedAt.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  purchases.push(newPurchase);
  writePurchases(purchases);

  return NextResponse.json(newPurchase, { status: 201 });
}
