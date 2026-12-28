import { strictSelect } from '../../lib/dom/util'
import { State } from '../../types'
import { createTranslatePoint } from '../util'
import { DragOptions, OnHandleDrag } from '../../lib/handlers/types'
import { handleDrag } from '../../lib/handlers/handle-drag'

export const handleAppDrag = (
  name: string,
  state: State,
  onDrag: OnHandleDrag,
  opts: Partial<DragOptions>
) => {
  const viewportEl = strictSelect<HTMLElement>('#viewport')

  const { onStart, onEnd } = opts

  const onDragWrapped: OnHandleDrag = (start, end, prev) => {
    onDrag(start, end, prev)
  }

  const onDragStart: OnHandleDrag = (start, end, prev) => {
    if (onStart !== undefined) {
      onStart(start, end, prev)
    }
  }

  const onDragEnd: OnHandleDrag = (start, end, prev) => {
    if (onEnd !== undefined) {
      onEnd(start, end, prev)
    }
  }

  const defaultOptions: Partial<DragOptions> = {
    transformPoint: createTranslatePoint(state)
  }

  const options = Object.assign(
    {},
    defaultOptions,
    opts,
    {
      onStart: onDragStart,
      onEnd: onDragEnd
    }
  )

  return handleDrag(name, viewportEl, onDragWrapped, options)
}
