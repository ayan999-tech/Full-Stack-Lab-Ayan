import { useCallback, useEffect, useState } from "react";
import { services } from "../../services/serviceRegistry.js";
import { isRequestCancelled } from "../../services/httpClient.js";

export function useOrder(orderId) {
  const [revision, setRevision] = useState(0);
  const key = `${orderId ?? ""}:${revision}`;
  const [result, setResult] = useState(null);
  const retry = useCallback(() => setRevision((current) => current + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    services.orders
      .get(orderId, { signal: controller.signal })
      .then((order) =>
        setResult({ key, status: "success", order, error: null }),
      )
      .catch((error) => {
        if (!isRequestCancelled(error))
          setResult({ key, status: "error", order: null, error });
      });
    return () => controller.abort();
  }, [orderId, key]);
  return {
    ...(result?.key === key
      ? result
      : { status: "loading", order: null, error: null }),
    retry,
  };
}
