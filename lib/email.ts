"use server"

import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL
  || (process.env.NEXT_PUBLIC_VERCEL_URL
    ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://www.irtrueio.io")

const LOGO_URL = "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/EB6201A9-2520-4AB8-A9C7-A3E5B73B4A5C-6mR9UG9zs8w7mfpNYDA4f0QzHmPK5d.png"

// ============================================
// SHARED EMAIL WRAPPER
// ============================================
function emailWrapper(content: string, maxWidth = 520): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; background-color: #f8f8f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="min-width: 100%; background-color: #f8f8f8;">
    <tr>
      <td align="center" style="padding: 48px 24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: ${maxWidth}px; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <!-- Logo Header -->
          <tr>
            <td style="padding: 40px 40px 24px; text-align: center;">
              <img src="${LOGO_URL}" alt="TRUE I/O" width="140" style="display: block; margin: 0 auto;">
            </td>
          </tr>
          ${content}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `
}

function signatureBlock(): string {
  return `
          <!-- Signature -->
          <tr>
            <td style="padding: 0 40px 32px; border-top: 1px solid #e5e5e5;">
              <p style="margin: 24px 0 0; font-size: 14px; line-height: 1.6; color: #1a1a1a;">
                &mdash;<br>
                Thomas<br>
                <a href="mailto:thomas@trueio.io" style="color: #0f2b46; text-decoration: none;">thomas@trueio.io</a><br>
                <span style="color: #64748b;">TRUE I/O Investor Relations</span>
              </p>
              <p style="margin: 20px 0 0; font-size: 12px; line-height: 1.6; color: #94a3b8;">
                P.S. Replies to this email are not monitored. For any questions or support, please reach Thomas directly at <a href="mailto:thomas@trueio.io" style="color: #64748b;">thomas@trueio.io</a>
              </p>
            </td>
          </tr>
  `
}

function ctaButton(href: string, label: string): string {
  return `
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td align="center">
                    <a href="${href}" style="display: inline-block; padding: 16px 40px; background-color: #0f2b46; color: #ffffff; font-size: 15px; font-weight: 500; text-decoration: none; border-radius: 8px;">
                      ${label}
                    </a>
                  </td>
                </tr>
              </table>
  `
}

// ============================================
// WELCOME EMAIL - First time investor invite
// ============================================
function getWelcomeEmailHtml(firstName: string, magicLink: string): string {
  return emailWrapper(`
          <tr>
            <td style="padding: 0 40px 32px;">
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Hello ${firstName},
              </p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Something important has changed &mdash; and we think you'll appreciate it.
              </p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Your TRUE I/O investor portal, previously at invest.dealbox.vc, now lives at <strong>irtrueio.io</strong>. A cleaner address. A better experience. Built around you.
              </p>
              <p style="margin: 0 0 28px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                To access your portal, click the link below. You'll be prompted to set a new password &mdash; it takes less than a minute.
              </p>
              ${ctaButton(magicLink, "Access Your Portal &rarr;")}
              <p style="margin: 28px 0 0; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Thank you for your continued support. It means everything.
              </p>
            </td>
          </tr>
          ${signatureBlock()}
  `)
}

function getWelcomeEmailText(firstName: string, magicLink: string): string {
  return `Hello ${firstName},

Something important has changed — and we think you'll appreciate it.

Your TRUE I/O investor portal, previously at invest.dealbox.vc, now lives at irtrueio.io. A cleaner address. A better experience. Built around you.

To access your portal, click the link below. You'll be prompted to set a new password — it takes less than a minute.

Access Your Portal: ${magicLink}

Thank you for your continued support. It means everything.

—
Thomas
thomas@trueio.io
TRUE I/O Investor Relations

P.S. Replies to this email are not monitored. For any questions or support, please reach Thomas directly at thomas@trueio.io`
}

// ============================================
// RECOVERY EMAIL - When they request their link
// ============================================
function getRecoveryEmailHtml(firstName: string, magicLink: string): string {
  return emailWrapper(`
          <tr>
            <td style="padding: 0 36px 36px;">
              <h1 style="margin: 0 0 8px; font-size: 18px; font-weight: 500; color: #0f2b46; text-align: center;">
                Here's Your Access Link
              </h1>
              <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #64748b; text-align: center;">
                Hi ${firstName}, you requested access to your investor portal. Click the button below to sign in.
              </p>
              ${ctaButton(magicLink, "Access Portal")}
              <p style="margin: 24px 0 0; font-size: 12px; line-height: 1.5; color: #94a3b8; text-align: center;">
                Didn't request this? You can safely ignore this email.<br>
                Your account remains secure.
              </p>
            </td>
          </tr>
  `, 420)
}

function getRecoveryEmailText(firstName: string, magicLink: string): string {
  return `Here's Your Access Link

Hi ${firstName}, you requested access to your investor portal. Click the link below to sign in.

Access Portal: ${magicLink}

Didn't request this? You can safely ignore this email. Your account remains secure.`
}

