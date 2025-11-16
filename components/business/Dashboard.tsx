'use client'
import { format } from 'date-fns'
import { useContext } from 'react'

import { formatAddress } from '@/lib/utils'
import type { Transfer } from '@/lib/utils/graph'
import useDashboard from '@/lib/hooks/useDashboard'
import { WalletContext } from '@/lib/hooks/useWallet'

function formatDate(timestamp: string) {
  const date = new Date(parseInt(timestamp) * 1000)
  return format(date, 'MMM d, yyyy, h:mm a')
}

function formatValue(wad: string) {
  const value = BigInt(wad)
  const ethValue = Number(value) / 1e18
  return ethValue.toFixed(6)
}

function TransferRow({
  transfer,
  address,
}: {
  transfer: Transfer
  address: string
}) {
  const isOutgoing = transfer.src.toLowerCase() === address.toLowerCase()
  const otherAddress = isOutgoing ? transfer.dst : transfer.src

  return (
    <div className="flex items-center justify-between border-b border-border/40 py-4 last:border-0 hover:bg-accent/50 transition-colors px-4 rounded-sm">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center justify-center w-10 h-10 rounded-full ${
              isOutgoing
                ? 'bg-destructive/10 text-destructive'
                : 'bg-primary/10 text-primary'
            }`}
          >
            {isOutgoing ? (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 7l5 5m0 0l-5 5m5-5H6"
                />
              </svg>
            ) : (
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 17l5-5m0 0l-5-5m5 5H6"
                />
              </svg>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">
                {isOutgoing ? 'Sent' : 'Received'}
              </span>
              <span className="text-xs text-muted-foreground">
                {formatAddress(otherAddress)}
              </span>
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {formatDate(transfer.blockTimestamp)}
            </div>
          </div>
        </div>
      </div>
      <div className="text-right ml-4">
        <div
          className={`font-semibold ${
            isOutgoing ? 'text-destructive' : 'text-primary'
          }`}
        >
          {isOutgoing ? '-' : '+'}
          {formatValue(transfer.wad)} WETH
        </div>
        <a
          href={`https://etherscan.io/tx/${transfer.transactionHash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          View on Etherscan
        </a>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { address } = useContext(WalletContext)
  const { ethBalance, blockNumber, transferHistory, loading } = useDashboard()

  if (!address) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-muted-foreground">
            Please connect your wallet to view dashboard
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                ETH Balance
              </p>
              {loading ? (
                <div className="h-8 w-32 bg-muted animate-pulse rounded mt-2" />
              ) : (
                <p className="text-3xl font-bold mt-2">
                  {ethBalance ? parseFloat(ethBalance).toFixed(4) : '0.0000'}{' '}
                  ETH
                </p>
              )}
            </div>
            <div className="rounded-full bg-primary/10 p-3">
              <svg
                className="w-6 h-6 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Current Block
              </p>
              {loading ? (
                <div className="h-8 w-32 bg-muted animate-pulse rounded mt-2" />
              ) : (
                <p className="text-3xl font-bold mt-2">
                  {blockNumber.toLocaleString()}
                </p>
              )}
            </div>
            <div className="rounded-full bg-secondary/10 p-3">
              <svg
                className="w-6 h-6 text-secondary-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Transfer History */}
      <div className="rounded-lg border bg-card shadow-sm">
        <div className="border-b p-6">
          <h2 className="text-xl font-semibold">Transfer History</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Recent WETH transfers for your wallet
          </p>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-10 w-10 bg-muted animate-pulse rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  <div className="h-3 w-48 bg-muted animate-pulse rounded" />
                </div>
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              </div>
            ))}
          </div>
        ) : transferHistory.length === 0 ? (
          <div className="p-12 text-center">
            <div className="rounded-full bg-muted p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <svg
                className="w-8 h-8 text-muted-foreground"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-muted-foreground">No transfer history found</p>
            <p className="text-sm text-muted-foreground mt-1">
              Your WETH transfers will appear here
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border/40">
            {transferHistory.map((transfer) => (
              <TransferRow
                key={transfer.id}
                transfer={transfer}
                address={address}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
