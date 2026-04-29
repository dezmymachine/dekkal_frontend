import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest",
  {
    variants: {
      variant: {
        // Default solid badge
        default: "border-transparent bg-white text-brand-bg",
        // Risk level badges
        low: "border-emerald-500/30 bg-emerald-500/20 text-emerald-400",
        moderate: "border-yellow-500/40 bg-yellow-500/20 text-yellow-300",
        high: "border-orange-500/40 bg-orange-500/20 text-orange-400",
        extreme: "border-red-500/40 bg-red-500/20 text-red-400",
        // Brand variants
        glass: "border-brand-border bg-white/5 text-white/70",
        outline: "border-brand-border bg-transparent text-white/70",
        // Status badges
        success: "border-emerald-500/30 bg-emerald-500/20 text-emerald-400",
        warning: "border-yellow-500/40 bg-yellow-500/20 text-yellow-300",
        // Accent — lime high-vis
        accent: "border-brand-lime/30 bg-brand-lime/10 text-brand-lime",
        // Purple brand
        brand: "border-brand-purple/50 bg-brand-purple/20 text-brand-purple",
      },
      size: {
        default: "px-2.5 py-1 text-[10px]",
        sm: "px-2 py-0.5 text-[9px]",
        lg: "px-3 py-1.5 text-xs",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, size, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props} />
  )
}

export { Badge, badgeVariants }