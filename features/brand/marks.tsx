import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** The files are square and transparent. Keep that ratio, and sit the yellow mark on the dark brand color. */
function Mark({ src, alt, className, ...props }: HTMLAttributes<HTMLSpanElement> & { src: string; alt: string }) {
  return (
    <span className={cn("inline-flex aspect-square h-9 shrink-0 items-center justify-center rounded-lg bg-[#3d0011] p-1", className)} {...props}>
      <img src={src} alt={alt} className="aspect-square h-full w-auto max-w-full object-contain" />
    </span>
  );
}

export function RutaLogo({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <Mark src="/ruta.png" alt="Ruta" className={className} {...props} />;
}

export function RutaIcon({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <Mark src="/rutaico.png" alt="" className={className} {...props} />;
}
