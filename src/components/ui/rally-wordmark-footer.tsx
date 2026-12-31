"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"

export interface RallyLink {
  label: string
  href: string
  external?: boolean
}

export interface RallyWordmarkFooterProps {
  /** Wordmark to render with editorial serif typography. */
  word?: string
  /** Center logo & description. */
  logoSrc?: string
  logoAlt?: string
  headline?: string
  showPaymentIcons?: boolean
  /** Left column: navigation. */
  navTitle?: string
  links?: RallyLink[]
  /** Right column: legal + copyright. */
  legalTitle?: string
  legalLinks?: RallyLink[]
  copyright?: string[]
  /** Hint shown beside the score. */
  hint?: string
  scoreLabel?: string
  bestLabel?: string
  tapAriaLabel?: string
  ballColor?: string
  autoPlay?: boolean
  height?: string
  className?: string
  style?: CSSProperties
}

export interface Pt {
  x: number
  y: number
}

export interface Body {
  ch: string
  x: number
  pivot: Pt
  minX: number
  maxX: number
  minY: number
  maxY: number
  isFlag: boolean
  th: number
  w: number
  dx: number
  dy: number
  vx: number
  vy: number
}

export interface World {
  bodies: Body[]
  bx: number
  by: number
  bvx: number
  bvy: number
  alive: boolean
  fade: number
  t: number
  respawnAt: number
  restTime: number
  touching: boolean
  score: number
  best: number
  cradle: Pt
  walls: { l: number; r: number; t: number; b: number }
  wobble: boolean
  ghost: { active: boolean; taps: number; plan: number; idle: number; cycle: number; aim: number }
}

const FONT_SIZE = 320
const FONT_SPEC = `600 ${FONT_SIZE}px "Zodiak", Georgia, serif`
export const BALL_R = 18
export const GRAVITY = 1430
export const TAP_SPEED = 855
const WALL_E = 0.7
const LETTER_E = 0.72
const FRICTION = 0.16
const MASS = 12
const INERTIA = 6 * 90 * 90
const ANG_K = INERTIA * Math.pow(2 * Math.PI * 1.2, 2)
const ANG_C = 2 * 0.12 * INERTIA * (2 * Math.PI * 1.2)
const LIN_K = MASS * Math.pow(2 * Math.PI * 4, 2)
const LIN_C = 2 * 0.3 * MASS * (2 * Math.PI * 4)
const MAX_TH = 0.48

const P = (x: number, y: number): Pt => ({ x, y })

function layoutSerifWord(
  ctx: CanvasRenderingContext2D,
  word: string
): { bodies: Body[]; minX: number; maxX: number; minY: number; maxY: number } {
  ctx.save()
  ctx.font = FONT_SPEC
  ctx.textBaseline = "alphabetic"

  const bodies: Body[] = []
  let x = 0
  const flagStart = word.toLowerCase().indexOf("co")

  for (let i = 0; i < word.length; i++) {
    const ch = word[i]
    const m = ctx.measureText(ch)
    const advance = m.width || FONT_SIZE * 0.28

    if (ch === " ") {
      x += advance * 0.45
      continue
    }

    const ascent = m.actualBoundingBoxAscent || FONT_SIZE * 0.72
    const descent = m.actualBoundingBoxDescent || FONT_SIZE * 0.04
    const left = m.actualBoundingBoxLeft ?? 0
    const right = m.actualBoundingBoxRight ?? advance

    const minX = x - left
    const maxX = x + right
    const minY = -ascent
    const maxY = descent

    bodies.push({
      ch,
      x,
      pivot: P((minX + maxX) / 2, 0),
      minX,
      maxX,
      minY,
      maxY,
      isFlag: flagStart >= 0 && i >= flagStart,
      th: 0,
      w: 0,
      dx: 0,
      dy: 0,
      vx: 0,
      vy: 0,
    })

    // Kerning compacto para que HairCo se sienta unido
    x += advance - 2
  }

  ctx.restore()

  const minX = bodies.length ? Math.min(...bodies.map((b) => b.minX)) : 0
  const maxX = bodies.length ? Math.max(...bodies.map((b) => b.maxX)) : 1
  const minY = bodies.length ? Math.min(...bodies.map((b) => b.minY)) : -FONT_SIZE
  const maxY = bodies.length ? Math.max(...bodies.map((b) => b.maxY)) : 0
  return { bodies, minX, maxX, minY, maxY }
}

