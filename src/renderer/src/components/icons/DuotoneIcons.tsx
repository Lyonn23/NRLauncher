import React from 'react'

interface IconProps {
  className?: string
  active?: boolean
}

/**
 * Crisp geometric tactical SVG icon set designed for NRLauncher's
 * obsidian & crimson interface (no emoji-like fills or rounded blobs).
 */

export function IconHome({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 transition-colors duration-150 ${
        active ? 'text-[#ff6b74]' : 'text-[#8e8a98] group-hover:text-[#f4f1ee]'
      } ${className}`}
    >
      {/* Subtle architectural plane when active */}
      <path
        d="M4.2 9L10 4.2L15.8 9V16.2H4.2V9Z"
        fill="currentColor"
        fillOpacity={active ? 0.14 : 0}
      />
      {/* Sharp Torii-inspired gabled roof */}
      <path
        d="M2.2 9.2L10 3.2L17.8 9.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
        className="nr-ico-lift"
      />
      {/* Clean outer walls */}
      <path
        d="M4.5 7.8V16.5H15.5V7.8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Crisp doorway */}
      <path
        d="M8.5 16.5V11.8H11.5V16.5"
        stroke={active ? '#f4f1ee' : 'currentColor'}
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function IconMods({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 transition-colors duration-150 ${
        active ? 'text-[#ff6b74]' : 'text-[#8e8a98] group-hover:text-[#f4f1ee]'
      } ${className}`}
    >
      {/* Top voxel face subtle tint */}
      <path
        d="M10 2.6L16.4 6.3L10 10L3.6 6.3L10 2.6Z"
        fill="currentColor"
        fillOpacity={active ? 0.2 : 0.08}
        className="nr-ico-lift"
      />
      {/* Isometric 3D cube outline */}
      <path
        d="M10 2.6L16.4 6.3V13.7L10 17.4L3.6 13.7V6.3L10 2.6Z"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="miter"
      />
      {/* Internal wireframe */}
      <path
        d="M3.8 6.4L10 10M16.2 6.4L10 10M10 10V17.2"
        stroke={active ? '#f4f1ee' : 'currentColor'}
        strokeOpacity={active ? 0.9 : 0.65}
        strokeWidth="1.4"
      />
    </svg>
  )
}

export function IconConsole({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 transition-colors duration-150 ${
        active ? 'text-[#ff6b74]' : 'text-[#8e8a98] group-hover:text-[#f4f1ee]'
      } ${className}`}
    >
      <rect
        x="2.5"
        y="3.8"
        width="15"
        height="12.4"
        rx="1.5"
        fill="currentColor"
        fillOpacity={active ? 0.12 : 0}
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <path
        d="M5.8 7.8L8.6 10L5.8 12.2"
        stroke={active ? '#f4f1ee' : 'currentColor'}
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M10.4 12.2H14.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="square"
        className="nr-ico-nudge"
      />
    </svg>
  )
}

export function IconSettings({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 transition-colors duration-150 ${
        active ? 'text-[#ff6b74]' : 'text-[#8e8a98] group-hover:text-[#f4f1ee]'
      } ${className}`}
    >
      <g className="nr-ico-spin">
        {/* Sharp hexagonal mechanical nut */}
        <path
          d="M10 2.5L16.5 6.25V13.75L10 17.5L3.5 13.75V6.25L10 2.5Z"
          fill="currentColor"
          fillOpacity={active ? 0.12 : 0}
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinejoin="miter"
        />
        <circle
          cx="10"
          cy="10"
          r="2.6"
          stroke={active ? '#f4f1ee' : 'currentColor'}
          strokeWidth="1.55"
        />
      </g>
    </svg>
  )
}

export function IconFolder({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 transition-colors duration-150 ${
        active ? 'text-[#ff6b74]' : 'text-[#9e99a8] group-hover:text-[#f4f1ee]'
      } ${className}`}
    >
      <path
        d="M2.5 4.8H8L9.6 6.8H17.5V15.5H2.5V4.8Z"
        fill="currentColor"
        fillOpacity={active ? 0.14 : 0.05}
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="miter"
      />
      <path
        d="M2.5 8.8H17.5"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        className="nr-ico-lift"
      />
    </svg>
  )
}

export function IconWiki({ className = 'w-4 h-4' }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 text-[#9e99a8] group-hover:text-[#ff6b74] transition-colors duration-150 ${className}`}
    >
      {/* Crisp open codex */}
      <path
        d="M2.8 4.4H7.6L10 5.8L12.4 4.4H17.2V15.4H12.4L10 16.8L7.6 15.4H2.8V4.4Z"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
      <path d="M10 5.8V16.6" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M12.4 8.2H14.8M12.4 10.8H14.4"
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="1.35"
        strokeLinecap="square"
        className="nr-ico-nudge"
      />
    </svg>
  )
}

export function IconStore({ className = 'w-4 h-4' }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 text-[#9e99a8] group-hover:text-[#ffd86b] transition-colors duration-150 ${className}`}
    >
      {/* Faceted crystal / VIP crest */}
      <path
        d="M6.2 3.8H13.8L17.2 8.2L10 16.6L2.8 8.2L6.2 3.8Z"
        fill="currentColor"
        fillOpacity="0.08"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
        className="nr-ico-lift"
      />
      <path
        d="M3 8.2H17M6.3 3.9L7.8 8.2L10 16.4L12.2 8.2L13.7 3.9"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
    </svg>
  )
}

export function IconGlobe({ className = 'w-4 h-4' }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 text-[#9e99a8] group-hover:text-[#ff6b74] transition-colors duration-150 ${className}`}
    >
      <circle
        cx="10"
        cy="10"
        r="7.2"
        fill="currentColor"
        fillOpacity="0.05"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <ellipse
        cx="10"
        cy="10"
        rx="3.2"
        ry="7.2"
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="1.35"
      />
      <path d="M3 10H17" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.35" />
    </svg>
  )
}

export function IconServer({ className = 'w-4 h-4', active = false }: IconProps): JSX.Element {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`nr-duotone-icon shrink-0 text-[#b0abb4] ${className}`}
    >
      <rect
        x="2.8"
        y="3.5"
        width="14.4"
        height="5.2"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="2.8"
        y="11.3"
        width="14.4"
        height="5.2"
        rx="1.2"
        fill="currentColor"
        fillOpacity="0.06"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M5.5 6.1H9.5M5.5 13.9H9.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.4" strokeLinecap="square" />
      <circle cx="14.2" cy="6.1" r="1.1" fill={active ? '#3ddc84' : '#ffd86b'} />
      <circle cx="14.2" cy="13.9" r="1.1" fill="#ff6b74" />
    </svg>
  )
}
