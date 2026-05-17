import { NextRequest, NextResponse } from "next/server";

/**
 * Demo Nagad checkout page
 * In production, Nagad would redirect to their secure payment gateway
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const paymentId = searchParams.get("paymentId");
  const amount = searchParams.get("amount");
  const phone = searchParams.get("phone");
  const orderId = searchParams.get("orderId");

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Nagad Payment Demo</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f5f5f5; }
        .container { max-width: 400px; margin: 60px auto; background: white; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); padding: 40px; }
        h1 { font-size: 24px; font-weight: 800; margin-bottom: 8px; }
        .subtitle { color: #666; margin-bottom: 32px; }
        .amount { font-size: 36px; font-weight: 800; color: #1f2937; margin: 24px 0; }
        .detail { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eee; color: #666; font-size: 14px; }
        .detail strong { color: #111; }
        .input-group { margin: 24px 0; }
        label { display: block; font-size: 12px; font-weight: 600; text-transform: uppercase; color: #999; margin-bottom: 8px; letter-spacing: 0.05em; }
        input { width: 100%; padding: 11px 14px; border: 1px solid #ddd; border-radius: 8px; font-size: 14px; font-family: inherit; }
        input:focus { outline: none; border-color: #7c5cfc; }
        .button-group { display: flex; gap: 12px; margin-top: 32px; }
        button { flex: 1; padding: 12px 16px; border-radius: 8px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; font-family: inherit; }
        .btn-pay { background: linear-gradient(135deg, #7c5cfc, #a855f7); color: white; }
        .btn-cancel { background: #f0f0f0; color: #666; }
        .btn-pay:hover { opacity: 0.9; }
        .warning { background: #fef3c7; border: 1px solid #fcd34d; color: #92400e; padding: 12px 14px; border-radius: 8px; margin-bottom: 24px; font-size: 13px; }
        .success { background: #dcfce7; color: #166534; padding: 16px; border-radius: 8px; text-align: center; margin-top: 16px; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Nagad Payment</h1>
        <p class="subtitle">Complete your purchase</p>
        
        <div class="warning">
          <strong>Demo Mode:</strong> This is a demo payment gateway. Click "Confirm Payment" to simulate a successful transaction.
        </div>

        <div class="amount">৳${amount}</div>

        <div class="detail">
          <span>Phone:</span>
          <strong>${phone}</strong>
        </div>
        <div class="detail">
          <span>Order ID:</span>
          <strong>${orderId}</strong>
        </div>

        <div class="input-group">
          <label>Nagad OTP (Demo: any 6 digits)</label>
          <input type="text" id="otp" placeholder="Enter OTP" maxlength="6" pattern="[0-9]{6}" />
        </div>

        <div class="button-group">
          <button class="btn-cancel" onclick="window.close()">Cancel</button>
          <button class="btn-pay" onclick="confirmPayment()">Confirm Payment</button>
        </div>

        <div id="loading" style="display: none; text-align: center; margin-top: 16px; color: #666;">
          Processing...
        </div>
      </div>

      <script>
        function confirmPayment() {
          const otp = document.getElementById('otp').value;
          if (otp.length !== 6 || !/^[0-9]{6}$/.test(otp)) {
            alert('Please enter a valid 6-digit OTP');
            return;
          }
          
          document.getElementById('loading').style.display = 'block';
          
          // Simulate payment processing
          setTimeout(() => {
            // Post message to parent window with payment result
            const paymentData = {
              type: 'NAGAD_PAYMENT_SUCCESS',
              paymentId: '${paymentId}',
              amount: ${amount},
              phone: '${phone}',
              orderId: '${orderId}',
              transactionId: 'nagad_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9)
            };
            
            window.opener.postMessage(paymentData, window.location.origin);
            window.close();
          }, 1500);
        }

        // Enter key to submit
        document.getElementById('otp').addEventListener('keypress', (e) => {
          if (e.key === 'Enter') confirmPayment();
        });
      </script>
    </body>
    </html>
  `;

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
