import type ProductRepository from "../repositories/product.repository.js";
import { createError } from "../utils/httpError.js";
import type { CreateProductBody } from "../schemas/product.schemas.js";

class ProductService {
  private readonly productRepository: ProductRepository;

  constructor(productRepository: ProductRepository) {
    this.productRepository = productRepository;
  }

  async getProducts() {
    return this.productRepository.findAll();
  }
  // product đã được validate (đã trim, price đã là number) bởi createProductBody ở route.
  async createProduct({
    name,
    sku,
    category,
    supplier,
    price,
  }: CreateProductBody) {
    return this.productRepository.create({
      name,
      sku,
      category,
      supplier,
      price,
    });
  }
  // id và product đã được validate bởi productIdParams / updateProductBody ở route.
  async updateProduct(
    id: number,
    { name, sku, category, supplier, price }: CreateProductBody,
  ) {
    const updatedProduct = await this.productRepository.update(id, {
      name,
      sku,
      category,
      supplier,
      price,
    });
    if (!updatedProduct) {
      throw createError("Sản phẩm không tồn tại", 404);
    }
    return updatedProduct;
  }
}
export default ProductService;
