import type { NextFunction, Request, Response } from "express";
import type GoodsIssueService from "../services/goodsIssue.service.js";
import type {
  CreateGoodsIssueBody,
  GoodsIssueIdParams,
} from "../schemas/goodsIssue.schemas.js";
import {
  currentUser,
  validatedBody,
  validatedParams,
} from "../utils/request.js";

class GoodsIssueController {
  private readonly goodsIssueService: GoodsIssueService;

  constructor(goodsIssueService: GoodsIssueService) {
    this.goodsIssueService = goodsIssueService;
  }

  createWithItems = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const createdBy = currentUser(req).id;
      const { items } = validatedBody<CreateGoodsIssueBody>(req);
      const issue = await this.goodsIssueService.createWithItems(
        createdBy,
        items,
      );
      res.status(201).json({
        message: "Tạo phiếu xuất nháp thành công.",
        issue,
      });
    } catch (error) {
      next(error);
    }
  };

  confirm = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const issueId = validatedParams<GoodsIssueIdParams>(req).id;
      const confirmedBy = currentUser(req).id;

      const issue = await this.goodsIssueService.confirm(issueId, confirmedBy);
      res.status(200).json({
        message: "Xác nhận phiếu xuất thành công.",
        issue,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default GoodsIssueController;
