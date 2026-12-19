// Geometric marks are drawn on a 30 px grid. The surrounding button
// supplies the accessible label, focus ring and selected background.
function icon(key) {
  const blue = '#0767c8'
  const path = (d, stroke = 'currentColor') => `<path d="${d}" stroke="${stroke}"/>`
  const accent = d => path(d, blue)
  const dot = (x, y, r = 3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${blue}" stroke="none"/>`
  const ring = '<circle cx="15" cy="15" r="10.5"/>'
  const diagonal = path('M1.5 22L28.5 8')
  const endpoints = dot(6, 20) + dot(24, 10)
  const perpendicular = 'M9 3L21 27'
  const corner = 'M20 12.4L22.6 17.4L17.6 20'
  const icons = {
    edit: path('M4 26L6 19L21 4Q23 2 25 4L26 5Q28 7 26 9L11 24ZM6 19L11 24M18 7L23 12'),
    select: accent('M6 2L25 15L16 16.5L21 26L16 28L11 18.5L6 24Z'),
    point: dot(12, 17, 4) + path('M18 12L20.8 4H21.5L24.3 12M19.3 9H23'),
    line: diagonal + endpoints,
    segment: path('M5 21L25 9') + dot(5, 21) + dot(25, 9),
    meet: diagonal + path('M5 4L25 26') + dot(15, 15),
    distance: path('M4 8V23M26 8V23M4 15.5H26') + accent('M9 11L4 15.5L9 20M21 11L26 15.5L21 20'),
    perp: diagonal + path(perpendicular + corner) + dot(10, 5),
    parallel: path('M3 26L27 14') + accent('M3 16L27 4') + dot(15, 10),
    perp_bisector: diagonal + accent(perpendicular) + endpoints,
    triangle: path('M2 25L16 4L28 25Z') + dot(3, 25) + dot(16, 4) + dot(27, 25),
    circle: ring + dot(4.5, 15) + dot(20.25, 5.9) + dot(20.25, 24.1),
    centered: ring + dot(15, 15) + dot(25.5, 15),
    tangent: ring + path('M14 1L29 16') + dot(22.4, 7.6),
    internal_bisector: path('M2 10L10 25L26 4') + accent('M6 17.5Q11 14 15 18.4M10 25L11.7 3'),
    reflect: path('M15 1V29M3 22H11V7Z') + accent('M27 22H19V7Z'),
    rotate: path('M5 4V25H26') + accent('M21 20A16 16 0 0 0 10 9M13 6L9 9L11.5 13') + dot(5, 25),
    midpoint: path('M4 21L26 9') + path('M8 15L11 21M19 9L22 15') + dot(4, 21, 2) + dot(26, 9, 2) + dot(15, 15),
    foot: diagonal + path('M9 3L15 15M12.5 10L17.5 7.4L20 12.4') + dot(9, 3, 2) + dot(15, 15),
    unit: ring + path('M15 15H25.5M19 5V11M17.5 6.5L19 5') + dot(15, 15, 2) + dot(25.5, 15, 2.5),
    prove: path('M8 4L25 15L8 26Z'),
    visible: path('M2 15Q15 -1 28 15Q15 31 2 15Z')+'<circle cx="15" cy="15" r="4"/>',
    hide: path('M3 3L27 27M5.5 10A19 19 0 0 0 2 15Q9 26 19 22M10 7Q20 3 28 15L24 20M11 11A5.6 5.6 0 0 0 19 19'),
    delete: path('M4 8H26M8 8L9 26H21L22 8M11 8V4H19V8M13 12V22M17 12V22'),
    undo: path('M10 6L4 12L10 18M4 12H18Q26 12 26 22'),
    redo: path('M20 6L26 12L20 18M26 12H12Q4 12 4 22'),
    copy: path('M11 10H25V27H11ZM7 20H5V3H19V6'),
    fit: path('M4 11V4H11M19 4H26V11M26 19V26H19M11 26H4V19'),
    save: path('M5 4H21L26 9V26H5ZM10 4V12H20V4M10 26V17H21V26M17 7V9'),
    open: path('M3 24V6H12L15 9H25V13M3 24L7 13H28L24 24Z'),
    new: path('M6 3H18L24 9V27H6ZM18 3V9H24M10 17H20M15 12V22'),
    stop: '<rect x="6" y="6" width="18" height="18" rx="1" fill="currentColor"/>'
  }
  const shapes = Object.prototype.hasOwnProperty.call(icons, key) ? icons[key] : icons.select
  return `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false" pointer-events="none" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${shapes}</svg>`
}
