// OTP email sending via Resend HTTP API (no SDK dependency).
// Env: RESEND_API_KEY (required to actually send), EMAIL_FROM (optional,
// default "NutriHerd <onboarding@resend.dev>" — Resend ka test sender,
// sirf apne Resend account wale email par bhejta hai jab tak domain verify
// na ho. Production ke liye apna domain Resend mein verify karke
// EMAIL_FROM="NutriHerd <noreply@yourdomain.com>" set karo.)

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function otpEmailHtml({ name, code }) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f5f5f4;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:480px;margin:32px auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e7e5e4;">
      <div style="background:#0b2e1f;padding:24px 32px;">
        <span style="display:inline-block;background:#f97316;color:#ffffff;font-weight:bold;border-radius:999px;padding:4px 10px;font-size:13px;">NH</span>
        <span style="color:#ffffff;font-size:20px;font-weight:bold;margin-left:8px;">NutriHerd</span>
      </div>
      <div style="padding:32px;">
        <h1 style="margin:0 0 8px;font-size:20px;color:#1c1917;">Verify your email</h1>
        <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#57534e;">
          Assalam-o-Alaikum ${name || "Farmer"}, use this code to verify your
          NutriHerd account. It expires in 10 minutes.
        </p>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;text-align:center;">
          <span style="font-size:36px;font-weight:bold;letter-spacing:10px;color:#065f46;">${code}</span>
        </div>
        <p style="margin:20px 0 0;font-size:14px;line-height:1.6;color:#57534e;">
          اپنا ای میل تصدیق کرنے کے لیے یہ کوڈ استعمال کریں۔ یہ کوڈ 10 منٹ میں ختم ہو جائے گا۔
        </p>
        <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#a8a29e;">
          If you did not create a NutriHerd account, ignore this email.
          Never share this code with anyone.
        </p>
      </div>
    </div>
  </body>
</html>`;
}

function otpEmailText({ name, code }) {
  return [
    `Assalam-o-Alaikum ${name || "Farmer"},`,
    "",
    `Your NutriHerd verification code is: ${code}`,
    "It expires in 10 minutes.",
    "",
    "اپنا ای میل تصدیق کرنے کے لیے یہ کوڈ استعمال کریں۔ یہ کوڈ 10 منٹ میں ختم ہو جائے گا۔",
    "",
    "If you did not create a NutriHerd account, ignore this email.",
  ].join("\n");
}

// Returns { sent, configured } — kabhi throw nahi karta, taake register
// flow email failure par account creation na roke.
export async function sendOtpEmail({ to, name, code }) {
  if (!isEmailConfigured()) {
    // Local dev mein code console par dikha do taake test ho sake.
    // Production mein OTP kabhi log nahi hota.
    if (process.env.NODE_ENV !== "production") {
      console.log(`[dev] NutriHerd OTP for ${to}: ${code}`);
    }
    return { sent: false, configured: false };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || "NutriHerd <onboarding@resend.dev>",
        to: [to],
        subject: `${code} is your NutriHerd verification code`,
        html: otpEmailHtml({ name, code }),
        text: otpEmailText({ name, code }),
      }),
    });
    if (!res.ok) {
      console.error("Resend OTP email failed with status", res.status);
      return { sent: false, configured: true };
    }
    return { sent: true, configured: true };
  } catch (error) {
    console.error("Resend OTP email error:", error?.message || error);
    return { sent: false, configured: true };
  }
}
