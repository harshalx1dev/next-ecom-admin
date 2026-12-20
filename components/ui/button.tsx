import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold cursor-pointer select-none transition-[background-color,border-color,color,transform,filter] duration-200 ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:brightness-95 hover:-translate-y-px dark:hover:brightness-110",
        destructive:
          "bg-destructive text-destructive-foreground hover:brightness-95 dark:hover:brightness-110",
        outline:
          "border border-border bg-card text-foreground hover:border-muted-foreground hover:bg-accent",
        secondary:
          "bg-secondary text-secondary-foreground border border-border hover:border-muted-foreground",
        ghost:
          "text-muted-foreground hover:bg-accent hover:text-foreground",
        link: "text-chart underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2 has-[>svg]:px-3.5 max-md:h-11",
        sm: "h-9 rounded-lg gap-1.5 px-3 has-[>svg]:px-2.5 max-md:h-11",
        lg: "h-11 px-6 has-[>svg]:px-4",
        icon: "size-10 max-md:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
