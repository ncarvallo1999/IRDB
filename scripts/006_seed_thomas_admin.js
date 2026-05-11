import { createClient } from "@supabase/supabase-js"
import bcrypt from "bcryptjs"

const supabaseUrl = process.env.SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

const supabase = createClient(supabaseUrl, supabaseKey)

async function seedAdmin() {
  const email = "Thomas@dealbox.io"
  const password = "Billyb34n!@#$%^&"
  const name = "Thomas"

  // Hash the password
  const passwordHash = await bcrypt.hash(password, 12)

  // Upsert the admin (update if exists, insert if not)
  const { data, error } = await supabase
    .from("admins")
    .upsert(
      {
        email: email.toLowerCase(),
        password_hash: passwordHash,
        name: name,
      },
      { onConflict: "email" }
    )
    .select()

  if (error) {
    console.error("Error seeding admin:", error.message)
    return
  }

  console.log("Admin account created/updated successfully:")
  console.log(`  Email: ${email}`)
  console.log(`  Name: ${name}`)
}

seedAdmin()
