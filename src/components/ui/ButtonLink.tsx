import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * NIVASA call-to-action link. Square corners, hairline brass, 600ms hover ease.
 *  primary — filled brass; the single most important action in a view
 *  outline — brass hairline frame; secondary action
 *  quiet   — text with a brass underline that draws left→right
 */
const buttonLink = cva(
  "group relative inline-flex min-h-12 items-center justify-center gap-3 text-label-lg uppercase transition-colors duration-hover-ease ease-hover-ease",
  {
    variants: {
      variant: {
        primary:
          "border border-champagne-brass bg-champagne-brass px-gutter-xl text-obsidian hover:bg-transparent hover:text-champagne-brass",
        outline:
          "border border-travertine/40 px-gutter-xl text-travertine hover:border-champagne-brass hover:text-champagne-brass",
        quiet: "text-travertine hover:text-champagne-brass",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

type Props = AnchorHTMLAttributes<HTMLAnchorElement> &
  VariantProps<typeof buttonLink> & { children: ReactNode; icon?: ReactNode };

export function ButtonLink({ variant, className, children, icon, ...rest }: Props) {
  return (
    <a className={cn(buttonLink({ variant }), className)} {...rest}>
      <span>{children}</span>
      {icon && (
        <span
          aria-hidden="true"
          className="transition-transform duration-hover-ease ease-hover-ease group-hover:translate-x-1"
        >
          {icon}
        </span>
      )}
      {variant === "quiet" && (
        <span
          aria-hidden="true"
          className="absolute bottom-2 left-0 h-px w-full origin-left scale-x-0 bg-champagne-brass transition-transform duration-hover-ease ease-hover-ease group-hover:scale-x-100"
        />
      )}
    </a>
  );
}
