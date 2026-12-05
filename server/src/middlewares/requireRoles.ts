import type { NextFunction, Request, Response } from "express";

function requireRoles(allowedRoles: string[]) {
  return function (req: Request, res: Response, next: NextFunction) {
    // loadCurrentUser chạy trước và đã gắn req.user; thiếu thì coi như không có quyền.
    const userRole = req.user?.role;

    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        message: "Bạn không có quyền thực hiện thao tác này",
        code: "FORBIDDEN",
      });
    }

    next();
  };
}

export default requireRoles;
