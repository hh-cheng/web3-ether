'use client'
import { ethers } from 'ethers'
import { useContext } from 'react'
import { useQuery } from '@tanstack/react-query'

import { WalletContext } from './useWallet'
import { fetchTransfers, type Transfer } from '@/lib/utils/graph'

export default function useDashboard() {
  const { address } = useContext(WalletContext)

  // 1.通过 Ethers 读取区块高度和 ETH 余额
  const { data: blockData, isLoading: isLoadingBlock } = useQuery({
    queryKey: ['blockNumberAndBalance', address],
    queryFn: async () => {
      if (!address || !window.ethereum) return null
      const provider = new ethers.BrowserProvider(window.ethereum)
      const [blockNumber, balance] = await Promise.all([
        provider.getBlockNumber(),
        provider.getBalance(address),
      ])
      return {
        blockNumber,
        ethBalance: ethers.formatEther(balance),
      }
    },
    enabled: !!address && !!window.ethereum,
    staleTime: 10 * 1000, // 10 seconds
    refetchInterval: 12 * 1000, // Refetch every 12 seconds
  })

  // 2.通过 The Graph 读取最近的 Transfer 记录
  const { data: transferHistory = [], isLoading: isLoadingTransfers } =
    useQuery<Transfer[]>({
      queryKey: ['transfers', address],
      queryFn: () => fetchTransfers(address, 10),
      enabled: !!address,
      staleTime: 60 * 1000, // 1 minute
    })

  return {
    transferHistory,
    ethBalance: blockData?.ethBalance ?? '',
    blockNumber: blockData?.blockNumber ?? 0,
    loading: isLoadingBlock || isLoadingTransfers,
  }
}
