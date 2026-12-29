import React from 'react'

interface IconProps {
  className?: string
  active?: boolean
}

const BODY_IDLE = '#b8b3c2'
const BODY_ACTIVE = '#f4f1ee'
const ACCENT_IDLE = '#d92b38'
const ACCENT_ACTIVE = '#ff6b74'

export function IconHome({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <path
        d="M2.5 7.4L8 2.8L13.5 7.4V13.2C13.5 13.75 13.05 14.2 12.5 14.2H3.5C2.95 14.2 2.5 13.75 2.5 13.2V7.4Z"
        fill={active ? BODY_ACTIVE : BODY_IDLE}
        fillOpacity={active ? 0.92 : 0.55}
      />
      <rect
        x="6.25"
        y="9.2"
        width="3.5"
        height="5"
        rx="1"
        className="nr-ico-lift"
        fill={active ? ACCENT_ACTIVE : ACCENT_IDLE}
      />
    </svg>
  )
}

export function IconMods({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <rect
        x="2.2"
        y="5.6"
        width="11.6"
        height="8.4"
        rx="1.6"
        fill={active ? BODY_ACTIVE : BODY_IDLE}
        fillOpacity={active ? 0.9 : 0.55}
      />
      <path
        d="M1.8 4.4C1.8 3.63 2.43 3 3.2 3H12.8C13.57 3 14.2 3.63 14.2 4.4V5.4H1.8V4.4Z"
        className="nr-ico-lift"
        fill={active ? ACCENT_ACTIVE : ACCENT_IDLE}
      />
      <rect x="6.5" y="7.5" width="3" height="1.5" rx="0.75" fill="#090b10" fillOpacity="0.65" />
    </svg>
  )
}

export function IconConsole({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <rect
        x="1.8"
        y="2.6"
        width="12.4"
        height="10.8"
        rx="1.8"
        fill={active ? BODY_ACTIVE : BODY_IDLE}
        fillOpacity={active ? 0.88 : 0.5}
      />
      <path
        d="M4.6 6L6.9 8L4.6 10"
        stroke="#090b10"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="8.2"
        y="9.2"
        width="3.6"
        height="1.6"
        rx="0.8"
        className="nr-ico-nudge"
        fill={active ? ACCENT_ACTIVE : ACCENT_IDLE}
      />
    </svg>
  )
}

export function IconSettings({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <g className="nr-ico-spin">
        <path
          d="M6.8 1.8H9.2L9.6 3.5C10.1 3.7 10.6 3.95 11 4.3L12.6 3.7L13.8 5.8L12.5 7C12.56 7.32 12.6 7.66 12.6 8C12.6 8.34 12.56 8.68 12.5 9L13.8 10.2L12.6 12.3L11 11.7C10.6 12.05 10.1 12.3 9.6 12.5L9.2 14.2H6.8L6.4 12.5C5.9 12.3 5.4 12.05 5 11.7L3.4 12.3L2.2 10.2L3.5 9C3.44 8.68 3.4 8.34 3.4 8C3.4 7.66 3.44 7.32 3.5 7L2.2 5.8L3.4 3.7L5 4.3C5.4 3.95 5.9 3.7 6.4 3.5L6.8 1.8Z"
          fill={active ? BODY_ACTIVE : BODY_IDLE}
          fillOpacity={active ? 0.9 : 0.55}
        />
        <circle cx="8" cy="8" r="2.3" fill={active ? ACCENT_ACTIVE : ACCENT_IDLE} />
      </g>
    </svg>
  )
}

export function IconFolder({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <path
        d="M1.8 4.2C1.8 3.43 2.43 2.8 3.2 2.8H6.2L7.5 4.3H12.8C13.57 4.3 14.2 4.93 14.2 5.7V6.6H1.8V4.2Z"
        fill={active ? ACCENT_ACTIVE : '#ffd86b'}
      />
      <rect
        x="1.8"
        y="5.6"
        width="12.4"
        height="7.8"
        rx="1.5"
        className="nr-ico-lift"
        fill={active ? BODY_ACTIVE : BODY_IDLE}
        fillOpacity={0.85}
      />
    </svg>
  )
}

export function IconWiki({ className = 'w-4 h-4' }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <rect x="2.4" y="2.2" width="11.2" height="11.6" rx="1.6" fill={BODY_IDLE} fillOpacity="0.82" />
      <rect x="2.4" y="2.2" width="3" height="11.6" rx="1" fill={ACCENT_IDLE} />
      <rect x="7" y="5" width="4.6" height="1.3" rx="0.65" fill="#090b10" fillOpacity="0.7" />
      <rect x="7" y="7.8" width="3.6" height="1.3" rx="0.65" fill="#090b10" fillOpacity="0.7" />
    </svg>
  )
}

export function IconStore({ className = 'w-4 h-4' }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <path
        d="M5.5 5.4V4.4C5.5 3.02 6.62 1.9 8 1.9C9.38 1.9 10.5 3.02 10.5 4.4V5.4"
        stroke="#ffd86b"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="nr-ico-lift"
      />
      <rect x="2.5" y="5.2" width="11" height="8.8" rx="1.6" fill={BODY_IDLE} fillOpacity="0.85" />
      <circle cx="8" cy="9.5" r="1.5" fill="#ffd86b" />
    </svg>
  )
}

export function IconGlobe({ className = 'w-4 h-4' }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <circle cx="8" cy="8" r="6" fill={BODY_IDLE} fillOpacity="0.75" />
      <ellipse cx="8" cy="8" rx="2.7" ry="6" fill={ACCENT_IDLE} fillOpacity="0.85" />
      <rect x="2.2" y="7.3" width="11.6" height="1.4" fill="#090b10" fillOpacity="0.55" />
    </svg>
  )
}

export function IconServer({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 ${className}`}
    >
      <rect x="2.2" y="2.4" width="11.6" height="4.8" rx="1.2" fill={BODY_IDLE} fillOpacity="0.85" />
      <rect x="2.2" y="8.8" width="11.6" height="4.8" rx="1.2" fill={BODY_IDLE} fillOpacity="0.6" />
      <circle cx="11.3" cy="4.8" r="1" fill={active ? '#3ddc84' : '#ffd86b'} />
      <circle cx="11.3" cy="11.2" r="1" fill={ACCENT_ACTIVE} />
    </svg>
  )
}
