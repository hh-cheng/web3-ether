'use client'
import { ethers } from 'ethers'
import { useEffect, useState, useTransition } from 'react'

export default function useWallet() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState('')
  const [network, setNetwork] = useState('')
  const [loading, startTransition] = useTransition()

  useEffect(() => {
    startTransition(async () => {
      if (!window.ethereum) return
      const provider = new ethers.BrowserProvider(window.ethereum)
      await provider.send('eth_requestAccounts', [])

      const signer = await provider.getSigner()
      const addr = await signer.getAddress()
      setAddress(addr)

      const bal = await provider.getBalance(addr)
      setBalance(ethers.formatEther(bal))

      const net = await provider.getNetwork()
      setNetwork(`${net.name} (Chain ID: ${net.chainId})`)
    })
  }, [])

  return { loading, address, balance, network }
}