function restSpot(bodies: Body[]): Pt {
  const target = bodies.find((b) => b.ch.toLowerCase() === "o") ?? bodies[0]
  return target
    ? P((target.minX + target.maxX) / 2, target.minY - BALL_R - 2)
    : P(0, -BALL_R)
}

function toWorld(b: Body, p: Pt): Pt {
  const c = Math.cos(b.th)
  const s = Math.sin(b.th)
  const x = p.x - b.pivot.x
  const y = p.y - b.pivot.y
  return P(b.pivot.x + b.dx + x * c - y * s, b.pivot.y + b.dy + x * s + y * c)
}

function toLocal(b: Body, p: Pt): Pt {
  const c = Math.cos(b.th)
  const s = Math.sin(b.th)
  const x = p.x - b.pivot.x - b.dx
  const y = p.y - b.pivot.y - b.dy
  return P(b.pivot.x + x * c + y * s, b.pivot.y - x * s + y * c)
}

function tap(w: World, px: number, py: number): boolean {
  if (!w.alive) return false
  const up = Math.min(1400, TAP_SPEED + 0.35 * Math.max(0, w.bvy))
  const side = Math.max(-1.6, Math.min(1.6, (w.bx - px) / BALL_R))
  w.bvy = -up
  w.bvx = w.bvx * 0.6 + side * 260
  w.by = Math.min(w.by, py + BALL_R) - 1
  w.restTime = 0
  w.score += 1
  return true
}

function hitsBall(w: World, px: number, py: number, slop: number): boolean {
  return w.alive && Math.hypot(px - w.bx, py - w.by) <= BALL_R + slop
}

function collideBox(w: World, b: Body): boolean {
  const lp = toLocal(b, P(w.bx, w.by))
  const cx = Math.max(b.minX, Math.min(b.maxX, lp.x))
  const cy = Math.max(b.minY, Math.min(b.maxY, lp.y))
  const dx = lp.x - cx
  const dy = lp.y - cy
  const d2 = dx * dx + dy * dy
  if (d2 >= BALL_R * BALL_R) return false

  const d = Math.sqrt(d2)
  const cs = Math.cos(b.th)
  const sn = Math.sin(b.th)
  const nlx = d > 1e-6 ? dx / d : 0
  const nly = d > 1e-6 ? dy / d : -1
  const nx = nlx * cs - nly * sn
  const ny = nlx * sn + nly * cs
  const pen = BALL_R - d
  w.bx += nx * pen
  w.by += ny * pen

  const cw = toWorld(b, P(cx, cy))
  const rx = cw.x - (b.pivot.x + b.dx)
  const ry = cw.y - (b.pivot.y + b.dy)
  const free = w.wobble ? 1 : 0
  const gvx = (b.vx - b.w * ry) * free
  const gvy = (b.vy + b.w * rx) * free
  const relx = w.bvx - gvx
  const rely = w.bvy - gvy
  const vn = relx * nx + rely * ny

  if (vn < 0) {
    const rn = rx * ny - ry * nx
    const inv = 1 + free * (1 / MASS + (rn * rn) / INERTIA)
    const e = vn < -90 ? LETTER_E : 0
    const j = (-(1 + e) * vn) / inv
    w.bvx += j * nx
    w.bvy += j * ny
    if (free) {
      b.vx -= (j * nx) / MASS
      b.vy -= (j * ny) / MASS
      b.w -= (rn * j) / INERTIA
    }

    const tx = -ny
    const ty = nx
    const vt = relx * tx + rely * ty
    const rt = rx * ty - ry * tx
    const invT = 1 + free * (1 / MASS + (rt * rt) / INERTIA)
    const jt = Math.max(-FRICTION * j, Math.min(FRICTION * j, -vt / invT))
    w.bvx += jt * tx
    w.bvy += jt * ty
    if (free) {
      b.vx -= (jt * tx) / MASS
      b.vy -= (jt * ty) / MASS
      b.w -= (rt * jt) / INERTIA
    }
  }
  return true
}

