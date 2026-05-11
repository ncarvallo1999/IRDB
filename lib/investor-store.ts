export interface Investor {
  name: string
  email: string
  amount: number
  token: string
  password: string
  isSetupComplete: boolean
  totalTokens?: number
  tokenValue?: number
  portfolio?: string
}

export interface Document {
  id: string
  title: string
  type: "report" | "k1" | "agreement" | "update"
  date: string
  quarter?: string
}

const SEED_INVESTORS: Investor[] = [
  {
    name: "Sarah Chen",
    email: "sarah@sequoia.com",
    amount: 2500000,
    token: "inv-sc-2024-a1b2",
    password: "",
    isSetupComplete: false,
  },
  {
    name: "Marcus Reid",
    email: "marcus@a16z.com",
    amount: 5000000,
    token: "inv-mr-2024-c3d4",
    password: "demo123",
    isSetupComplete: true,
  },
  {
    name: "Elena Voss",
    email: "elena@greylock.com",
    amount: 1500000,
    token: "inv-ev-2024-e5f6",
    password: "",
    isSetupComplete: false,
  },
]

const STORAGE_KEY = "ir-portal-investors"

export function getInvestors(): Investor[] {
  if (typeof window === "undefined") return SEED_INVESTORS
  const stored = localStorage.getItem(STORAGE_KEY)
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_INVESTORS))
    return SEED_INVESTORS
  }
  return JSON.parse(stored) as Investor[]
}

export function findInvestorByToken(token: string): Investor | undefined {
  const investors = getInvestors()
  return investors.find((inv) => inv.token === token)
}

export function findInvestorByEmail(email: string): Investor | undefined {
  const investors = getInvestors()
  return investors.find((inv) => inv.email.toLowerCase() === email.toLowerCase())
}

export function updateInvestor(token: string, updates: Partial<Investor>): Investor | undefined {
  const investors = getInvestors()
  const idx = investors.findIndex((inv) => inv.token === token)
  if (idx === -1) return undefined
  investors[idx] = { ...investors[idx], ...updates }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(investors))
  return investors[idx]
}

export function getDocuments(): Document[] {
  return [
    { id: "1", title: "Q4 2025 Quarterly Report", type: "report", date: "Jan 15, 2026", quarter: "Q4 2025" },
    { id: "2", title: "Q3 2025 Quarterly Report", type: "report", date: "Oct 12, 2025", quarter: "Q3 2025" },
    { id: "3", title: "2025 K-1 Tax Document", type: "k1", date: "Mar 1, 2026" },
    { id: "4", title: "Series B Term Sheet", type: "agreement", date: "Sep 3, 2025" },
    { id: "5", title: "Annual Investor Letter 2025", type: "update", date: "Jan 5, 2026" },
    { id: "6", title: "Q2 2025 Quarterly Report", type: "report", date: "Jul 10, 2025", quarter: "Q2 2025" },
    { id: "7", title: "2024 K-1 Tax Document", type: "k1", date: "Mar 1, 2025" },
    { id: "8", title: "Board Meeting Minutes - Dec 2025", type: "update", date: "Dec 18, 2025" },
  ]
}

export function addInvestor(investor: Investor): void {
  const investors = getInvestors()
  investors.push(investor)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(investors))
}

export function addInvestors(newInvestors: Investor[]): void {
  const investors = getInvestors()
  investors.push(...newInvestors)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(investors))
}

export function upsertInvestors(incoming: Investor[]): { added: number; updated: number } {
  const investors = getInvestors()
  let added = 0
  let updated = 0
  for (const inv of incoming) {
    const existingIdx = investors.findIndex(
      (existing) => existing.email.toLowerCase() === inv.email.toLowerCase()
    )
    if (existingIdx !== -1) {
      investors[existingIdx] = {
        ...investors[existingIdx],
        name: inv.name,
        amount: inv.amount,
        totalTokens: inv.totalTokens,
        tokenValue: inv.tokenValue,
        portfolio: inv.portfolio,
      }
      updated++
    } else {
      investors.push(inv)
      added++
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(investors))
  return { added, updated }
}

export function removeInvestor(token: string): void {
  const investors = getInvestors().filter((inv) => inv.token !== token)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(investors))
}

export function generateToken(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789"
  let result = "inv-"
  for (let i = 0; i < 12; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export const COMPANY = {
  name: "TRUE I/O",
  valuation: 180000000,
  totalRaised: 42000000,
  fundingRound: "Series B",
  founded: 2022,
}
