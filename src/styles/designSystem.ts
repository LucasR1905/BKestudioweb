/**
 * BK Estudio — Design System Motion & UI Constants
 * Shared across all landing blocks, booking flow, store, and courses.
 */

export const BK_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

export const BK_SCROLL_SPRING = {
  stiffness: 95,
  damping: 26,
  mass: 0.35,
} as const

export const BK_COLORS = {
  green: '#2C3B24',
  greenDeep: '#1F2B19',
  greenSoft: '#384A2E',
  black: '#060809',
  ink: '#0C1014',
  white: '#FFFFFF',
  ivory: '#F5F6F2',
  surface: '#ECEEE8',
} as const
