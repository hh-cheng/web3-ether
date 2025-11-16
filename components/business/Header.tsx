'use client'

import { useContext } from 'react'

import { formatAddress } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { WalletContext } from '@/lib/hooks/useWallet'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

export default function Header() {
  const {
    loading,
    address,
    balance,
    network,
    accounts,
    selectedAccountIndex,
    switchAccount,
    connect,
    disconnect,
    hasWallet,
  } = useContext(WalletContext)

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
                  {accounts.length > 1 ? (
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="flex flex-col items-end text-sm font-medium hover:text-primary transition-colors cursor-pointer"
                        >
                          {formatAddress(address)}
                          <div className="text-xs text-muted-foreground">
                            {network}
                          </div>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-64 p-2">
                        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                          Select Account
                        </div>
                        {accounts.map((acc, index) => (
                          <button
                            key={acc}
                            type="button"
                            onClick={() => switchAccount(index)}
                            className={`w-full text-left px-3 py-2 rounded-sm text-sm hover:bg-accent transition-colors cursor-pointer ${
                              index === selectedAccountIndex
                                ? 'bg-accent font-medium'
                                : ''
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span>{formatAddress(acc)}</span>
                              {index === selectedAccountIndex && (
                                <span className="text-xs text-primary">✓</span>
                              )}
                            </div>
                          </button>
                        ))}
                      </PopoverContent>
                    </Popover>
                  ) : (
                    <div className="flex flex-col items-end text-sm">
                      <div className="font-medium">
                        {formatAddress(address)}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {network}
                      </div>
                    </div>
                  )}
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
