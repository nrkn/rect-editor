import { rect } from '../lib/dom/s'
import { Point, Rect } from '../lib/geometry/types'
import { createNumericIndex, randomId } from '../lib/util'
import { State } from '../types'
import { handleAppRectDrag } from './helpers/handle-app-rect-drag'
import { createSnapTranslatePoint } from './util'
import { selectActions } from '../state/select-actions'
import { DragEventType } from '../lib/handlers/types'
import { squareFromPoints, rectFromPoints } from '../lib/geometry/rect'
import { createHandler } from '../lib/handlers/create-handler'

export const handleDrawDrag = (state: State) => {
  const createIndex = createNumericIndex(1)

  const { clearSelection } = selectActions(state)

  let dragging = false
  let square = false

  const predicate = (e: MouseEvent, type: DragEventType) => {
    if (state.mode() !== 'draw') return false

    square = e.shiftKey

    if (type === 'start' && e.button !== 0) return false

    if (type === 'start') {
      dragging = true
      clearSelection()
    }

    if (!dragging) return false

    return true
  }

  const transformPoint = createSnapTranslatePoint(state)

  const createDrawDragRect = () => rect({ stroke: '#222', fill: 'none' })

  const onEndRect = (dragRect: Rect) => {
    const id = `rect-${createIndex('rect')}-${randomId()}`

    const appRect = Object.assign(
      { id, 'data-style': state.currentStyleId() },
      dragRect
    )

    state.rects.add([appRect])
  }

  const getRect = (start: Point, end: Point) =>
    square ? squareFromPoints(start, end) : rectFromPoints(start, end)

  const drag = handleAppRectDrag(
    'draw-drag', state, predicate, transformPoint, createDrawDragRect, onEndRect,
    { getRect }
  )

  const keyChange = (e: KeyboardEvent) => {
    if (e.key !== 'Shift' || e.repeat) return

    square = e.shiftKey

    drag.redraw()
  }

  const enabler = () => {
    drag.enable()

    document.addEventListener('keydown', keyChange)
    document.addEventListener('keyup', keyChange)
  }

  const disabler = () => {
    drag.disable()

    document.removeEventListener('keydown', keyChange)
    document.removeEventListener('keyup', keyChange)
  }

  return createHandler('draw-drag', enabler, disabler)
}
