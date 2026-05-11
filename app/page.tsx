import { AuroraBackground } from "@/components/aurora-background"
import { AuthProvider } from "@/lib/auth-context"
import { IRPortal } from "@/components/ir-portal"
import { Toaster } from "sonner"

export default function Page() {
  return (
    <AuroraBackground>
      <AuthProvider>
        <IRPortal />
        <Toaster position="bottom-center" />
      </AuthProvider>
    </AuroraBackground>
  )
}
