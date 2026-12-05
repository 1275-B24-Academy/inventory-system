import type { Request } from "express";
import { createError } from "./httpError.js";

// validate middleware đã parse bằng Zod và đặt kết quả ở req.validated, nhưng Express không
// biết schema nào gắn ở route nào nên type là unknown. Hai hàm dưới là chỗ DUY NHẤT dùng `as`:
// T phải là z.infer của đúng schema đã gắn vào route (xem *.schemas.ts).
export function validatedBody<T>(req: Request): T {
  // as T: dữ liệu đã qua validate({ body }) ở route.
  return req.validated?.body as T;
}

export function validatedParams<T>(req: Request): T {
  // as T: dữ liệu đã qua validate({ params }) ở route.
  return req.validated?.params as T;
}

// requireLogin + loadCurrentUser chạy trước controller và gắn req.user.
export function currentUser(req: Request) {
  if (!req.user) {
    throw createError("Vui lòng đăng nhập để tiếp tục", 401);
  }
  return req.user;
}
