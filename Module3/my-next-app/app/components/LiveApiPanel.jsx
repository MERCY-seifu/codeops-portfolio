'use client'

import { useEffect, useState } from 'react'

export function LiveApiPanel() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const [restaurantsResponse, dishesResponse, ordersResponse] = await Promise.all([
          fetch('/api/addis-eats/restaurants', { cache: 'no-store' }),
          fetch('/api/addis-eats/dishes', { cache: 'no-store' }),
          fetch('/api/addis-eats/orders', { cache: 'no-store' }),
        ])

        if (!restaurantsResponse.ok || !dishesResponse.ok || !ordersResponse.ok) {
          throw new Error('API returned an error')
        }

        const [restaurants, dishes, orders] = await Promise.all([
          restaurantsResponse.json(),
          dishesResponse.json(),
          ordersResponse.json(),
        ])

        if (active) setData({ restaurants, dishes, orders })
      } catch {
        if (active) setError('Live API offline')
      }
    }

    load()
    return () => {
      active = false
    }
  }, [])

  return (
    <section className="sidebar-card live-api-card" aria-live="polite">
      <div className="sidebar-card__topline">
        <span className="sidebar-card__label">Addis Eats API</span>
        <span className={error ? 'live-pill live-pill--offline' : 'live-pill'}>
          <span aria-hidden="true">●</span> {error ? 'OFFLINE' : data ? 'LIVE' : 'LOADING'}
        </span>
      </div>
      {error ? (
        <p>{error}. The NestJS server must be running on port 3000.</p>
      ) : data ? (
        <>
          <div className="live-api-card__stats">
            <span><strong>{data.restaurants.length}</strong> restaurants</span>
            <span><strong>{data.dishes.length}</strong> dishes</span>
            <span><strong>{data.orders.length}</strong> orders</span>
          </div>
          <p>Latest dish: <strong>{data.dishes.at(-1)?.name || 'None'}</strong></p>
          <a className="button button--primary button--full" href="/api/addis-eats/orders" target="_blank" rel="noreferrer">
            View live JSON
          </a>
        </>
      ) : (
        <p>Connecting to the API...</p>
      )}
    </section>
  )
}
