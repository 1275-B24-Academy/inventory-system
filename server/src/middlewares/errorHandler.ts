import type { NextFunction, Request, Response } from "express";

// Lỗi có thể mang statusCode (createError) hoặc code/meta (Prisma). Không biết trước nên đọc từng field.
type AppLikeError = Error & {
  statusCode?: number;
  code?: string;
  meta?: { modelName?: string };
};

function errorHandler(
  error: AppLikeError,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(error);
  }

  // P2002: Prisma báo vi phạm UNIQUE. meta.modelName cho biết lỗi ở bảng nào.
  if (error.code === "P2002") {
    if (error.meta?.modelName === "User") {
      return res.status(409).json({
        message: "Email đã được sử dụng",
      });
    }

    if (error.meta?.modelName === "Product") {
      return res.status(409).json({
        message: "SKU đã tồn tại",
      });
    }
  }

  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    message: statusCode >= 500 ? "Lỗi server, vui lòng thử lại" : error.message,
  });
}

export default errorHandler;
