"use server"

import { createClient } from "@/lib/supabase/server"

export interface InvestorDoc {
  id: string
  investor_id: string
  name: string
  file_url: string
  file_type: string | null
  file_size: number | null
  created_at: string
}

// Get all docs for a specific investor (newest first)
export async function getInvestorDocs(
  investorId: string
): Promise<InvestorDoc[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("investor_docs")
    .select("*")
    .eq("investor_id", investorId)
    .order("created_at", { ascending: false })

  if (error) {
    console.error("Error fetching investor docs:", error)
    return []
  }

  return data || []
}

// Add a doc for a specific investor
export async function addInvestorDoc(doc: {
  investorId: string
  name: string
  fileUrl: string
  fileType?: string | null
  fileSize?: number | null
}): Promise<{ success: boolean; error?: string; id?: string }> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("investor_docs")
    .insert({
      investor_id: doc.investorId,
      name: doc.name,
      file_url: doc.fileUrl,
      file_type: doc.fileType || null,
      file_size: doc.fileSize || null,
    })
    .select("id")
    .single()

  if (error) {
    console.error("Error adding investor doc:", error)
    return { success: false, error: error.message }
  }

  return { success: true, id: data?.id }
}

// Delete an investor doc
export async function deleteInvestorDoc(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient()

  const { error } = await supabase
    .from("investor_docs")
    .delete()
    .eq("id", id)

  if (error) {
    console.error("Error deleting investor doc:", error)
    return { success: false, error: error.message }
  }

  return { success: true }
}
