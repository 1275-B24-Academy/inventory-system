import { createAccessToken } from "../utils/token.js";
import type { NextFunction, Request, Response } from "express";
import type AuthService from "../services/auth.service.js";
import type { LoginBody, RegisterBody } from "../schemas/auth.schemas.js";
import { validatedBody } from "../utils/request.js";

class AuthController {
  private readonly authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }
  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = await this.authService.register(
        validatedBody<RegisterBody>(req),
      );
      return res.status(201).json({
        message: "Đăng ký thành công",
        user,
      });
    } catch (error) {
      next(error);
    }
  };
  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { user, refreshToken, refreshTokenExpiresAt } =
        await this.authService.login(validatedBody<LoginBody>(req));

      const accessToken = createAccessToken(user.id);
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/auth",
        expires: refreshTokenExpiresAt,
      });
      res.set("cache-control", "no-store");
      return res.status(200).json({
        message: "Đăng nhập thành công",
        user,
        accessToken,
      });
    } catch (error) {
      next(error);
    }
  };
  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      if (refreshToken) {
        await this.authService.logout(refreshToken);
      }

      res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/auth",
      });

      res.set("Cache-Control", "no-store");

      return res.status(200).json({
        message: "Đăng xuất thành công",
      });
    } catch (error) {
      next(error);
    }
  };
  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const refreshToken = req.cookies?.refreshToken;

      const result = await this.authService.refresh(refreshToken);

      const accessToken = createAccessToken(result.userId);

      res.cookie("refreshToken", result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/api/auth",
        expires: result.refreshTokenExpiresAt,
      });

      res.set("Cache-Control", "no-store");

      return res.status(200).json({
        message: "Làm mới token thành công",
        accessToken,
      });
    } catch (error) {
      next(error);
    }
  };
}
export default AuthController;
