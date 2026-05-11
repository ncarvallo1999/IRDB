"use server"

import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"

export interface Investor {
  id: string
  name: string
  email: string
  amount: number
  total_tokens: number | null
  token_value: number | null
  portfolio: string | null
  magic_token: string
  is_setup_complete: boolean
  password_hash: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface InvestorPublic {
  id: string
  name: string
  email: string
  amount: number
  totalTokens: number | null
  tokenValue: number | null
  portfolio: string | null
  token: string
  isSetupComplete: boolean
  avatarUrl: string | null
}

function toPublic(inv: Investor): InvestorPublic {
  return {
    id: inv.id,
    name: inv.name,
    email: inv.email,
    amount: inv.amount,
    totalTokens: inv.total_tokens,
    tokenValue: inv.token_value,
    portfolio: inv.portfolio,
    token: inv.magic_token,
    isSetupComplete: inv.is_setup_complete,
    avatarUrl: inv.avatar_url,
  }
}

// Get all investors (admin)
export async function getInvestors(): Promise<InvestorPublic[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("investors")
    .select("*")
    .order("name", { ascending: true })

  if (error) {
    console.error("Error fetching investors:", error)
    return []
  }

  return (data || []).map(toPublic)
}

// Find investor by magic token
export async function findInvestorByToken(token: string): Promise<InvestorPublic | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("investors")
    .select("*")
    .eq("magic_token", token)
    .single()

  if (error || !data) {
    return null
  }

  return toPublic(data)
}

// Find investor by email
export async function findInvestorByEmail(email: string): Promise<InvestorPublic | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("investors")
    .select("*")
    .ilike("email", email)
    .single()

  if (error || !data) {
    return null
  }

  return toPublic(data)
}

// Get investor magic token (for resending link)
export async function getInvestorMagicToken(
  id: string
): Promise<{ success: boolean; magicToken?: string; error?: string }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("investors")
    .select("magic_token")
    .eq("id", id)
    .single()

  if (error || !data) {
    return { success: false, error: "Investor not found" }
  }

  return { success: true, magicToken: data.magic_token }
}

// Complete account setup (set password)
export async function completeSetup(
  token: string,
  password: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  // Hash the password
  const passwordHash = await bcrypt.hash(password, 10)
  
  const { error } = await supabase
    .from("investors")
    .update({
      password_hash: passwordHash,
      is_setup_complete: true,
      updated_at: new Date().toISOString(),
    })
    .eq("magic_token", token)

  if (error) {
    console.error("Error completing setup:", error)
    return { success: false, error: "Failed to complete setup" }
  }

  return { success: true }
}

// Verify password for email login
export async function verifyPassword(
  email: string,
  password: string
): Promise<{ success: boolean; investor?: InvestorPublic; error?: string }> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("investors")
    .select("*")
    .ilike("email", email)
    .single()

  if (error || !data) {
    return { success: false, error: "Invalid email or password" }
  }

  if (!data.is_setup_complete || !data.password_hash) {
    return { success: false, error: "Account not set up. Use your magic link." }
  }

  const isValid = await bcrypt.compare(password, data.password_hash)
  if (!isValid) {
    return { success: false, error: "Invalid email or password" }
  }

  return { success: true, investor: toPublic(data) }
}

// Generate a unique magic token
function generateToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let result = "inv-"
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// Add a single investor
export async function addInvestor(investor: {
  name: string
  email: string
  amount: number
  totalTokens?: number
  tokenValue?: number
  portfolio?: string | null
}): Promise<{ success: boolean; investor?: InvestorPublic; error?: string }> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("investors")
    .insert({
      name: investor.name,
      email: investor.email,
      amount: investor.amount,
      total_tokens: investor.totalTokens || null,
      token_value: investor.tokenValue || null,
      portfolio: investor.portfolio || null,
      magic_token: generateToken(),
      is_setup_complete: false,
    })
    .select()
    .single()

  if (error) {
    console.error("Error adding investor:", error)
    return { success: false, error: error.message }
  }

  return { success: true, investor: toPublic(data) }
}

