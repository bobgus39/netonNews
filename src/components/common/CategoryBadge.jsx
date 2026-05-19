import { Link, useNavigate } from 'react-router-dom'
import { categoryColor } from '../../utils/helpers'

export default function CategoryBadge({ category, size = 'sm', asLink = true, insideLink = false }) {
  const navigate = useNavigate()
  if (!category) return null

  const classes = `inline-flex items-center font-semibold rounded-full uppercase tracking-wide transition-colors ${
    size === 'sm' ? 'text-xs px-2.5 py-0.5' : 'text-sm px-3 py-1'
  } ${categoryColor(category.color)}`

  if (!asLink) {
    return <span className={classes}>{category.name}</span>
  }

  // Inside a parent <Link>, we can't nest another <Link> (<a> in <a> is invalid HTML).
  // Use a span that navigates on click with stopPropagation instead.
  if (insideLink) {
    return (
      <span
        role="link"
        tabIndex={0}
        className={`cursor-pointer ${classes} hover:opacity-80`}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/categoria/${category.slug}`) }}
        onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/categoria/${category.slug}`) }}
      >
        {category.name}
      </span>
    )
  }

  return (
    <Link to={`/categoria/${category.slug}`} className={`${classes} hover:opacity-80`}>
      {category.name}
    </Link>
  )
}
