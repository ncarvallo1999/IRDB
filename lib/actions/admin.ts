"use server"

import { createClient } from "@/lib/supabase/server"
import bcrypt from "bcryptjs"

export interface Admin {
  id: string
  email: string
  name: string
}

// Find admin by magic token
export async function findAdminByToken(
  token: string
): Promise<{ success: boolean; admin?: Admin; error?: string }> {
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("admins")
      .select("id, email, name, magic_token")
      .eq("magic_token", token)
      .single()

    if (error || !data) {
      return { success: false, error: "Invalid token" }
    }

    return {
      success: true,
      admin: {
        id: data.id,
        email: data.email,
        name: data.name,
      },
    }
  } catch {
    return { success: false, error: "Server error" }
  }
}

// Admin accounts using environment variable password
const ADMIN_ACCOUNTS = [
  {
    id: "admin-nestor",
    email: "nestorcarvallo.jr@gmail.com",
    name: "Nestor Carvallo",
  },
  {
    id: "admin-thomas",
    email: "thomas@dealbox.io",
    name: "Thomas",
  },
]

// Verify admin credentials
export async function verifyAdminLogin(
  email: string,
  password: string
): Promise<{ success: boolean; admin?: Admin; error?: string }> {
  const adminPassword = process.env.ADMIN_PASSWORD
  
  if (!adminPassword) {
    return { success: false, error: "Admin password not configured" }
  }
  
  // Check admin accounts with env password
  const adminAccount = ADMIN_ACCOUNTS.find(
    (a) => a.email.toLowerCase() === email.toLowerCase()
  )
  
  if (adminAccount && password === adminPassword) {
    return {
      success: true,
      admin: {
        id: adminAccount.id,
        email: adminAccount.email,
        name: adminAccount.name,
      },
    }
  }

  // Fall back to database check
  try {
    const supabase = await createClient()

    const { data, error } = await supabase
      .from("admins")
      .select("*")
      .ilike("email", email)
      .single()

    if (error || !data) {
      return { success: false, error: "Invalid credentials" }
    }

    const isValid = await bcrypt.compare(password, data.password_hash)

    if (!isValid) {
      return { success: false, error: "Invalid credentials" }
    }

    return {
      success: true,
      admin: {
        id: data.id,
        email: data.email,
        name: data.name,
      },
    }
  } catch {
    return { success: false, error: "Invalid credentials" }
  }
}
