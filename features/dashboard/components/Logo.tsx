import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { RutaIcon, RutaLogo } from "@/features/brand/marks";

interface LogoProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "sidebar";
}

export const Logo = ({ className, variant = "default", ...props }: LogoProps) => (
  <RutaLogo className={cn(variant === "sidebar" ? "h-6" : "h-9 rounded-[14px] bg-[#3d0011] px-2", className)} {...props} />
);

export const LogoIcon = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
  <RutaIcon className={cn("size-8", className)} {...props} />
);
