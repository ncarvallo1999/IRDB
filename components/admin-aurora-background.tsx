"use client"

export function AdminAuroraBackground({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden" style={{ backgroundColor: '#060918' }}>
      {/* Subtle gold radial glow at top */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] pointer-events-none z-0"
        style={{ background: 'radial-gradient(ellipse at center top, rgba(200,169,110,0.06) 0%, transparent 70%)' }}
      />
      {/* Layered waves at the bottom */}
      <div aria-hidden="true" className="fixed inset-x-0 bottom-0 z-0 pointer-events-none">
        <svg
          viewBox="0 0 1440 500"
          preserveAspectRatio="none"
          className="w-full h-[45vh] min-h-[280px] max-h-[450px]"
        >
          {/* Wave 1 - Teal, back layer */}
          <path
            fill="#0ea5e9"
            fillOpacity="0.12"
            className="admin-wave admin-wave-1"
          >
            <animate
              attributeName="d"
              dur="14s"
              repeatCount="indefinite"
              values="
                M0,120 C240,40 480,180 720,100 C960,20 1200,140 1440,60 L1440,500 L0,500 Z;
                M0,80 C240,160 480,60 720,140 C960,220 1200,80 1440,120 L1440,500 L0,500 Z;
                M0,120 C240,40 480,180 720,100 C960,20 1200,140 1440,60 L1440,500 L0,500 Z
              "
            />
          </path>

          {/* Wave 2 - Blue */}
          <path
            fill="#3b82f6"
            fillOpacity="0.18"
            className="admin-wave admin-wave-2"
          >
            <animate
              attributeName="d"
              dur="12s"
              repeatCount="indefinite"
              values="
                M0,180 C240,80 480,260 720,160 C960,60 1200,200 1440,120 L1440,500 L0,500 Z;
                M0,140 C240,220 480,120 720,200 C960,280 1200,140 1440,180 L1440,500 L0,500 Z;
                M0,180 C240,80 480,260 720,160 C960,60 1200,200 1440,120 L1440,500 L0,500 Z
              "
            />
          </path>

          {/* Wave 3 - Royal blue */}
          <path
            fill="#1d4ed8"
            fillOpacity="0.28"
            className="admin-wave admin-wave-3"
          >
            <animate
              attributeName="d"
              dur="10s"
              repeatCount="indefinite"
              values="
                M0,240 C240,140 480,320 720,220 C960,120 1200,260 1440,180 L1440,500 L0,500 Z;
                M0,200 C240,280 480,180 720,260 C960,340 1200,200 1440,240 L1440,500 L0,500 Z;
                M0,240 C240,140 480,320 720,220 C960,120 1200,260 1440,180 L1440,500 L0,500 Z
              "
            />
          </path>

          {/* Wave 4 - Deep navy-blue */}
          <path
            fill="#1e3a8a"
            fillOpacity="0.45"
            className="admin-wave admin-wave-4"
          >
            <animate
              attributeName="d"
              dur="11s"
              repeatCount="indefinite"
              values="
                M0,300 C240,200 480,380 720,280 C960,180 1200,320 1440,240 L1440,500 L0,500 Z;
                M0,260 C240,340 480,240 720,320 C960,400 1200,260 1440,300 L1440,500 L0,500 Z;
                M0,300 C240,200 480,380 720,280 C960,180 1200,320 1440,240 L1440,500 L0,500 Z
              "
            />
          </path>

          {/* Wave 5 - Near-background navy, front layer */}
          <path
            fill="#060918"
            fillOpacity="0.75"
            className="admin-wave admin-wave-5"
          >
            <animate
              attributeName="d"
              dur="9s"
              repeatCount="indefinite"
              values="
                M0,360 C240,260 480,440 720,340 C960,240 1200,380 1440,300 L1440,500 L0,500 Z;
                M0,320 C240,400 480,300 720,380 C960,460 1200,320 1440,360 L1440,500 L0,500 Z;
                M0,360 C240,260 480,440 720,340 C960,240 1200,380 1440,300 L1440,500 L0,500 Z
              "
            />
          </path>
        </svg>
      </div>

      {/* Page content sits above */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}
