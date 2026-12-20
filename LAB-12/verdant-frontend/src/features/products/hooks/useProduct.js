import { useCallback, useEffect, useState } from "react";
import { productsApi } from "../../../services/api/products.api.js";
import { isRequestCancelled } from "../../../services/httpClient.js";
import { normalizeProduct } from "../productModel.js";

export function useProduct(id) {
  const [revision, setRevision] = useState(0);
  const key = `${id ?? ""}:${revision}`;
  const [result, setResult] = useState(null);
  const retry = useCallback(() => setRevision((current) => current + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    productsApi
      .get(id, { signal: controller.signal })
      .then((product) =>
        setResult({
          key,
          status: "success",
          data: normalizeProduct(product),
          error: null,
        }),
      )
      .catch((error) => {
        if (!isRequestCancelled(error))
          setResult({ key, status: "error", data: null, error });
      });
    return () => controller.abort();
  }, [id, key]);
  return {
    id,
    ...(result?.key === key
      ? result
      : { status: "loading", data: null, error: null }),
    retry,
  };
}
