import type { ApiRequest } from "./apiClient";
import type { Product, ProductInput } from "../types/api";

const API_URL = `${import.meta.env.VITE_API_URL ?? ""}/api/products`;

export function getProducts(apiRequest: ApiRequest) {
  return apiRequest<Product[]>(API_URL);
}

export function createProduct(apiRequest: ApiRequest, product: ProductInput) {
  return apiRequest<Product>(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });
}

export function updateProduct(
  apiRequest: ApiRequest,
  id: number,
  product: ProductInput,
) {
  return apiRequest<Product>(`${API_URL}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(product),
  });
}