// ============================================
// PASSWORD RESET EMAIL
// ============================================
function getPasswordResetEmailHtml(firstName: string, resetLink: string): string {
  return emailWrapper(`
          <tr>
            <td style="padding: 0 40px 32px;">
              <h1 style="margin: 0 0 8px; font-size: 20px; font-weight: 600; color: #0f2b46; text-align: center;">
                Password Reset Request
              </h1>
              <p style="margin: 0 0 24px; font-size: 15px; line-height: 1.6; color: #64748b; text-align: center;">
                Hi ${firstName}, we received a request to reset your password. Click the button below to set a new password.
              </p>
              ${ctaButton(resetLink, "Reset Password")}
              <p style="margin: 28px 0 0; font-size: 13px; line-height: 1.6; color: #94a3b8; text-align: center;">
                This link will expire in 24 hours. If you didn't request this, you can safely ignore this email.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 20px 40px; border-top: 1px solid #e5e5e5;">
              <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #94a3b8; text-align: center;">
                TRUE I/O Investor Relations<br>
                <a href="mailto:thomas@trueio.io" style="color: #64748b;">thomas@trueio.io</a>
              </p>
            </td>
          </tr>
  `, 480)
}

function getPasswordResetEmailText(firstName: string, resetLink: string): string {
  return `Password Reset Request

Hi ${firstName}, we received a request to reset your password.

Click here to reset your password: ${resetLink}

This link will expire in 24 hours. If you didn't request this, you can safely ignore this email.

TRUE I/O Investor Relations
thomas@trueio.io`
}

// ============================================
// ACCOUNT CHANGES NOTIFICATION EMAIL
// ============================================
function getAccountChangesEmailHtml(firstName: string, portalLink: string): string {
  return emailWrapper(`
          <tr>
            <td style="padding: 0 40px 32px;">
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Hello ${firstName},
              </p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Changes have been made to your investor dashboard. Your account details have been updated to ensure everything stays accurate and up to date.
              </p>
              <p style="margin: 0 0 28px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Log in to review what's changed &mdash; it only takes a moment.
              </p>
              ${ctaButton(portalLink, "View Your Dashboard &rarr;")}
              <p style="margin: 28px 0 0; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Thank you for your continued support.
              </p>
            </td>
          </tr>
          ${signatureBlock()}
  `)
}

function getAccountChangesEmailText(firstName: string, portalLink: string): string {
  return `Hello ${firstName},

Changes have been made to your investor dashboard. Your account details have been updated to ensure everything stays accurate and up to date.

Log in to review what's changed — it only takes a moment.

View Your Dashboard: ${portalLink}

Thank you for your continued support.

—
Thomas
thomas@trueio.io
TRUE I/O Investor Relations

P.S. Replies to this email are not monitored. For any questions or support, please reach Thomas directly at thomas@trueio.io`
}

// ============================================
// NEW UPDATE NOTIFICATION EMAIL
// ============================================
function getNewUpdateEmailHtml(firstName: string, updateTitle: string, portalLink: string): string {
  return emailWrapper(`
          <tr>
            <td style="padding: 0 40px 32px;">
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Hello ${firstName},
              </p>
              <p style="margin: 0 0 16px; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                A new update is available in your TRUE I/O investor dashboard:
              </p>
              <p style="margin: 0 0 28px; font-size: 17px; font-weight: 600; line-height: 1.5; color: #0f2b46;">
                &ldquo;${updateTitle}&rdquo;
              </p>
              ${ctaButton(portalLink, "Read Update &rarr;")}
              <p style="margin: 28px 0 0; font-size: 15px; line-height: 1.7; color: #1a1a1a;">
                Thank you for your continued support.
              </p>
            </td>
          </tr>
          ${signatureBlock()}
  `)
}

function getNewUpdateEmailText(firstName: string, updateTitle: string, portalLink: string): string {
  return `Hello ${firstName},

A new update is available in your TRUE I/O investor dashboard:

"${updateTitle}"

Read Update: ${portalLink}

Thank you for your continued support.

—
Thomas
thomas@trueio.io
TRUE I/O Investor Relations

P.S. Replies to this email are not monitored. For any questions or support, please reach Thomas directly at thomas@trueio.io`
}

