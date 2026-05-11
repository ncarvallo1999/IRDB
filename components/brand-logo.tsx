"use client"

import Image from "next/image"

interface BrandLogoProps {
  size?: "sm" | "md"
  className?: string
}

export function BrandLogo({ size = "sm", className = "" }: BrandLogoProps) {
  const height = size === "sm" ? 44 : 56
  const width = size === "sm" ? 176 : 224

  return (
    <Image
      src="/images/logo.png"
      alt="TRUE I/O"
      width={width}
      height={height}
      className={`object-contain ${className}`}
      priority
    />
  )
}
