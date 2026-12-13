"use client";

import { useEffect, useState } from "react";
import { useCopy } from "@/lib/i18n/client";

interface Status {
  available: boolean;
  endpoint: string;
  model: string;
  detail: string;
}

/**
 * Where the reading is being done. Kept visible at all times, because a person
 * has a right to know whether a machine touched what they are reading and
 * whose machine it was. The endpoint itself is not shown: on a public site it
 * is an internal address and nobody else's business.
 */
export function ModelBadge() {
  const copy = useCopy();
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/model")
      .then((r) => r.json())
      .then((s: Status) => alive && setStatus(s))
      .catch(() => alive && setStatus({ available: false, endpoint: "-", model: "-", detail: "" }));
    return () => {
      alive = false;
    };
  }, []);

  if (!status) {
    return <span className="font-mono text-[11px] text-ink-faint">{copy.modelBadge.checking}</span>;
  }

  return (
    <span className="font-mono text-[11px] text-ink-faint">
      {status.available ? (
        <>
          <span className="font-medium">{status.model}</span> {copy.modelBadge.serverSuffix}
        </>
      ) : (
        <>{copy.modelBadge.fallback}</>
      )}
    </span>
  );
}
