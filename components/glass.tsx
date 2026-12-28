"use client";

import type { HTMLAttributes, PointerEvent, ReactNode } from "react";

type GlassProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
};

export function Glass({ children, className = "", ...props }: GlassProps) {
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
    props.onPointerMove?.(event);
  }

  return (
    <div {...props} className={`glass ${className}`} onPointerMove={onPointerMove}>
      {children}
    </div>
  );
}
