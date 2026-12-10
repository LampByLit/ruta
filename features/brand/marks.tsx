import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** ruta.png is a square file. The yellow word sits in the middle; this frame crops the empty margin. */
export function RutaLogo({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("relative inline-block h-8 aspect-[974/396] overflow-hidden", className)} {...props}>
      <img
        src="/ruta.png"
        alt="Ruta"
        className="absolute left-1/2 top-1/2 h-[258.6%] w-auto max-w-none -translate-x-[48.14%] -translate-y-[51.56%]"
      />
    </span>
  );
}

/** rutaico.png is a square file. The yellow mark sits low in the frame; this frame crops the empty margin. */
export function RutaIcon({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("relative inline-block size-8 overflow-hidden", className)} {...props}>
      <img
        src="/rutaico.png"
        alt=""
        className="absolute left-1/2 top-1/2 h-[118%] w-[118%] max-w-none -translate-x-[43.16%] -translate-y-[56.84%]"
      />
    </span>
  );
}
