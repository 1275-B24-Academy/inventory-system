import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app, createProduct, loginAs, prisma, resetDb } from "./helpers.js";

const newProduct = {
  name: "Bút bi",
  sku: "PEN-001",
  category: "Văn phòng phẩm",
  supplier: "Thiên Long",
  price: 5000,
  stock: 10,
};

describe("/api/products", () => {
  beforeEach(resetDb);

  it("rejects request without access token with 401", async () => {
    const res = await request(app).get("/api/products");

    expect(res.status).toBe(401);
    expect(res.body.code).toBe("AUTH_REQUIRED");
  });

  it("lets staff list products", async () => {
    const { accessToken } = await loginAs({ role: "staff" });
    await createProduct({ sku: "A-1" });

    const res = await request(app)
      .get("/api/products")
      .set("Authorization", `Bearer ${accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].sku).toBe("A-1");
  });

  it("forbids staff from creating products", async () => {
    const { accessToken } = await loginAs({ role: "staff" });

    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(newProduct);

    expect(res.status).toBe(403);
    expect(await prisma.product.count()).toBe(0);
  });

  it("lets admin create a product and persists it", async () => {
    const { accessToken } = await loginAs({ role: "admin" });

    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(newProduct);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ sku: "PEN-001", price: 5000, stock: 0 });
    expect(await prisma.product.count()).toBe(1);
  });

  it("returns 409 when SKU already exists", async () => {
    const { accessToken } = await loginAs({ role: "admin" });
    await createProduct({ sku: "PEN-001" });

    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(newProduct);

    expect(res.status).toBe(409);
    expect(res.body.message).toBe("SKU đã tồn tại");
  });

  it("returns 400 when creating a product with invalid data", async () => {
    const { accessToken } = await loginAs({ role: "admin" });

    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ ...newProduct, price: -5 });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Giá phải là số không âm");
    expect(await prisma.product.count()).toBe(0);
  });

  it("returns 403 (not 400) for staff sending invalid data", async () => {
    const { accessToken } = await loginAs({ role: "staff" });

    const res = await request(app)
      .post("/api/products")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({});

    expect(res.status).toBe(403);
  });

  it("returns 400 when updating with a non-numeric id", async () => {
    const { accessToken } = await loginAs({ role: "admin" });

    const res = await request(app)
      .put("/api/products/abc")
      .set("Authorization", `Bearer ${accessToken}`)
      .send(newProduct);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("ID sản phẩm không hợp lệ");
  });

  it("returns 400 when updating with a stock field", async () => {
    const { accessToken } = await loginAs({ role: "admin" });
    const product = await createProduct();

    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send(newProduct); // newProduct có stock: 10

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Tồn kho chỉ thay đổi qua phiếu nhập/xuất");
  });

  // TODO cho TTS: viết các test còn thiếu (xem các test phía trên làm mẫu).
  it("lets admin update a product (PUT /api/products/:id)", async () => {
    const { accessToken } = await loginAs({ role: "admin" });
    const product = await createProduct({ sku: "OLD-001" });

    const updatedData = {
      name: "Bút bi mới",
      sku: "NEW-001",
      category: "Văn phòng phẩm",
      supplier: "Thiên Long",
      price: 7000,
    };

    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send(updatedData);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: product.id,
      ...updatedData,
    });

    const savedProduct = await prisma.product.findUnique({
      where: { id: product.id },
    });

    expect(savedProduct).toMatchObject({
      name: updatedData.name,
      sku: updatedData.sku,
      category: updatedData.category,
      supplier: updatedData.supplier,
    });

    expect(savedProduct?.price.toNumber()).toBe(updatedData.price);
    expect(savedProduct?.stock).toBe(product.stock);
  });

  it("forbids staff from updating products", async () => {
    const { accessToken } = await loginAs({ role: "staff" });
    const product = await createProduct({ sku: "ORIGINAL-001" });

    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "Tên bị sửa",
        sku: "CHANGED-001",
        category: "Danh mục mới",
        supplier: "Nhà cung cấp mới",
        price: 9000,
      });

    expect(res.status).toBe(403);

    const savedProduct = await prisma.product.findUnique({
      where: { id: product.id },
    });

    expect(savedProduct).toMatchObject({
      name: product.name,
      sku: product.sku,
      category: product.category,
      supplier: product.supplier,
      price: product.price,
      stock: product.stock,
    });
  });

  it("returns 404 when updating a product that does not exist", async () => {
    const { accessToken } = await loginAs({ role: "admin" });

    const res = await request(app)
      .put("/api/products/999999")
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "Bút bi",
        sku: "PEN-001",
        category: "Văn phòng phẩm",
        supplier: "Thiên Long",
        price: 5000,
      });

    expect(res.status).toBe(404);
    expect(await prisma.product.count()).toBe(0);
  });

  it("returns 409 when updating a product to an existing SKU", async () => {
    const { accessToken } = await loginAs({ role: "admin" });

    await createProduct({ sku: "EXISTING-001" });
    const product = await createProduct({ sku: "ORIGINAL-001" });

    const res = await request(app)
      .put(`/api/products/${product.id}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        name: "Tên mới",
        sku: "EXISTING-001",
        category: "Văn phòng phẩm",
        supplier: "Thiên Long",
        price: 7000,
      });

    expect(res.status).toBe(409);

    const savedProduct = await prisma.product.findUnique({
      where: { id: product.id },
    });

    expect(savedProduct).toMatchObject({
      name: product.name,
      sku: product.sku,
      category: product.category,
      supplier: product.supplier,
      price: product.price,
      stock: product.stock,
    });
    expect(await prisma.product.count()).toBe(2);
  });
});
