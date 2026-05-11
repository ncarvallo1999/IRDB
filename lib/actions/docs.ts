"use server"

import { createClient } from "@/lib/supabase/server"

export interface Doc {
  id: string
  name: string
  file_url: string
  created_at: string
}

// Get all docs (newest first)
export async function getDocs(): Promise<Doc[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("docs")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching docs:", error)
    return []
  }

  return data || []
}

// Add a new doc (admin)
export async function addDoc(doc: {
  name: string
  fileUrl: string
}): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase.from("docs").insert({
    name: doc.name,
    file_url: doc.fileUrl,
  })

  if (error) {
    console.error("Error adding doc:", error)
    return { success: false, error: error.message }
  }

  return { success: true }
}

// Delete a doc (admin)
export async function deleteDoc(id: string): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()
  
  const { error } = await supabase.from("docs").delete().eq("id", id)

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true }
}
