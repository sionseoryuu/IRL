"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Settings } from "../../../lib/overlay";
import { View } from "../../overlays/view";

export default function Overlay() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<{ settings: Settings; seconds: number | null } | null>(null);

  useEffect(() => {
    const poll = () => fetch(`/api/v1/ingest/overlay/${token}`, { cache: "no-store" }).then(async (r) => {
      if (r.ok) setData(await r.json());
      else if (r.status === 404) setData(null);
    }).catch(() => {});
    poll();
    const timer = setInterval(poll, 1000);
    return () => clearInterval(timer);
  }, [token]);

  return (
    <>
      <style>{"body{background:transparent!important}nav{display:none!important}"}</style>
      {data && <View {...data} />}
    </>
  );
}
