import { attr, strictSelect } from '../../lib/dom/util'
import { rectFromPoints } from '../../lib/geometry/rect'
import { Point, Rect } from '../../lib/geometry/types'
import { DragPredicate, DragTransformPoint } from '../../lib/handlers/types'
import { State } from '../../types'
import { handleAppDrag } from './handle-app-drag'
import { RectDragHandler, RectDragOptions } from './types'

export const handleAppRectDrag = (
  name: string,
  state: State,
  predicate: DragPredicate,
  transformPoint: DragTransformPoint,
  createDragRect: () => SVGRectElement,
  onEndRect: (rect: Rect) => void,
  opts: Partial<RectDragOptions> = {}
) => {
  const { getRect = rectFromPoints } = opts

  const rectsEl = strictSelect<SVGGElement>('#rects')

  let dragRect: Rect | null = null
  let rectEl: SVGRectElement | null = null
  let points: [Point, Point] | null = null

  const onStart = () => {
    if (rectEl !== null) rectEl.remove()
  }

  const onDrag = (start: Point, end: Point) => {
    points = [start, end]

    if (rectEl === null) {
      rectEl = createDragRect()

      rectsEl.after(rectEl)
    }

    dragRect = getRect(start, end)

    attr(rectEl, dragRect)
  }

  const redraw = () => {
    if (points === null) return

    onDrag(...points)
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
    points = null
  }

  const handler = handleAppDrag(name, state, onDrag, {
    onStart, onEnd, transformPoint, predicate
  })

  const rectDragHandler: RectDragHandler = Object.assign(handler, { redraw })

  return rectDragHandler
}
