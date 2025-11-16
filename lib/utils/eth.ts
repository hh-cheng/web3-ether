'use client'
import { ethers } from 'ethers'

const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL!
const provider = new ethers.JsonRpcProvider(rpcUrl)

// 读取 ETH 余额
export async function getEthBalance(address: string) {
  const balance = await provider.getBalance(address)
  return ethers.formatEther(balance)
}

// 查询过去事件
export async function getPastTransfers(
  tokenAddress: string,
  fromBlock: number,
  toBlock: number,
  limit = 10,
) {
  const abi = [
    'event Transfer(address indexed from, address indexed to, unit256 value',
  ]
  const tokenContract = new ethers.Contract(tokenAddress, abi, provider)
  const filter = tokenContract.filters.Transfer()
  const events = await tokenContract.queryFilter(filter, fromBlock, toBlock)
  const res = events.slice(-limit).map((e) => e.toJSON())
  return res
}
