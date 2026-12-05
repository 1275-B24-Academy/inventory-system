import type GoodsReceiptRepository from "../repositories/goodsReceipt.repository.js";
import { createError } from "../utils/httpError.js";

type GoodsItemInput = { productId: number; quantity: number };

class GoodsReceiptService {
  private readonly goodsReceiptRepository: GoodsReceiptRepository;

  constructor(goodsReceiptRepository: GoodsReceiptRepository) {
    this.goodsReceiptRepository = goodsReceiptRepository;
  }

  async createDraft(createdBy: number) {
    if (!Number.isInteger(createdBy) || createdBy <= 0) {
      throw createError("ID người tạo không hợp lệ.", 400);
    }

    return this.goodsReceiptRepository.createDraft(createdBy);
  }

  async createWithItems(
    createdBy: number,
    items: GoodsItemInput[],
    receiptType: "NORMAL" | "OPENING" = "NORMAL",
  ) {
    if (!Number.isInteger(createdBy) || createdBy <= 0) {
      throw createError("ID người tạo không hợp lệ.", 400);
    }

    return this.goodsReceiptRepository.createWithItems(
      createdBy,
      items,
      receiptType,
    );
  }

  async confirm(receiptId: number, confirmedBy: number) {
    if (!Number.isSafeInteger(confirmedBy) || confirmedBy <= 0) {
      throw createError("ID người xác nhận không hợp lệ.", 400);
    }

    return this.goodsReceiptRepository.confirm(receiptId, confirmedBy);
  }
}
export default GoodsReceiptService;
