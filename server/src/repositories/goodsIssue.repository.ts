import type { PrismaClient } from "../generated/prisma/client.js";
import { createError } from "../utils/httpError.js";
import { next } from "./documentSequence.repository.js";
type GoodsItemInput = { productId: number; quantity: number };

class GoodsIssueRepository {
  private readonly prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  // Tạo phiếu xuất nháp kèm danh sách sản phẩm.
  async createWithItems(createdBy: number, items: GoodsItemInput[]) {
    return this.prisma.$transaction(async (tx) => {
      const documentNo = await next(tx, "PX");
      // Một lệnh create kèm nested create cho các dòng: Prisma tự chạy trong 1 transaction.
      return tx.goodsIssue.create({
        data: {
          document_no: documentNo,
          created_by: createdBy,
          items: {
            create: items.map((item) => ({
              product_id: item.productId,
              quantity: item.quantity,
            })),
          },
        },
        include: {
          items: { orderBy: { id: "asc" } },
        },
      });
    });
  }

  // Xác nhận phiếu xuất và trừ tồn kho.
  async confirm(issueId: number, confirmedBy: number) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Đổi trạng thái draft -> confirmed, điều kiện nằm trong câu update để khóa phiếu
      //    (giải thích chi tiết ở GoodsReceiptRepository.confirm).
      const locked = await tx.goodsIssue.updateMany({
        where: { id: issueId, status: "draft" },
        data: {
          status: "confirmed",
          confirmed_by: confirmedBy,
          confirmed_at: new Date(),
        },
      });

      if (locked.count === 0) {
        const issue = await tx.goodsIssue.findUnique({
          where: { id: issueId },
          select: { id: true },
        });

        if (!issue) {
          throw createError("Phiếu xuất không tồn tại.", 404);
        }

        throw createError("Phiếu xuất đã được xác nhận.", 409);
      }

      // 2. Lấy danh sách sản phẩm, sắp theo product_id để tránh deadlock.
      const items = await tx.goodsIssueItem.findMany({
        where: { issue_id: issueId },
        orderBy: { product_id: "asc" },
        select: { id: true, product_id: true, quantity: true },
      });

      if (items.length === 0) {
        throw createError("Phiếu xuất không có sản phẩm.", 400);
      }
      // Đọc phiếu đã xác nhận một lần để lấy mã và trả về cuối hàm.
      const issue = await tx.goodsIssue.findUniqueOrThrow({
        where: { id: issueId },
      });

      // 3. Trừ kho. Điều kiện "đủ tồn" (stock >= quantity) nằm TRONG câu update:
      //    2 phiếu xuất cùng sản phẩm xác nhận cùng lúc thì phiếu sau phải chờ,
      //    rồi kiểm tra lại với tồn kho mới. Đừng đọc stock ra rồi so sánh trong JS.
      for (const item of items) {
        const product = await tx.product.updateMany({
          where: { id: item.product_id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });

        if (product.count === 0) {
          // Không trừ được: hoặc không có sản phẩm, hoặc không đủ tồn kho.
          const existing = await tx.product.findUnique({
            where: { id: item.product_id },
            select: { id: true },
          });

          if (!existing) {
            throw createError(
              `Sản phẩm ${item.product_id} không tồn tại.`,
              404,
            );
          }

          throw createError(
            `Sản phẩm ${item.product_id} không đủ tồn kho.`,
            409,
          );
        }

        // 4. Ghi lịch sử xuất kho.
        const updatedProduct = await tx.product.findUniqueOrThrow({
          where: { id: item.product_id },
          select: { stock: true },
        });

        await tx.stockMovement.create({
          data: {
            issue_item_id: item.id,
            product_id: item.product_id,
            type: "ISSUE",
            quantity: -item.quantity,
            balance_after: updatedProduct.stock,
            document_type: "GOODS_ISSUE",
            document_id: issueId,
            created_by: confirmedBy,
            document_no: issue.document_no,
          },
        });
      }

      return tx.goodsIssue.findUnique({ where: { id: issueId } });
    });
  }
}

export default GoodsIssueRepository;
