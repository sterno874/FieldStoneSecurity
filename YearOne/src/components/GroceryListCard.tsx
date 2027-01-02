import { placeById, type GroceryList } from '../engine/index.ts'
import { groceryCheckItem, isChecked, toggleCheckoff } from '../lib/checklists.ts'
import type { AppState } from '../state/appState.ts'

type Props = {
  list: GroceryList
  state: AppState
  setState: (value: AppState | ((prev: AppState) => AppState)) => void
}

export function GroceryListCard({ list, state, setState }: Props) {
  const shoppingDate = list.shoppingDate
  const checkedCount = list.items.filter((item) => isChecked(state, shoppingDate, groceryCheckItem(item.name))).length

  function toggleItem(name: string) {
    setState((prev) => toggleCheckoff(prev, shoppingDate, groceryCheckItem(name)))
  }

  return (
    <section className="card">
      <h2>
        Shop {list.shoppingDate} · covers through {list.coversThrough}
      </h2>
      <p className="muted">
        This list follows the meals you selected, or What I ate when that is recorded. Cook amounts
        use any egg or chicken changes you saved. Check items off as you shop. A checked item stays
        on the list as purchased.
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
        <>
          <p className="muted">
            {checkedCount} of {list.items.length} purchased
          </p>
          <ul className="grocery checks">
            {list.items.map((item) => {
              const checked = isChecked(state, shoppingDate, groceryCheckItem(item.name))
              return (
                <li key={item.name} className={checked ? 'checked' : undefined}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(item.name)}
                    />
                    <span>
                      <strong>{item.name}</strong>
                      <span className="muted">
                        {' '}
                        {item.amounts.join(', ')} · {item.category}
                      </span>
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}
