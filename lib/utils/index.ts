import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatAddress(addr: string) {
  if (!addr) return 'Not Connected'
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`
}
