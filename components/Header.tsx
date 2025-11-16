'use client'

import { formatAddress } from '@/lib/utils'
import useWallet from '@/lib/hooks/useWallet'
import { Button } from '@/components/ui/button'

export default function Header() {
  const { loading, address, balance, network, connect, disconnect, hasWallet } =
    useWallet()

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-semibold select-none">Web3 Ether</h1>
        </div>

        <div className="flex items-center gap-4">
          {loading ? (
            <div className="text-sm text-muted-foreground">Connecting...</div>
          ) : (
            <>
              {address ? (
                <>
                  <div className="flex flex-col items-end text-sm">
                    <div className="font-medium">{formatAddress(address)}</div>
                    <div className="text-xs text-muted-foreground">
                      {network}
                    </div>
                  </div>
                  <div className="flex flex-col items-end text-sm">
                    <div className="font-medium">
                      {balance
                        ? `${parseFloat(balance).toFixed(4)} ETH`
                        : '0.0000 ETH'}
                    </div>
                    <div className="text-xs text-muted-foreground">Balance</div>
                  </div>
                  <Button
                    loading={loading}
                    variant="outline"
                    onClick={disconnect}
                    className="cursor-pointer"
                  >
                    Disconnect
                  </Button>
                </>
              ) : (
                <>
                  {hasWallet ? (
                    <Button
                      loading={loading}
                      onClick={connect}
                      className="cursor-pointer"
                    >
                      Connect Wallet
                    </Button>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      No wallet detected
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  )
}
