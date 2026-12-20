import { useDemoData } from "../../../data/useDemoData.js";
import { normalizeProduct } from "../productModel.js";

export function useProduct(id) {
  const data = useDemoData();
  const raw = data.products.find((item) => String(item.id) === String(id));
  const error = raw
    ? null
    : Object.assign(
        new Error(
          "This piece could not be found in the demonstration catalog.",
        ),
        { status: 404 },
      );
  return {
    id,
    status: "success",
    data: raw ? normalizeProduct(raw) : null,
    error,
    retry() {},
  };
}
