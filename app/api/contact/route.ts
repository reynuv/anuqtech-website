import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Resend sends the enquiry to us. Without its key nothing can be sent, so say so: the form then
    // offers the visitor our email address. Never log what they wrote (personal data).
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      console.error("Contact form: RESEND_API_KEY is not set, so the enquiry was not sent");
      return NextResponse.json({ error: "Email is not set up" }, { status: 503 });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "AnuQ Website <noreply@anuqtech.com>",
        to: ["hello@anuqtech.com"],
        reply_to: email,
        subject: `[AnuQ Website] ${subject || "New enquiry"} — from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\n${message}`,
      }),
    });

    if (!res.ok) {
      throw new Error("Resend API error");
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact route error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