function step(w: World, dt: number): void {
  w.t += dt
  for (const b of w.bodies) {
    if (!w.wobble) {
      b.th = b.w = b.dx = b.dy = b.vx = b.vy = 0
      continue
    }
    b.w += ((-ANG_K * b.th - ANG_C * b.w) / INERTIA) * dt
    b.th = Math.max(-MAX_TH, Math.min(MAX_TH, b.th + b.w * dt))
    b.vx += ((-LIN_K * b.dx - LIN_C * b.vx) / MASS) * dt
    b.vy += ((-LIN_K * b.dy - LIN_C * b.vy) / MASS) * dt
    b.dx += b.vx * dt
    b.dy += b.vy * dt
  }
  if (!w.alive) {
    if (w.t >= w.respawnAt) {
      w.alive = true
      w.fade = 0
      w.restTime = 0
      if (w.wobble) {
        w.bx = w.cradle.x + 30
        w.by = w.cradle.y - 320
        w.bvx = -30
      } else {
        w.bx = w.cradle.x
        w.by = w.cradle.y
        w.bvx = 0
      }
      w.bvy = 0
    }
    return
  }
  w.fade = Math.min(1, w.fade + dt / 0.12)
  w.bvy += GRAVITY * dt
  w.bx += w.bvx * dt
  w.by += w.bvy * dt
  const { l, r, t, b } = w.walls
  if (w.bx < l + BALL_R) {
    w.bx = l + BALL_R
    w.bvx = Math.abs(w.bvx) * WALL_E
  } else if (w.bx > r - BALL_R) {
    w.bx = r - BALL_R
    w.bvx = -Math.abs(w.bvx) * WALL_E
  }
  if (w.by < t + BALL_R) {
    w.by = t + BALL_R
    w.bvy = Math.abs(w.bvy) * WALL_E
  }
  if (w.by - BALL_R > b) {
    w.alive = false
    w.respawnAt = w.t + 0.9
    w.score = 0
    w.ghost.active = false
    return
  }
  let touching = false
  for (const body of w.bodies) if (collideBox(w, body)) touching = true
  w.touching = touching
  const speed = Math.hypot(w.bvx, w.bvy)
  if (touching && speed < 40) {
    w.restTime += dt
    if (w.restTime > 0.35) w.score = 0
  } else if (speed > 80) {
    w.restTime = 0
  }
}

function ghost(w: World, dt: number, wait: number): boolean {
  const g = w.ghost
  g.idle += dt
  if (!g.active) {
    if (g.idle > wait && w.alive && w.restTime > 0.3) {
      g.active = true
      g.taps = 0
      g.plan = 5 + (g.cycle % 3)
      g.cycle++
    } else return false
  }
  if (!w.alive) {
    g.active = false
    return false
  }
  const first = g.taps === 0
  const falling = w.bvy > 0 && w.by > -300
  if (!first && !falling) return false
  const bodies = w.bodies
  const target = bodies.length ? bodies[(g.aim++ * 3 + 1) % bodies.length] : null
  const tx = target ? (target.minX + target.maxX) / 2 : w.bx
  tap(w, w.bx, w.by + BALL_R)
  w.bvx = Math.max(-480, Math.min(480, (tx - w.bx) / 1.3))
  g.taps++
  if (g.taps >= g.plan) {
    g.active = false
    g.idle = 0
  }
  return true
}

