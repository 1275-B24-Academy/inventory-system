import type GoodsIssueRepository from "../repositories/goodsIssue.repository.js";
import { createError } from "../utils/httpError.js";

type GoodsItemInput = { productId: number; quantity: number };

class GoodsIssueService {
  private readonly goodsIssueRepository: GoodsIssueRepository;

  constructor(goodsIssueRepository: GoodsIssueRepository) {
    this.goodsIssueRepository = goodsIssueRepository;
  }

  async createWithItems(createdBy: number, items: GoodsItemInput[]) {
    if (!Number.isInteger(createdBy) || createdBy <= 0) {
      throw createError("ID người tạo không hợp lệ.", 400);
    }

    return this.goodsIssueRepository.createWithItems(createdBy, items);
  }

  async confirm(issueId: number, confirmedBy: number) {
    if (!Number.isInteger(confirmedBy) || confirmedBy <= 0) {
      throw createError("ID người xác nhận không hợp lệ.", 400);
    }

    return this.goodsIssueRepository.confirm(issueId, confirmedBy);
  }
}
export default GoodsIssueService;
