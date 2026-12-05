import type { NextFunction, Request, Response } from "express";
import type UserRepository from "../repositories/user.repository.js";

function loadCurrentUser(userRepository: UserRepository) {
  return async function (req: Request, res: Response, next: NextFunction) {
    try {
      // requireLogin chạy trước và đã gắn req.auth.
      if (!req.auth) {
        return res.status(401).json({
          message: "Vui lòng đăng nhập để tiếp tục",
          code: "AUTH_REQUIRED",
        });
      }

      // Lấy tài khoản theo ID mà requireLogin đã xác minh.
      const user = await userRepository.findById(req.auth.userId);

      if (!user) {
        return res.status(401).json({
          message: "Tài khoản không còn tồn tại",
          code: "AUTH_REQUIRED",
        });
      }

      if (user.status !== "active") {
        return res.status(403).json({
          message: "Tài khoản chưa được kích hoạt hoặc đã bị khóa",
          code: "ACCOUNT_INACTIVE",
        });
      }

      // Giữ thông tin tài khoản cho bước kiểm tra quyền.
      req.user = user;

      next();
    } catch (error) {
      next(error);
    }
  };
}

export default loadCurrentUser;
