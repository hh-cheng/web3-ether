import { request, gql } from 'graphql-request'

const endpoint = process.env.NEXT_PUBLIC_THEGRAPH_ENDPOINT!

export interface Transfer {
  id: string
  src: string
  dst: string
  wad: string
  blockNumber: string
  blockTimestamp: string
  transactionHash: string
}

export interface TransferHistory {
  transfers: Transfer[]
}

/**
 * Fetches WETH transfer history for a specific address
 * @param address - The wallet address to fetch transfers for
 * @param first - Number of transfers to fetch (default: 10)
 * @returns Array of transfer records
 */
export async function fetchTransfers(
  address: string,
  first = 10,
): Promise<Transfer[]> {
  const query = gql`
    query GetTransfers($address: Bytes!, $first: Int!) {
      transfers(
        first: $first
        orderBy: blockTimestamp
        orderDirection: desc
        where: { or: [{ src: $address }, { dst: $address }] }
      ) {
        id
        src
        dst
        wad
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `

  try {
    const data = await request<TransferHistory>(endpoint, query, {
      address: address.toLowerCase(),
      first,
    })
    return data.transfers
  } catch (error) {
    console.error('Error fetching transfers from The Graph:', error)
    throw error
  }
}

/**
 * Fetches all transfers (without address filter)
 * @param first - Number of transfers to fetch (default: 10)
 * @returns Array of transfer records
 */
export async function fetchAllTransfers(first = 10): Promise<Transfer[]> {
  const query = gql`
    query GetAllTransfers($first: Int!) {
      transfers(
        first: $first
        orderBy: blockTimestamp
        orderDirection: desc
      ) {
        id
        src
        dst
        wad
        blockNumber
        blockTimestamp
        transactionHash
      }
    }
  `

  try {
    const data = await request<TransferHistory>(endpoint, query, {
      first,
    })
    return data.transfers
  } catch (error) {
    console.error('Error fetching all transfers from The Graph:', error)
    throw error
  }
}
