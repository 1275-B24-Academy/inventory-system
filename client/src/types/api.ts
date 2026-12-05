// Type response API viết tay, khớp với những gì server trả về (xem server/src/controllers).
// Client và server chưa dùng chung type (ngoài phạm vi #135).

export type User = {
  id: number;
  name: string;
  email: string;
  role: string; // "admin" | "staff" (CHECK ở DB)
  status: string; // "pending" | "active" | "locked"
};

export type Product = {
  id: number;
  name: string;
  sku: string;
  category: string;
  supplier: string;
  // GET /products trả chuỗi ("15000.00"), POST/PUT trả number nên cho phép cả hai.
  price: number | string;
  stock: number;
};

// Body gửi lên khi tạo/sửa sản phẩm (tồn kho chỉ đổi qua phiếu nhập/xuất).
export type ProductInput = {
  name: string;
  sku: string;
  category: string;
  supplier: string;
  price: number;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type RegisterResponse = { message: string; user: User };
export type LoginResponse = {
  message: string;
  user: User;
  accessToken: string;
};
export type RefreshResponse = { message: string; accessToken: string };

// Lỗi do server trả (status khác 2xx), tạo ở readResponse.
export type ApiError = Error & { status: number; code?: string };
