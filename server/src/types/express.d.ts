import type { User } from "../generated/prisma/client.js";

// Chỉ các cột mà UserRepository.findById trả về (không có password_hash).
type CurrentUser = Pick<User, "id" | "name" | "email" | "role" | "status">;

// Khai báo 3 field mà middleware tự gắn vào request của Express.
declare global {
  namespace Express {
    interface Request {
      // Gắn ở requireLogin: ID lấy từ access token đã xác minh.
      auth?: { userId: string };
      // Gắn ở loadCurrentUser: tài khoản đang đăng nhập.
      user?: CurrentUser;
      // Gắn ở validate: dữ liệu đã parse bằng Zod. Controller đọc từ đây, không đọc req.body.
      validated?: { params?: unknown; query?: unknown; body?: unknown };
    }
  }
}

export {};
