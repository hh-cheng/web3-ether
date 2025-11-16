import { createContext } from 'react'

export default function createContextToken<T>(
  service: (...args: any[]) => T,
  initialValue?: T,
) {
  return createContext(initialValue!)
}