function PaymentBadges() {
  return (
    <div className="rwf-pays" aria-label="Visa, Mastercard, Apple Pay, Google Pay">
      {/* Visa (logotipo vectorial limpio con ala dorada en la V) */}
      <span className="rwf-pay-pill" title="Visa">
        <svg viewBox="0 0 54 18" className="h-3.5 w-auto" aria-hidden="true">
          <path
            d="M21.2 14.2 23.4 3.8h3.1l-2.2 10.4h-3.1zm12.9-10.1c-.6-.2-1.6-.5-2.8-.5-3.1 0-5.3 1.6-5.3 3.9 0 1.7 1.6 2.6 2.8 3.2 1.2.6 1.6 1 1.6 1.5 0 .8-1 1.2-1.9 1.2-1.3 0-2-.2-3-.6l-.4-.2-.4 2.6c.8.3 2.1.6 3.5.6 3.3 0 5.4-1.6 5.5-4 0-1.3-.8-2.4-2.6-3.2-1.1-.5-1.8-.9-1.8-1.5 0-.5.6-1 1.8-1 1 0 1.8.2 2.4.4l.3.1.3-2.5zm7.9-.3h-2.4c-.7 0-1.3.2-1.6 1l-4.6 9.4h3.2l.6-1.8h4l.4 1.8h2.9l-2.5-10.4zm-3.8 6.7 1.2-3.3.3-.9.2.9.7 3.3h-2.4zM16.9 3.8l-3 7.1-.3-1.6c-.6-1.9-2.3-3.9-4.3-4.9l2.8 9.8h3.3l4.9-10.4h-3.4z"
            fill="#FFFFFF"
          />
          <path
            d="M11.1 3.8H6.1l-.1.2c3.9.9 6.5 3.2 7.5 6l-1.1-5.2c-.2-.7-.7-1-1.3-1z"
            fill="#F7B600"
          />
        </svg>
      </span>

      {/* Mastercard (rojo, naranja e intersección oficial) */}
      <span className="rwf-pay-pill" title="Mastercard">
        <svg viewBox="0 0 36 22" className="h-4 w-auto" aria-hidden="true">
          <circle cx="13" cy="11" r="7.5" fill="#EB001B" />
          <circle cx="23" cy="11" r="7.5" fill="#F79E1B" />
          <path
            d="M18 5.2a7.5 7.5 0 0 0 0 11.6 7.5 7.5 0 0 0 0-11.6z"
            fill="#FF5F00"
          />
        </svg>
      </span>

      {/* Apple Pay */}
      <span className="rwf-pay-pill" title="Apple Pay">
        <svg viewBox="0 0 54 18" className="h-3.5 w-auto text-white" aria-hidden="true">
          <path
            d="M11.6 4.7c.5-.6.8-1.4.7-2.2-.7 0-1.6.5-2.1 1.1-.4.5-.8 1.3-.7 2.1.8.1 1.6-.4 2.1-1zm.7 1.2c-1.2-.1-2.2.7-2.8.7-.6 0-1.5-.6-2.4-.6-1.2 0-2.4.7-3 1.8-1.3 2.2-.3 5.5.9 7.3.6.9 1.3 1.9 2.3 1.8.9 0 1.3-.6 2.4-.6s1.4.6 2.4.6c1 0 1.6-.9 2.2-1.8.7-1 1-2 1-2.1-.1 0-1.9-.7-1.9-2.9 0-1.8 1.5-2.7 1.6-2.8-.9-1.3-2.2-1.4-2.7-1.4z"
            fill="currentColor"
          />
          <text
            x="20"
            y="13.5"
            fill="currentColor"
            fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
            fontWeight="600"
            fontSize="11.5"
            letterSpacing="-0.2"
          >
            Pay
          </text>
        </svg>
      </span>

      {/* Google Pay (G multicolor oficial + Pay) */}
      <span className="rwf-pay-pill" title="Google Pay">
        <svg viewBox="0 0 58 18" className="h-3.5 w-auto" aria-hidden="true">
          <path
            d="M15.8 9.2c0-.5 0-1-.1-1.4H9.2v2.7h3.7c-.2.9-.7 1.6-1.4 2.1v1.7h2.3c1.3-1.2 2-3 2-5.1z"
            fill="#4285F4"
          />
          <path
            d="M9.2 15.9c1.9 0 3.5-.6 4.6-1.7l-2.3-1.7c-.6.4-1.4.7-2.3.7-1.8 0-3.3-1.2-3.8-2.8H3v1.8c1.2 2.3 3.5 3.7 6.2 3.7z"
            fill="#34A853"
          />
          <path
            d="M5.4 10.4c-.1-.4-.2-.9-.2-1.4s.1-1 .2-1.4V5.8H3C2.5 6.8 2.2 7.9 2.2 9s.3 2.2.8 3.2l2.4-1.8z"
            fill="#FBBC05"
          />
          <path
            d="M9.2 4.8c1 0 1.9.4 2.7 1.1l2-2c-1.2-1.1-2.8-1.8-4.7-1.8-2.7 0-5 1.4-6.2 3.7l2.4 1.8c.5-1.6 2-2.8 3.8-2.8z"
            fill="#EA4335"
          />
          <text
            x="21"
            y="13.2"
            fill="#FFFFFF"
            fontFamily="-apple-system, BlinkMacSystemFont, sans-serif"
            fontWeight="600"
            fontSize="11.5"
            letterSpacing="-0.2"
          >
            Pay
          </text>
        </svg>
      </span>
    </div>
  )
}