// Upsert investors (bulk import with deduplication)
export async function upsertInvestors(
  investors: Array<{
    name: string
    email: string
    amount: number
    totalTokens?: number
    tokenValue?: number
    portfolio?: string
  }>
): Promise<{ added: number; updated: number; errors: string[]; investorIds: Record<string, string> }> {
  const supabase = await createClient()
  let added = 0
  let updated = 0
  const errors: string[] = []
  const investorIds: Record<string, string> = {} // email → id

  for (const inv of investors) {
    // Check if investor exists
    const { data: existing } = await supabase
      .from("investors")
      .select("id")
      .ilike("email", inv.email)
      .single()

    if (existing) {
      // Update existing
      const { error } = await supabase
        .from("investors")
        .update({
          name: inv.name,
          amount: inv.amount,
          total_tokens: inv.totalTokens || null,
          token_value: inv.tokenValue || null,
          portfolio: inv.portfolio || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)

      if (error) {
        errors.push(`Failed to update ${inv.email}: ${error.message}`)
      } else {
        updated++
        investorIds[inv.email.toLowerCase()] = existing.id
      }
    } else {
      // Insert new
      const { data: newInvestor, error } = await supabase.from("investors").insert({
        name: inv.name,
        email: inv.email,
        amount: inv.amount,
        total_tokens: inv.totalTokens || null,
        token_value: inv.tokenValue || null,
        portfolio: inv.portfolio || null,
        magic_token: generateToken(),
        is_setup_complete: false,
      }).select("id").single()

      if (error) {
        errors.push(`Failed to add ${inv.email}: ${error.message}`)
      } else {
        added++
        if (newInvestor) investorIds[inv.email.toLowerCase()] = newInvestor.id
      }
    }
  }

  return { added, updated, errors, investorIds }
}

// Update an investor
export async function updateInvestor(
  id: string,
  updates: {
    name?: string
    email?: string
    amount?: number
    totalTokens?: number | null
    tokenValue?: number | null
    portfolio?: string | null
    isSetupComplete?: boolean
  }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const dbUpdates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  }
  
  if (updates.name !== undefined) dbUpdates.name = updates.name
  if (updates.email !== undefined) dbUpdates.email = updates.email
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount
  if (updates.totalTokens !== undefined) dbUpdates.total_tokens = updates.totalTokens
  if (updates.tokenValue !== undefined) dbUpdates.token_value = updates.tokenValue
  if (updates.portfolio !== undefined) dbUpdates.portfolio = updates.portfolio
  if (updates.isSetupComplete !== undefined) dbUpdates.is_setup_complete = updates.isSetupComplete

  const { error } = await supabase
    .from("investors")
    .update(dbUpdates)
    .eq("id", id)

  if (error) {
    console.error("Error updating investor:", error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Reset investor password (admin)
export async function resetInvestorPassword(
  id: string,
  newPassword: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  const passwordHash = await bcrypt.hash(newPassword, 10)
  
  const { error } = await supabase
    .from("investors")
    .update({
      password_hash: passwordHash,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Reset investor access (revoke setup, regenerate token)
export async function resetInvestorAccess(
  id: string
): Promise<{ success: boolean; newToken?: string; error?: string }> {
  const supabase = await createClient()
  const newToken = generateToken()
  
  const { error } = await supabase
    .from("investors")
    .update({
      magic_token: newToken,
      is_setup_complete: false,
      password_hash: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, newToken }
}

// Delete an investor
export async function deleteInvestor(id: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  console.log("[v0] Deleting investor with id:", id)
  
  const { data, error } = await supabase
    .from("investors")
    .delete()
    .eq("id", id)
    .select()

  console.log("[v0] Delete result - data:", data, "error:", error)

  if (error) {
    console.error("[v0] Delete error:", error)
    return { success: false, error: error.message }
  }

  if (!data || data.length === 0) {
    console.error("[v0] No rows deleted - investor may not exist or RLS blocking")
    return { success: false, error: "No investor found with that ID" }
  }

  return { success: true }
}

// Bulk delete investors
export async function deleteInvestors(ids: string[]): Promise<{ success: boolean; deleted: number; error?: string }> {
  if (ids.length === 0) return { success: true, deleted: 0 }
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("investors")
    .delete()
    .in("id", ids)
    .select("id")

  if (error) {
    console.error("[v0] Bulk delete error:", error)
    return { success: false, deleted: 0, error: error.message }
  }

  return { success: true, deleted: data?.length || 0 }
}

// Request password reset (sends email to investor)
export async function requestPasswordReset(
  email: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from("investors")
    .select("id, name, email, magic_token")
    .ilike("email", email)
    .single()

  if (error || !data) {
    // Don't reveal if email exists or not for security
    return { success: true }
  }

  // Import email function dynamically to avoid circular deps
  const { sendPasswordResetEmail } = await import("@/lib/email")
  
  const result = await sendPasswordResetEmail({
    to: data.email,
    name: data.name,
    magicToken: data.magic_token,
  })

  if (!result.success) {
    return { success: false, error: "Failed to send reset email" }
  }

  return { success: true }
}

// Get company stats
export async function getCompanyStats(): Promise<{
  totalInvestors: number
  totalCommitted: number
  activeInvestors: number
  pendingSetup: number
}> {
  const supabase = await createClient()
  
  const { data } = await supabase.from("investors").select("amount, is_setup_complete")

  if (!data) {
    return { totalInvestors: 0, totalCommitted: 0, activeInvestors: 0, pendingSetup: 0 }
  }

  return {
    totalInvestors: data.length,
    totalCommitted: data.reduce((sum, inv) => sum + (inv.amount || 0), 0),
    activeInvestors: data.filter((inv) => inv.is_setup_complete).length,
    pendingSetup: data.filter((inv) => !inv.is_setup_complete).length,
  }
}
