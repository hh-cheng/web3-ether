import { request, gql } from 'graphql-request'

const endpoint = process.env.NEXT_PUBLIC_THEGRAPH_ENDPOINT!

export async function fetchTransfers(first = 10) {
  const query = gql`
    {
      transfers(first: ${first}, orderBy: timestamp, orderDirection: desc) {
        id
        from
        to
        value
        timestamp
      }
    }
  `

  const data = await request(endpoint, query)
  return data.transfers
}
