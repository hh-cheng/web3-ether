'use client'
import { ethers } from 'ethers'
import { catchError, firstValueFrom, forkJoin, map, of } from 'rxjs'
import { useContext, useEffect, useState, useTransition } from 'react'

import { WalletContext } from './useWallet'

export default function useDashboard() {
  const { address } = useContext(WalletContext)
  const [ethBalance, setEthBalance] = useState('')
  const [blockNumber, setBlockNumber] = useState(0)
  const [transferHistory, setTransferHistory] = useState([])

  const [loading, startTransition] = useTransition()

  useEffect(() => {
    if (!address || !window.ethereum) return

    startTransition(async () => {
      const provider = new ethers.BrowserProvider(window.ethereum)

      // 1.用 ethers 读取当前区块 + ETH 余额
      await firstValueFrom(
        forkJoin([
          provider.getBlockNumber(),
          provider.getBalance(address),
        ]).pipe(
          map(([blockNumber, balance]) => {
            setBlockNumber(blockNumber)
            setEthBalance(ethers.formatEther(balance))
          }),
          catchError((err) => {
            console.error('Error fetching block number or balance:', err)
            return of(null)
          }),
        ),
      )

      // 2.用 The Graph 读取最近的 Transfer 记录
    })
  }, [address])

  return { ethBalance, blockNumber, transferHistory, loading }
}
