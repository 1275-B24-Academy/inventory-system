import type { NextFunction, Request, Response } from "express";
import type GoodsReceiptService from "../services/goodsReceipt.service.js";
import type {
  CreateGoodsReceiptBody,
  GoodsReceiptIdParams,
} from "../schemas/goodsReceipt.schemas.js";
import {
  currentUser,
  validatedBody,
  validatedParams,
} from "../utils/request.js";

class goodsReceiptController {
  private readonly goodsReceiptService: GoodsReceiptService;

  constructor(goodsReceiptService: GoodsReceiptService) {
    this.goodsReceiptService = goodsReceiptService;
  }

  createDraft = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const createdBy = currentUser(req).id;
      const receipt = await this.goodsReceiptService.createDraft(createdBy);

      return res.status(201).json({
        message: "Tạo phiếu nhập nháp thành công",
        receipt,
      });
    } catch (error) {
      next(error);
    }
  };
  createWithItems = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const createdBy = Number(currentUser(req).id);
      const { items, receiptType } = validatedBody<CreateGoodsReceiptBody>(req);

      const receipt = await this.goodsReceiptService.createWithItems(
        createdBy,
        items,
        receiptType,
      );

      return res.status(201).json({
        message: "Tạo phiếu nhập nháp thành công.",
        receipt,
      });
    } catch (error) {
      next(error);
    }
  };

  confirm = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const receiptId = validatedParams<GoodsReceiptIdParams>(req).id;
      const confirmedBy = Number(currentUser(req).id);

      const receipt = await this.goodsReceiptService.confirm(
        receiptId,
        confirmedBy,
      );

      return res.status(200).json({
        message: "Xác nhận phiếu nhập thành công.",
        receipt,
      });
    } catch (error) {
      next(error);
    }
  };
}

export default goodsReceiptController;
