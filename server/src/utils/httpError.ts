// Tạo Error kèm HTTP status code. errorHandler đọc error.statusCode để trả response;
// không có statusCode thì coi là lỗi 500.
type HttpError = Error & { statusCode: number };

function createError(message: string, statusCode: number): HttpError {
  return Object.assign(new Error(message), { statusCode });
}

export { createError };
export type { HttpError };
