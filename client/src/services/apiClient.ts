import type { ApiError } from "../types/api";

export type ApiRequest = <T>(url: string, options?: RequestInit) => Promise<T>;

export function isApiError(error: unknown): error is ApiError {
  return error instanceof Error && "status" in error;
}

// Lấy message từ giá trị bắt được trong catch (kiểu unknown).
export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "";
}

// Đọc response và giữ thông tin lỗi cho nơi gọi.
// T là kiểu body khi thành công, nơi gọi tự khai (xem types/api.ts).
export async function readResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    // 204 không có body; các endpoint hiện tại không trả 204.
    return null as T;
  }

  const data = await response.json();

  if (!response.ok) {
    throw Object.assign(
      new Error(data.message || "Không thể thực hiện yêu cầu."),
      { status: response.status, code: data.code },
    );
  }

  return data;
}

// Tạo hàm gửi request có xác thực.
export function createApiClient({
  getAccessToken,
  refreshAccessToken,
}: {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<string>;
}): ApiRequest {
  return async function apiRequest<T>(
    url: string,
    options: RequestInit = {},
  ): Promise<T> {
    async function send(token: string | null) {
      const headers = new Headers(options.headers);

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }

      const response = await fetch(url, {
        ...options,
        headers,
      });

      return readResponse<T>(response);
    }

    const originalToken = getAccessToken();

    try {
      return await send(originalToken);
    } catch (error) {
      const isExpired =
        isApiError(error) &&
        error.status === 401 &&
        error.code === "ACCESS_TOKEN_EXPIRED";

      if (!isExpired) {
        throw error;
      }

      // Một request khác có thể đã refresh xong.
      const currentToken = getAccessToken();

      const newToken =
        currentToken && currentToken !== originalToken
          ? currentToken
          : await refreshAccessToken();

      // Thử lại một lần. Nếu lỗi, chuyển cho nơi gọi xử lý.
      return send(newToken);
    }
  };
}
