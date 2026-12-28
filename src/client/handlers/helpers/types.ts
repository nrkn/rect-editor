import { Point, Rect } from '../../lib/geometry/types'
import { Handler } from '../../lib/handlers/types'

export type RectDragOptions = {
  getRect: (start: Point, end: Point) => Rect
}

export type RectDragHandler = Handler & {
  redraw: () => void
}
