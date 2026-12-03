
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "neo-button group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap select-none outline-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "neo-button-default",
        outline: "neo-button-outline",
        secondary: "neo-button-secondary",
        ghost: "neo-button-ghost",
        destructive: "neo-button-destructive",
        link: "neo-button-link",
      },
      size: {
        default: "neo-button-md",
        xs: "neo-button-xs",
        sm: "neo-button-sm",
        lg: "neo-button-lg",
        icon: "neo-button-icon",
        "icon-xs": "neo-button-icon-xs",
        "icon-sm": "neo-button-icon-sm",
        "icon-lg": "neo-button-icon-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
