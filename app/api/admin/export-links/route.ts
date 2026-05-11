"use server"

import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const supabase = await createClient()

  const { data: investors, error } = await supabase
    .from("investors")
    .select("name, email, magic_token, amount, total_tokens, token_value, portfolio, is_setup_complete")
    .order("name", { ascending: true })

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    })
  }

  // Generate CSV with magic links
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://your-domain.com"
  
  const csvHeaders = ["Name", "Email", "Magic Link", "Investment Amount", "Total Tokens", "Token Value", "Portfolio", "Account Status"]
  const csvRows = investors?.map((inv) => [
    `"${inv.name}"`,
    inv.email,
    `${baseUrl}?token=${inv.magic_token}`,
    inv.amount || "0.00",
    inv.total_tokens || "0",
    inv.token_value || "0.00",
    `"${inv.portfolio || ""}"`,
    inv.is_setup_complete ? "Active" : "Pending Setup",
  ])

  const csvContent = [csvHeaders.join(","), ...(csvRows?.map((row) => row.join(",")) || [])].join("\n")

  return new Response(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="investor-magic-links-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  })
}
