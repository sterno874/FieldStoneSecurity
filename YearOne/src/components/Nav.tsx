import { routeHref, type Route } from '../lib/routes.ts'

const LINKS: { route: Route; label: string }[] = [
  { route: { name: 'today' }, label: 'Today' },
  { route: { name: 'year' }, label: 'Year' },
  { route: { name: 'week' }, label: 'Week' },
  { route: { name: 'progress' }, label: 'Progress' },
  { route: { name: 'kit' }, label: 'Kit' },
]

export function Nav({ current }: { current: Route['name'] }) {
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map((link) => (
        <a
          key={link.label}
          href={routeHref(link.route)}
          className={current === link.route.name || (current === 'day' && link.route.name === 'year') ? 'active' : ''}
        >
          {link.label}
        </a>
      ))}
    </nav>
  )
}
