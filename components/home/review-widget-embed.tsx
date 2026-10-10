"use client";

import * as React from "react";

import type { ParsedWidget } from "@/lib/review-widget";

/**
 * Mounts a third-party review widget. The script is appended once on mount
 * rather than rendered into the markup, so React never has to own a node
 * the vendor's own script mutates.
 */
export function ReviewWidgetEmbed({ widget }: { widget: ParsedWidget }) {
  const holderRef = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const holder = holderRef.current;
    if (!holder) return;

    // The container some services look for, recreated from the snippet.
    if (widget.containerTag) {
      const container = document.createElement("div");
      if (widget.containerId) container.id = widget.containerId;
      if (widget.containerClass) container.className = widget.containerClass;
      holder.appendChild(container);
    }

    const existing = document.querySelector<HTMLScriptElement>(
      `script[data-review-widget][src="${widget.scriptSrc}"]`
    );
    if (existing) return;

    const script = document.createElement("script");
    script.src = widget.scriptSrc;
    script.async = true;
    script.defer = true;
    script.dataset.reviewWidget = "true";
    script.onerror = () => setFailed(true);
    document.body.appendChild(script);
  }, [widget]);

  if (failed) {
    // Better an honest empty space than a broken-looking shell.
    return null;
  }

  return <div ref={holderRef} className="min-h-[120px]" />;
}
