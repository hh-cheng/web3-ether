'use client'
import useWallet, { WalletContext } from '@/lib/hooks/useWallet'

export default function WalletProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const walletInfo = useWallet()

  return (
    <WalletContext.Provider value={walletInfo}>
      {children}
    </WalletContext.Provider>
  )
}
