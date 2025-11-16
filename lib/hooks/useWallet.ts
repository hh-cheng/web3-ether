'use client'
import { toast } from 'sonner'
import { ethers } from 'ethers'
import { useEffect, useState, useTransition } from 'react'
import { catchError, concatMap, firstValueFrom, of } from 'rxjs'

export default function useWallet() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState('')
  const [network, setNetwork] = useState('')
  const [hasWallet, setHasWallet] = useState(false)
  const [loading, startTransition] = useTransition()

  const clearWalletInfo = () => {
    setAddress('')
    setBalance('')
    setNetwork('')
  }

  const updateWalletInfo = async () => {
    if (!window.ethereum) return

    try {
      const provider = new ethers.BrowserProvider(window.ethereum)
      const accounts = await provider.listAccounts()

      if (accounts.length === 0) {
        return clearWalletInfo()
      }

      const signer = await provider.getSigner()
      const addr = await signer.getAddress()
      setAddress(addr)

      const bal = await provider.getBalance(addr)
      setBalance(ethers.formatEther(bal))

      const net = await provider.getNetwork()
      setNetwork(`${net.name} (Chain ID: ${net.chainId})`)
    } catch (error) {
      console.error('Error updating wallet info:', error)
    }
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
          concatMap(updateWalletInfo),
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
    startTransition(async () => {
      await updateWalletInfo()
    })

    setHasWallet(!!window.ethereum)
    if (window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (!accounts.length) {
          return clearWalletInfo()
        } else {
          updateWalletInfo()
        }
      }

      const handleChainChanged = () => {
        updateWalletInfo()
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
    connect,
    hasWallet,
    disconnect: clearWalletInfo,
  }
}
