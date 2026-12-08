import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know our custom font-size tokens; otherwise it mistakes
 * `text-label-sm` for a colour and drops it when a colour class like `text-travertine`
 * is also present.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-lg",
            "display-lg-mobile",
            "headline-lg",
            "headline-lg-mobile",
            "headline-md",
            "headline-md-mobile",
            "title-md",
            "body-lg",
            "body-md",
            "label-lg",
            "label-sm",
          ],
        },
      ],
    },
  },
});

/** Merge Tailwind classes safely (shadcn / 21st.dev convention). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
