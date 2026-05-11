"use server"

import { sendNewUpdateEmail, getActiveInvestorsForEmail } from "@/lib/email"

interface ResendEmail {
  id: string
  from: string
  to: string[]
  created_at: string
  subject: string
  last_event?: string
}

interface ResendListResponse {
  object: string
  data: ResendEmail[]
  has_more?: boolean
}

const NEW_UPDATE_SUBJECT = "New Update Available in Your TRUE I/O Investor Dashboard"

/**
 * Fetch all emails sent via Resend matching a subject in the past N hours.
 * Uses cursor pagination to walk through results.
 */
export async function fetchSentEmails(
  subjectMatch: string = NEW_UPDATE_SUBJECT,
  sinceHours: number = 24
): Promise<{ success: boolean; emails: ResendEmail[]; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return { success: false, emails: [], error: "RESEND_API_KEY not configured" }
  }

  const cutoff = Date.now() - sinceHours * 60 * 60 * 1000
  const matched: ResendEmail[] = []
  let after: string | undefined = undefined
  let pages = 0
  const MAX_PAGES = 50 // safety limit (50 * 100 = 5000 emails max)

  try {
    while (pages < MAX_PAGES) {
      const url = new URL("https://api.resend.com/emails")
      url.searchParams.set("limit", "100")
      if (after) url.searchParams.set("after", after)

      const res = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      })

      if (!res.ok) {
        const errorText = await res.text()
        return {
          success: false,
          emails: matched,
          error: `Resend API error (${res.status}): ${errorText}`,
        }
      }

      const json = (await res.json()) as ResendListResponse
      const batch = json.data || []
      if (batch.length === 0) break

      let stoppedByTime = false
      for (const email of batch) {
        const sentAt = new Date(email.created_at).getTime()
        if (sentAt < cutoff) {
          stoppedByTime = true
          break
        }
        if (email.subject === subjectMatch) {
          matched.push(email)
        }
      }

      if (stoppedByTime) break
      if (!json.has_more || batch.length < 100) break

      // Cursor for next page
      after = batch[batch.length - 1].id
      pages++
    }

    return { success: true, emails: matched }
  } catch (error) {
    console.error("[recovery] fetchSentEmails error:", error)
    return {
      success: false,
      emails: matched,
      error: error instanceof Error ? error.message : "Failed to fetch emails",
    }
  }
}

/**
 * Compare sent emails against active investors to find who didn't receive the notification.
 */
export async function findMissedInvestors(
  subjectMatch: string = NEW_UPDATE_SUBJECT,
  sinceHours: number = 24
): Promise<{
  success: boolean
  totalActive: number
  totalSent: number
  sentEmails: string[]
  missedInvestors: Array<{ email: string; name: string; magic_token: string }>
  error?: string
}> {
  const [sentResult, activeInvestors] = await Promise.all([
    fetchSentEmails(subjectMatch, sinceHours),
    getActiveInvestorsForEmail(),
  ])

  if (!sentResult.success) {
    return {
      success: false,
      totalActive: activeInvestors.length,
      totalSent: 0,
      sentEmails: [],
      missedInvestors: [],
      error: sentResult.error,
    }
  }

  // Build set of recipients (lowercase for case-insensitive comparison)
  const sentSet = new Set<string>()
  for (const email of sentResult.emails) {
    for (const to of email.to) {
      sentSet.add(to.toLowerCase().trim())
    }
  }

  const missedInvestors = activeInvestors.filter(
    (inv) => !sentSet.has(inv.email.toLowerCase().trim())
  )

  return {
    success: true,
    totalActive: activeInvestors.length,
    totalSent: sentSet.size,
    sentEmails: Array.from(sentSet),
    missedInvestors,
  }
}

/**
 * Resend the notification to investors who missed it.
 */
export async function resendToMissedInvestors(
  updateTitle: string,
  missedInvestors: Array<{ email: string; name: string; magic_token: string }>
): Promise<{ sent: number; failed: number; errors: string[] }> {
  let sent = 0
  let failed = 0
  const errors: string[] = []

  for (const inv of missedInvestors) {
    try {
      const result = await sendNewUpdateEmail({
        to: inv.email,
        name: inv.name,
        magicToken: inv.magic_token,
        updateTitle,
      })
      if (result.success) {
        sent++
      } else {
        failed++
        errors.push(`${inv.email}: ${result.error}`)
      }
    } catch (error) {
      failed++
      errors.push(`${inv.email}: ${error instanceof Error ? error.message : "send failed"}`)
    }
  }

  return { sent, failed, errors }
}
