import { createClient } from "@supabase/supabase-js"
import bcrypt from "bcryptjs"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function resetPassword() {
  const password = "Billyb34n!@#$%^&"
  const hash = await bcrypt.hash(password, 10)
  
  console.log("New hash:", hash)
  
  const { data, error } = await supabase
    .from("admins")
    .update({ password_hash: hash })
    .eq("email", "thomas@dealbox.io")
    .select()
  
  if (error) {
    console.error("Error updating password:", error)
  } else {
    console.log("Password updated for:", data[0].email)
  }
}

resetPassword()
