import { placeById, type GroceryList } from '../engine/index.ts'

type Props = {
  list: GroceryList
}

export function GroceryListCard({ list }: Props) {
  return (
    <section className="card">
      <h2>
        Shop {list.shoppingDate} · covers through {list.coversThrough}
      </h2>
      <p className="muted">
        This list follows the meals you selected, or What I ate when that is recorded. Cook amounts
        use any egg or chicken changes you saved.
      </p>
      <ul className="stores">
        {list.stores.map((stop) => {
          const place = placeById(stop.placeId)
          return (
            <li key={stop.placeId}>
              <strong>{place.name}</strong>
              {place.address ? ` · ${place.address}` : ''}
              <div className="muted">
                {stop.role}
                {place.hours ? ` · ${place.hours}` : ''}
              </div>
            </li>
          )
        })}
      </ul>
      {list.items.length === 0 ? (
        <p>No cook ingredients are on this list. Swap a meal back to Cook to add groceries.</p>
      ) : (
        <ul className="grocery">
          {list.items.map((item) => (
            <li key={item.name}>
              <strong>{item.name}</strong>
              <span className="muted">
                {' '}
                {item.amounts.join(', ')} · {item.category}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