// ============================================
// MAIN SEND FUNCTIONS
// ============================================

interface SendMagicLinkParams {
  to: string
  name: string
  magicToken: string
  type?: "welcome" | "recovery"
}

export async function sendMagicLinkEmail({
  to,
  name,
  magicToken,
  type = "recovery"
}: SendMagicLinkParams) {
  const magicLink = `${BASE_URL}?token=${magicToken}`
  const firstName = name.split(" ")[0]

  const isWelcome = type === "welcome"
  const subject = isWelcome
    ? "Your TRUE I/O Investor Portal Has Moved"
    : "Your TRUE I/O Portal Access Link"

  const html = isWelcome
    ? getWelcomeEmailHtml(firstName, magicLink)
    : getRecoveryEmailHtml(firstName, magicLink)

  const text = isWelcome
    ? getWelcomeEmailText(firstName, magicLink)
    : getRecoveryEmailText(firstName, magicLink)

  try {
    const { data, error } = await resend.emails.send({
      from: "TRUE I/O Investor Relations <ir@irtrueio.io>",
      to: [to],
      subject,
      html,
      text,
    })

    if (error) {
      console.error("[v0] Resend error:", error)
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error("[v0] Email send error:", error)
    return { success: false, error: "Failed to send email" }
  }
}

interface SendPasswordResetParams {
  to: string
  name: string
  magicToken: string
}

export async function sendPasswordResetEmail({
  to,
  name,
  magicToken
}: SendPasswordResetParams) {
  const resetLink = `${BASE_URL}/reset-password?token=${magicToken}`
  const firstName = name.split(" ")[0]

  try {
    const { data, error } = await resend.emails.send({
      from: "TRUE I/O Investor Relations <ir@irtrueio.io>",
      to: [to],
      subject: "Reset Your TRUE I/O Portal Password",
      html: getPasswordResetEmailHtml(firstName, resetLink),
      text: getPasswordResetEmailText(firstName, resetLink),
    })

    if (error) {
      console.error("[v0] Resend error:", error)
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error("[v0] Email send error:", error)
    return { success: false, error: "Failed to send email" }
  }
}

// Send notification when admin edits an active investor's details
export async function sendAccountChangesEmail({
  to,
  name,
  magicToken,
}: {
  to: string
  name: string
  magicToken: string
}) {
  const portalLink = `${BASE_URL}?token=${magicToken}`
  const firstName = name.split(" ")[0]

  try {
    const { data, error } = await resend.emails.send({
      from: "TRUE I/O Investor Relations <ir@irtrueio.io>",
      to: [to],
      subject: "Changes Have Been Made to Your Investor Dashboard",
      html: getAccountChangesEmailHtml(firstName, portalLink),
      text: getAccountChangesEmailText(firstName, portalLink),
    })

    if (error) {
      console.error("[v0] Resend error:", error)
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error("[v0] Email send error:", error)
    return { success: false, error: "Failed to send email" }
  }
}

// Send notification when a new update is published
export async function sendNewUpdateEmail({
  to,
  name,
  magicToken,
  updateTitle,
}: {
  to: string
  name: string
  magicToken: string
  updateTitle: string
}) {
  const portalLink = `${BASE_URL}?token=${magicToken}`
  const firstName = name.split(" ")[0]

  try {
    const { data, error } = await resend.emails.send({
      from: "TRUE I/O Investor Relations <ir@irtrueio.io>",
      to: [to],
      subject: "New Update Available in Your TRUE I/O Investor Dashboard",
      html: getNewUpdateEmailHtml(firstName, updateTitle, portalLink),
      text: getNewUpdateEmailText(firstName, updateTitle, portalLink),
    })

    if (error) {
      console.error("[v0] Resend error:", error)
      return { success: false, error: error.message }
    }

    return { success: true, messageId: data?.id }
  } catch (error) {
    console.error("[v0] Email send error:", error)
    return { success: false, error: "Failed to send email" }
  }
}

// Helper: get all active investors (for bulk notification)
export async function getActiveInvestorsForEmail(): Promise<
  Array<{ email: string; name: string; magic_token: string }>
> {
  // Dynamic import to avoid circular dependency
  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("investors")
    .select("email, name, magic_token, is_setup_complete")
    .eq("is_setup_complete", true)

  if (error) {
    console.error("[v0] Error fetching active investors:", error)
    return []
  }

  return data || []
}
