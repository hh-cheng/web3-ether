'use client'
import { toast } from 'sonner'
import { ethers } from 'ethers'
import { useEffect, useState, useTransition } from 'react'
import { catchError, concatMap, firstValueFrom, of, tap } from 'rxjs'

import createContextToken from '@/lib/utils/createContextToken'

export default function useWallet() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState('')
  const [network, setNetwork] = useState('')
  const [hasWallet, setHasWallet] = useState(false)
  const [accounts, setAccounts] = useState<string[]>([])
  const [selectedAccountIndex, setSelectedAccountIndex] = useState(0)

  const [loading, startTransition] = useTransition()

  const clearWalletInfo = () => {
    setAddress('')
    setBalance('')
    setNetwork('')
    setAccounts([])
    setSelectedAccountIndex(0)
  }

  const updateWalletInfo = (accountIndex?: number) => {
    if (!window.ethereum) return

    startTransition(async () => {
      try {
        const provider = new ethers.BrowserProvider(window.ethereum)
        const allAccounts = await provider.listAccounts()

        if (allAccounts.length === 0) {
          return clearWalletInfo()
        }

        const accountAddresses = allAccounts.map((acc) => acc.address)
        setAccounts(accountAddresses)

        const indexToUse = accountIndex ?? selectedAccountIndex
        const validIndex = Math.min(indexToUse, accountAddresses.length - 1)
        setSelectedAccountIndex(validIndex)

        const signer = await provider.getSigner(validIndex)
        const addr = await signer.getAddress()
        setAddress(addr)

        const bal = await provider.getBalance(addr)
        setBalance(ethers.formatEther(bal))

        const net = await provider.getNetwork()
        setNetwork(`${net.name} (Chain ID: ${net.chainId})`)
      } catch (error) {
        console.error('Error updating wallet info:', error)
      }
    })
  }

  const switchAccount = (accountIndex: number) => {
    if (accountIndex < 0 || accountIndex >= accounts.length) {
      toast.error('Invalid account index')
      return
    }
    updateWalletInfo(accountIndex)
    setSelectedAccountIndex(accountIndex)
  }

  const connect = () => {
    startTransition(async () => {
      if (!window.ethereum) {
        toast.error('Please install MetaMask or another Ethereum wallet')
        return
      }

      await firstValueFrom(
        of(new ethers.BrowserProvider(window.ethereum)).pipe(
          concatMap((provider) => provider.send('eth_requestAccounts', [])),
          tap(() => updateWalletInfo(0)),
          catchError((err) => {
            console.error('Error connecting wallet:', err)
            if (err instanceof Error) {
              toast.error(`Failed to connect wallet: ${err.message}`)
            }
            return of(null)
          }),
        ),
      )
    })
  }

  useEffect(() => {
    updateWalletInfo(0)
    setHasWallet(!!window.ethereum)

    if (window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (!accounts.length) {
          return clearWalletInfo()
        } else {
          updateWalletInfo(0)
          setSelectedAccountIndex(0)
        }
      }

      const handleChainChanged = () => {
        updateWalletInfo(selectedAccountIndex)
      }

      window.ethereum.on('chainChanged', handleChainChanged)
      window.ethereum.on('accountsChanged', handleAccountsChanged)

      return () => {
        window.ethereum.removeListener('chainChanged', handleChainChanged)
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      }
    }
  }, [])

  return {
    loading,
    address,
    balance,
    network,
    accounts,
    selectedAccountIndex,
    switchAccount,
    connect,
    hasWallet,
    disconnect: clearWalletInfo,
  }
}

export const WalletContext = createContextToken(useWallet)