const CSS = `
.rwf-root{position:relative;width:100%;isolation:isolate;overflow:hidden;container-type:inline-size;display:flex;flex-direction:column;justify-content:space-between;background:#000000;color:#ffffff;font-family:var(--font-sans);-webkit-tap-highlight-color:transparent}
.rwf-canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none;z-index:0}
.rwf-top{position:relative;z-index:1;width:100%;max-width:80rem;margin:0 auto;display:grid;grid-template-columns:1fr 1.35fr 1fr;align-items:start;padding:clamp(56px,5.5cqw,84px) clamp(24px,2.4cqw,32px) 48px;column-gap:clamp(24px,3.2cqw,48px);row-gap:40px;box-sizing:border-box}
.rwf-col{display:flex;flex-direction:column;gap:10px;min-width:0;font-size:14px;line-height:1.5;font-weight:400;letter-spacing:0.01em}
.rwf-kicker{margin:0 0 6px;font-size:11.5px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:rgba(255,255,255,0.65)}
.rwf-nav{align-items:flex-start;text-align:left}
.rwf-center{align-items:center;text-align:center;gap:18px}
.rwf-legal{align-items:flex-end;text-align:right}
.rwf-logo{height:124px;max-width:100%;width:auto;object-fit:contain;display:block}
.rwf-desc{margin:0;max-width:36ch;font-size:14px;line-height:1.65;color:rgba(255,255,255,0.9)}
.rwf-pays{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px;margin-top:4px;max-width:100%}
.rwf-pay-pill{display:inline-flex;align-items:center;justify-content:center;height:30px;padding:0 11px;border-radius:6px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.06);color:#ffffff}
.rwf-gap{height:12px}
.rwf-a{display:inline-flex;align-items:center;padding:2px 0;color:rgba(255,255,255,0.94);text-decoration:none;width:max-content;max-width:100%;overflow-wrap:anywhere;border-radius:2px;transition:color .15s ease}
.rwf-a:hover{color:#F09BC2;text-decoration:underline;text-underline-offset:3px}
.rwf-m{color:rgba(255,255,255,0.72);font-size:13px;line-height:1.5}
.rwf-copy{grid-column:1/-1;text-align:center;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;padding-top:14px;border-top:1px solid rgba(255,255,255,0.1)}
.rwf-a:focus-visible{outline:2px solid #F09BC2;outline-offset:2px}
.rwf-stage{flex:1 0 clamp(200px,24cqw,320px);pointer-events:none}
.rwf-bar{position:relative;z-index:1;width:100%;max-width:80rem;margin:0 auto;display:flex;justify-content:flex-end;align-items:baseline;gap:14px;padding:0 clamp(24px,2.4cqw,32px) clamp(18px,1.8cqw,24px);font-size:12px;color:rgba(255,255,255,0.68);pointer-events:none;font-variant-numeric:tabular-nums;box-sizing:border-box}
.rwf-bar b{font-weight:600;color:#ffffff}
.rwf-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.rwf-sr:focus-visible{position:absolute;z-index:2;left:clamp(20px,2.4cqw,32px);bottom:clamp(10px,1cqw,16px);width:auto;height:auto;margin:0;clip:auto;overflow:visible;padding:6px 12px;border-radius:999px;background:#ffffff;color:#000000;font:inherit;font-size:13px;outline:2px solid #F09BC2;outline-offset:2px}
@container (max-width:760px){
  .rwf-top{grid-template-columns:1fr 1fr;column-gap:32px;row-gap:32px;padding:52px 24px 32px}
  .rwf-col{gap:4px;font-size:14.5px}
  .rwf-center{grid-column:1/-1;order:-1;gap:18px;padding-bottom:8px}
  .rwf-logo{height:112px}
  .rwf-desc{font-size:14.5px;max-width:40ch}
  .rwf-kicker{font-size:12px;margin-bottom:8px}
  .rwf-nav{align-items:flex-start;text-align:left}
  .rwf-legal{align-items:flex-end;text-align:right}
  .rwf-a{padding:5px 0}
  .rwf-pays{gap:10px;margin-top:6px}
  .rwf-pay-pill{height:32px;padding:0 12px}
  .rwf-stage{flex:1 0 clamp(180px,42cqw,240px)}
  .rwf-bar{justify-content:center;flex-wrap:wrap;gap:6px 16px;padding:0 24px 28px;font-size:12.5px}
}
@container (max-width:520px){
  .rwf-top{grid-template-columns:1fr 1fr;column-gap:20px;row-gap:24px;padding:36px 20px 24px}
  .rwf-col{gap:2px;font-size:14px}
  .rwf-center{grid-column:1/-1;order:-1;gap:14px;padding-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.12)}
  .rwf-logo{height:100px}
  .rwf-desc{font-size:14px;line-height:1.6;max-width:34ch}
  .rwf-kicker{font-size:11.5px;margin-bottom:8px}
  .rwf-nav{align-items:flex-start;text-align:left}
  .rwf-legal{align-items:flex-end;text-align:right}
  .rwf-a{padding:4px 0;font-size:14px}
  .rwf-gap{height:10px}
  .rwf-m{font-size:12.5px}
  .rwf-stage{flex:1 0 clamp(175px,46cqw,220px)}
  .rwf-bar{padding:0 20px 30px;font-size:12.5px;gap:6px 14px}
}
`

