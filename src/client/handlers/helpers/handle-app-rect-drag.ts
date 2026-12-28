import { attr, strictSelect } from '../../lib/dom/util'
import { createLine, normalizeLine } from '../../lib/geometry/line'
import { Point, Rect } from '../../lib/geometry/types'
import { DragPredicate, DragTransformPoint } from '../../lib/handlers/types'
import { State } from '../../types'
import { handleAppDrag } from './handle-app-drag'

export const handleAppRectDrag = (
  name: string,
  state: State,
  predicate: DragPredicate,
  transformPoint: DragTransformPoint,
  createDragRect: () => SVGRectElement,
  onEndRect: (rect: Rect) => void,
  { squareOnShift = false } = {}
) => {
  const rectsEl = strictSelect<SVGGElement>('#rects')

  let dragRect: Rect | null = null
  let rectEl: SVGRectElement | null = null 

  const onStart = () => {
    if( rectEl !== null ) rectEl.remove()
  }

  const onDrag = (start: Point, end: Point) => {
    if (rectEl === null) {
      rectEl = createDragRect()

      rectsEl.after(rectEl)
    }

    dragRect = getDragRect(start, end, squareOnShift && state.keys.Shift)
    attr(rectEl, dragRect)
  }

  const onEnd = () => {
    if (rectEl) {
      rectEl.remove()
    }

    if (dragRect && dragRect.width > 0 && dragRect.height > 0) {
      onEndRect(dragRect)
    }

    rectEl = null
    dragRect = null
  }

  return handleAppDrag(name, state, onDrag, {
    onStart, onEnd, transformPoint, predicate,
    redrawOnKey: squareOnShift ? 'Shift' : undefined
  })
}

const getDragRect = (start: Point, end: Point, square: boolean): Rect => {
  const line = normalizeLine(createLine(start, end))

  const { x1: x, y1: y } = line
  const width = line.x2 - line.x1
  const height = line.y2 - line.y1

  if (square) {
    const side = Math.max(width, height)

    return {
      x: end.x < start.x ? start.x - side : start.x,
      y: end.y < start.y ? start.y - side : start.y,
      width: side,
      height: side
    }
  }

  return { x, y, width, height }
}
