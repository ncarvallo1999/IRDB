"use server"

import { createClient } from "@/lib/supabase/server"

export interface Update {
  id: string
  title: string
  content: string
  status: "draft" | "published"
  cover_image_url: string | null
  excerpt: string | null
  created_at: string
  updated_at: string
}

// Get all updates (newest first), optionally filtered by status
export async function getUpdates(
  status?: "draft" | "published" | "all"
): Promise<Update[]> {
  const supabase = await createClient()
  let query = supabase
    .from("updates")
    .select("*")
    .order("created_at", { ascending: false })

  if (status && status !== "all") {
    query = query.eq("status", status)
  }

  const { data, error } = await query

  if (error) {
    console.error("Error fetching updates:", error)
    return []
  }

  return data || []
}

// Get a single update by ID
export async function getUpdate(id: string): Promise<Update | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("updates")
    .select("*")
    .eq("id", id)
    .single()

  if (error) {
    console.error("Error fetching update:", error)
    return null
  }

  return data
}

// Add a new update (admin)
export async function addUpdate(update: {
  title: string
  content: string
  status?: "draft" | "published"
  cover_image_url?: string | null
  excerpt?: string | null
}): Promise<{ success: boolean; error?: string; id?: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("updates")
    .insert({
      title: update.title,
      content: update.content,
      status: update.status || "draft",
      cover_image_url: update.cover_image_url || null,
      excerpt: update.excerpt || null,
    })
    .select("id")
    .single()

  if (error) {
    console.error("Error adding update:", error)
    return { success: false, error: error.message }
  }

  return { success: true, id: data?.id }
}

// Update an existing update (admin)
export async function updateUpdate(
  id: string,
  fields: {
    title?: string
    content?: string
    status?: "draft" | "published"
    cover_image_url?: string | null
    excerpt?: string | null
  }
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("updates")
    .update(fields)
    .eq("id", id)

  if (error) {
    console.error("Error updating update:", error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Delete an update (admin)
export async function deleteUpdate(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase.from("updates").delete().eq("id", id)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}
