'use client'
import { useState } from 'react'
import { Provider } from 'react-redux'
import { makeStore } from '../lib/store'
import CartPersistence from '@/components/CartPersistence'

export default function StoreProvider({ children, preloadedState }) {
  const [store] = useState(() => makeStore(preloadedState))
  return <Provider store={store}><CartPersistence />{children}</Provider>
}
