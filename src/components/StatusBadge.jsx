import { statusLabel, statusVariant } from '../constants'
import { Badge } from '@/components/ui/badge'
import StatusIcon from './StatusIcon'

export default function StatusBadge({ app }) {
  const variant = statusVariant(app)
  return (
    <Badge variant={variant}>
      <StatusIcon variant={variant} />
      {statusLabel(app)}
    </Badge>
  )
}
