import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error' | 'outline';
  className?: string;
  children?: React.ReactNode;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variants = {
    default: "bg-primary text-white",
    accent: "bg-accent text-white",
    success: "bg-green-100 text-green-800",
    warning: "bg-yellow-100 text-yellow-800",
    error: "bg-red-100 text-red-800",
    outline: "text-text-gray border border-soft-gray"
  }
  return (
    <div className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase transition-colors", variants[variant], className)} {...props} />
  )
}