const STORE = "rally-wordmark-footer:best"

function readBest(): number {
  try {
    const v = Number(window.localStorage.getItem(STORE))
    return Number.isFinite(v) && v > 0 ? Math.floor(v) : 0
  } catch {
    return 0
  }
}

function writeBest(v: number) {
  try {
    window.localStorage.setItem(STORE, String(v))
  } catch {
    /* storage blocked */
  }
}

export default function RallyWordmarkFooter({
  word = "HairCo",
  logoSrc,
  logoAlt = "Hair Co.",
  headline = "",
  showPaymentIcons = true,
  navTitle = "Navegación",
  links = [],
  legalTitle = "Legal",
  legalLinks = [],
  copyright = [],
  hint = "Toca la bola",
  scoreLabel = "Puntos",
  bestLabel = "Récord",
  tapAriaLabel = "Golpear la bola",
  ballColor = "#E91E63",
  autoPlay = true,
  height = "clamp(760px, 94svh, 980px)",
  className,
  style,
}: RallyWordmarkFooterProps) {
  const rootRef = useRef<HTMLElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const topRef = useRef<HTMLDivElement | null>(null)
  const barRef = useRef<HTMLDivElement | null>(null)
  const worldRef = useRef<World | null>(null)
  const viewRef = useRef({ s: 1, ox: 0, oy: 0 })
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const stored = readBest()
    setBest(stored)

    let extent = layoutSerifWord(ctx, word)
    let world: World = {
      bodies: extent.bodies,
      bx: 0,
      by: 0,
      bvx: 0,
      bvy: 0,
      alive: true,
      fade: 1,
      t: 0,
      respawnAt: 0,
      restTime: 0,
      touching: false,
      score: 0,
      best: stored,
      cradle: restSpot(extent.bodies),
      walls: { l: extent.minX - 40, r: extent.maxX + 40, t: extent.minY - 600, b: 60 },
      wobble: true,
      ghost: { active: false, taps: 0, plan: 6, idle: 0, cycle: 0, aim: 0 },
    }
    world.bx = world.cradle.x
    world.by = world.cradle.y
    worldRef.current = world

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    world.wobble = !reduce.matches

    let W = 0
    let H = 0
    let dpr = 1
    const layout = () => {
      const r = root.getBoundingClientRect()
      W = r.width
      H = r.height
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.max(1, Math.round(W * dpr))
      canvas.height = Math.max(1, Math.round(H * dpr))
      const topBottom = topRef.current ? topRef.current.getBoundingClientRect().bottom - r.top : 0
      const barH = barRef.current ? barRef.current.getBoundingClientRect().height : 0
      const inkW = extent.maxX - extent.minX
      const inkH = extent.maxY - extent.minY
      const isCompact = W <= 760
      const bottom = Math.max(barH + (isCompact ? 24 : 22), W * 0.028)
      const topBuffer = isCompact ? 24 : Math.max(72, W * 0.075)
      const room = Math.max(100, H - topBottom - bottom - topBuffer)
      const widthFactor = isCompact ? 0.9 : 0.88
      const s = Math.max(0.05, Math.min((W * widthFactor) / inkW, room / inkH))
      const ox = (W - inkW * s) / 2 - extent.minX * s
      const oy = H - bottom - extent.maxY * s
      viewRef.current = { s, ox, oy }
      world.walls = { l: -ox / s, r: (W - ox) / s, t: -oy / s, b: (H - oy) / s }
    }
    layout()

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        extent = layoutSerifWord(ctx, word)
        world.bodies = extent.bodies
        world.cradle = restSpot(extent.bodies)
        world.bx = world.cradle.x
        world.by = world.cradle.y
        layout()
        draw()
      })
    }

    const ro = new ResizeObserver(layout)
    ro.observe(root)
    if (topRef.current) ro.observe(topRef.current)

    const draw = () => {
      const { s, ox, oy } = viewRef.current
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy)
      ctx.font = FONT_SPEC
      ctx.textBaseline = "alphabetic"

      for (const b of world.bodies) {
        ctx.save()
        ctx.translate(b.pivot.x + b.dx, b.pivot.y + b.dy)
        ctx.rotate(b.th)
        ctx.translate(-b.pivot.x, -b.pivot.y)

        if (b.isFlag) {
          // Colores vibrantes de la bandera de Colombia
          const grad = ctx.createLinearGradient(0, b.minY, 0, b.maxY)
          grad.addColorStop(0, "#FCD116")
          grad.addColorStop(0.5, "#FCD116")
          grad.addColorStop(0.5, "#185AE1")
          grad.addColorStop(0.75, "#185AE1")
          grad.addColorStop(0.75, "#DC1834")
          grad.addColorStop(1, "#DC1834")
          ctx.fillStyle = grad
        } else {
          ctx.fillStyle = "#ffffff"
        }

        ctx.fillText(b.ch, b.x, 0)
        ctx.restore()
      }

      if (world.alive) {
        ctx.globalAlpha = world.fade
        ctx.fillStyle = ballColor
        ctx.beginPath()
        ctx.arc(world.bx, world.by, BALL_R, 0, Math.PI * 2)
        ctx.fill()
        ctx.globalAlpha = 1
      }
    }

    let visible = false
    let shown = -1
    let shownBest = stored
    let last = performance.now()
    let acc = 0
    let raf = 0
    const H_STEP = 1 / 240

    const stopLoop = () => {
      if (raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }

    const loop = (now: number) => {
      if (!visible || document.hidden) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      world.wobble = !reduce.matches
      acc += dt
      while (acc >= H_STEP) {
        if (autoPlay && !reduce.matches) ghost(world, H_STEP, 2.4)
        step(world, H_STEP)
        acc -= H_STEP
      }
      draw()
      if (world.score !== shown) {
        shown = world.score
        setScore(shown)
      }
      if (world.best !== shownBest) {
        shownBest = world.best
        setBest(shownBest)
        writeBest(shownBest)
      }
    }

    const startLoop = () => {
      if (!raf && visible && !document.hidden) {
        last = performance.now()
        acc = 0
        raf = requestAnimationFrame(loop)
      }
    }

    // Frame estático inicial sin consumir CPU/GPU hasta que el footer sea visible
    draw()

    const io = new IntersectionObserver((e) => {
      visible = e.some((x) => x.isIntersecting)
      if (visible) startLoop()
      else stopLoop()
    })
    io.observe(root)

    const onVisibility = () => {
      if (document.hidden) stopLoop()
      else if (visible) startLoop()
    }
    document.addEventListener("visibilitychange", onVisibility)

    const toWorldPt = (e: PointerEvent): Pt => {
      const r = root.getBoundingClientRect()
      const { s, ox, oy } = viewRef.current
      return { x: (e.clientX - r.left - ox) / s, y: (e.clientY - r.top - oy) / s }
    }
    const slop = () => Math.max(BALL_R * 1.2, 22 / viewRef.current.s)
    const userTap = (p: Pt) => {
      world.ghost.active = false
      world.ghost.idle = 0
      if (tap(world, p.x, p.y) && world.score > world.best) world.best = world.score
    }
    const onDown = (e: PointerEvent) => {
      world.ghost.idle = 0
      const target = e.target as HTMLElement | null
      if (target && target.closest("a,button,input,label,form")) return
      const p = toWorldPt(e)
      if (hitsBall(world, p.x, p.y, slop())) {
        e.preventDefault()
        userTap(p)
      }
    }
    const onMove = (e: PointerEvent) => {
      const p = toWorldPt(e)
      const over = hitsBall(world, p.x, p.y, slop())
      if (over) {
        world.ghost.idle = 0
        world.ghost.active = false
      }
      root.style.cursor = over ? "pointer" : ""
    }
    root.addEventListener("pointerdown", onDown)
    root.addEventListener("pointermove", onMove)
    const onKeyTap = () => userTap({ x: world.bx, y: world.by + BALL_R })
    root.addEventListener("rally-tap", onKeyTap)

    return () => {
      stopLoop()
      document.removeEventListener("visibilitychange", onVisibility)
      ro.disconnect()
      io.disconnect()
      root.removeEventListener("pointerdown", onDown)
      root.removeEventListener("pointermove", onMove)
      root.removeEventListener("rally-tap", onKeyTap)
    }
  }, [word, ballColor, autoPlay])

  return (
    <footer
      ref={rootRef}
      className={"rwf-root" + (className ? " " + className : "")}
      style={{ minHeight: height, ...style }}
    >
      <style>{CSS}</style>
      <canvas ref={canvasRef} className="rwf-canvas" role="img" aria-label={word} />

      <div ref={topRef} className="rwf-top">
        {/* Izquierda: Navegación */}
        <nav className="rwf-col rwf-nav" aria-label="Footer">
          <p className="rwf-kicker">{navTitle}</p>
          {links.map((l) => (
            <a key={l.label} className="rwf-a" href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>

        {/* Centro: Logo grande + Descripción + Iconos de pago minimalistas */}
        <div className="rwf-col rwf-center">
          {logoSrc && <img src={logoSrc} alt={logoAlt} className="rwf-logo" />}
          {headline && <p className="rwf-desc">{headline}</p>}
          {showPaymentIcons && <PaymentBadges />}
        </div>

        {/* Derecha: Avisos legales */}
        <div className="rwf-col rwf-legal">
          <p className="rwf-kicker">{legalTitle}</p>
          {legalLinks.map((l) => (
            <a key={l.label} className="rwf-a" href={l.href}>
              {l.label}
            </a>
          ))}
        </div>

        {/* Abajo centrado: Copyright */}
        {copyright.length > 0 && (
          <div className="rwf-copy">
            {copyright.map((l) => (
              <span key={l} className="rwf-m">
                {l}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="rwf-stage" aria-hidden="true" />

      <div ref={barRef} className="rwf-bar">
        <span>{hint}</span>
        <span>
          {scoreLabel} <b>{score}</b>
        </span>
        <span>
          {bestLabel} <b>{best}</b>
        </span>
      </div>

      <button
        type="button"
        className="rwf-sr"
        onClick={() => rootRef.current && rootRef.current.dispatchEvent(new Event("rally-tap"))}
      >
        {tapAriaLabel}
      </button>
    </footer>
  )
}
