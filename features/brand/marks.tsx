import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** The files are square and transparent. Draw them at that ratio; the page supplies the dark plate. */
function Mark({ src, alt, className, ...props }: HTMLAttributes<HTMLSpanElement> & { src: string; alt: string }) {
  return (
    <span className={cn("inline-flex h-8 shrink-0 items-center", className)} {...props}>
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
