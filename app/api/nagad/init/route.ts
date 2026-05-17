import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

/**
 * Nagad Payment Integration
 * This is a demo implementation. For production, use actual Nagad API credentials.
 * Demo credentials:
 * - Merchant ID: TESTMERCHANT
 * - API Key: test_api_key
 */

const NAGAD_BASE_URL = "https://api.nagad.com.bd";
// For production, use real credentials
const MERCHANT_ID = process.env.NAGAD_MERCHANT_ID || "TESTMERCHANT";
const API_KEY = process.env.NAGAD_API_KEY || "test_api_key";

interface PaymentInitRequest {
  deviceId: string;
  packageId: string;
  amount: number;
  phoneNumber: string;
}

interface PaymentInitResponse {
  paymentId: string;
  checkoutUrl: string;
  orderId: string;
}

/**
 * In demo mode, generate a mock payment link and ID
 * For production, call actual Nagad API
 */
async function initializeNagadPayment(
  deviceId: string,
  packageId: string,
  amount: number,
  phoneNumber: string
): Promise<PaymentInitResponse> {
  // Generate unique order ID
  const orderId = `order_${Date.now()}_${deviceId.slice(0, 8)}`;
  const paymentId = `pay_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;

  // Demo mode: return a mock checkout URL
  const checkoutUrl = `/api/nagad/checkout?paymentId=${paymentId}&amount=${amount}&phone=${phoneNumber}&orderId=${orderId}`;

  return {
    paymentId,
    checkoutUrl,
    orderId,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { deviceId, packageId, amount, phoneNumber }: PaymentInitRequest = body;

    if (!deviceId || !packageId || !amount || !phoneNumber) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate phone number format (11 digits for Bangladesh)
    const phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(phoneNumber.replace(/\s+/g, ""))) {
      return NextResponse.json(
        { error: "Invalid phone number format (use 11 digits)" },
        { status: 400 }
      );
    }

    const paymentInit = await initializeNagadPayment(
      deviceId,
      packageId,
      amount,
      phoneNumber
    );

    return NextResponse.json(paymentInit, { status: 200 });
  } catch (error) {
    console.error("Payment init error:", error);
    return NextResponse.json(
      { error: "Payment initialization failed" },
      { status: 500 }
    );
  }
}
