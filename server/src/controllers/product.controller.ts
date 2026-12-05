import type { NextFunction, Request, Response } from "express";
import type ProductService from "../services/product.service.js";
import type {
  CreateProductBody,
  ProductIdParams,
  UpdateProductBody,
} from "../schemas/product.schemas.js";
import { validatedBody, validatedParams } from "../utils/request.js";

class ProductController {
  private readonly productService: ProductService;

  constructor(productService: ProductService) {
    this.productService = productService;
  }

  getProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const products = await this.productService.getProducts();

      return res.json(products);
    } catch (error) {
      return next(error);
    }
  };

  createProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const createdProduct = await this.productService.createProduct(
        validatedBody<CreateProductBody>(req),
      );

      return res.status(201).json({
        ...createdProduct,
        price: Number(createdProduct.price),
      });
    } catch (error) {
      return next(error);
    }
  };
  updateProduct = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updatedProduct = await this.productService.updateProduct(
        validatedParams<ProductIdParams>(req).id,
        validatedBody<UpdateProductBody>(req),
      );
      return res.json({
        ...updatedProduct,
        price: Number(updatedProduct.price),
      });
    } catch (error) {
      return next(error);
    }
  };
}

export default ProductController;
