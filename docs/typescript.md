# JavaScript và TypeScript trong repo này

Tài liệu cho thực tập sinh (TTS). Repo đã chuyển hoàn toàn sang **TypeScript** (TS) ở cả `server/` và `client/` (epic #135). Đọc hết trong khoảng 10 phút. Muốn hiểu sâu hơn thì đọc [#133](https://github.com/1275-B24-Academy/inventory-system/issues/133) (TS là gì, vì sao chuyển) và [#134](https://github.com/1275-B24-Academy/inventory-system/issues/134) (viết TS trong repo, lỗi hay gặp).

## JavaScript và TypeScript khác nhau thế nào

TS là JavaScript (JS) **cộng thêm khai báo kiểu (type)**. Mọi code JS hợp lệ đều là code TS hợp lệ, TS chỉ thêm phần kiểm tra.

|                     | JavaScript                    | TypeScript                                                           |
| ------------------- | ----------------------------- | -------------------------------------------------------------------- |
| Khai báo kiểu       | Không có                      | `function add(a: number, b: number): number`                         |
| Lỗi sai kiểu        | Chỉ biết khi chạy tới dòng đó | Biết ngay khi gõ (VS Code gạch đỏ) hoặc khi chạy `npm run typecheck` |
| File                | `.js`, `.jsx`                 | `.ts`, `.tsx` (có JSX thì dùng `.tsx`)                               |
| Chạy được trực tiếp | Có                            | Không, phải xóa type trước (`tsx` khi dev, `tsc` khi build)          |
| Sau khi build       | Giữ nguyên                    | Type biến mất, chỉ còn JS thường                                     |

Ví dụ:

```ts
// JS: gọi sai vẫn chạy, lỗi nổ muộn hoặc không ai biết
createWithItems("5", null, "OPENNING");

// TS: VS Code báo đỏ ngay vì "OPENNING" không thuộc "NORMAL" | "OPENING"
```

> [!IMPORTANT]
> **Type chỉ tồn tại lúc viết và build code, không tồn tại lúc server chạy.** Khai `req.body` là `CreateProductBody` không chặn được request gửi sai dữ liệu. Dữ liệu từ ngoài vào (request, `localStorage`, `JSON.parse`) vẫn phải kiểm bằng **Zod** như trước.

## Tối thiểu TTS phải nắm

Làm đúng 8 điều này là đủ để viết code TS trong repo mà không bị CI chặn.

1. **Chạy `npm run typecheck` trước khi push** (trong `server/` hoặc `client/`, tùy phần bạn sửa). CI chạy đúng lệnh này trên mỗi PR, đỏ là không merge được.
2. **`npm run dev` chạy được không có nghĩa là code đúng type.** `tsx` (server) và Vite (client) chỉ xóa type rồi chạy, không kiểm type. Chỉ `typecheck` mới kiểm.
3. **Không dùng `any`.** ESLint báo lỗi. Chưa biết kiểu gì thì dùng `unknown`, rồi thu hẹp bằng `typeof`, `instanceof` hoặc Zod.
4. **Hạn chế `as`.** `as` nghĩa là bảo compiler "cứ tin tôi", nếu sai thì lỗi nổ lúc chạy. Chỗ nào bắt buộc phải dùng thì **ghi comment lý do**. Ưu tiên thu hẹp kiểu bằng `if`.
5. **Không dùng `@ts-ignore`.** Bắt buộc bỏ qua một lỗi thì dùng `@ts-expect-error` kèm lý do.
6. **Chỉ viết "JS + type"**: không dùng `enum`, `namespace`, parameter properties (khai field trong tham số constructor). Muốn tập giá trị cố định thì dùng union: `type Role = "admin" | "staff"`.
7. **Không viết type tay lại thứ đã có sẵn.** Type của dữ liệu DB lấy từ Prisma, type của body/params lấy từ Zod bằng `z.infer<typeof schema>`. Viết tay là có hai nguồn phải giữ cho khớp.
8. **Sửa lỗi bằng cách sửa code, không phải bằng cách ép compiler im.** Gặp `possibly 'undefined'` thì kiểm tra giá trị (`if (!x) throw ...`), đừng thêm `!` hay `as`.

## Quy trình hằng ngày

```bash
cd server            # hoặc client
npm run dev          # code hằng ngày (không kiểm type)
npm run typecheck    # kiểm type, không sinh file: chạy trước khi push
npm run lint         # ESLint (cấm any, @ts-ignore...)
npm test             # chỉ server
npm run build        # server: tsc -> dist/ ; client: tsc -b && vite build
```

Server production chạy `node dist/server.js` (file đã build), nên **phải build trước `npm start`**. Khi dev không cần build.

## Type đến từ đâu (đừng tự viết)

| Cần type của                            | Lấy từ                            | Ở đâu                             |
| --------------------------------------- | --------------------------------- | --------------------------------- |
| Bản ghi DB (Product, User...)           | Prisma, tự sinh khi `npm install` | `server/src/generated/prisma`     |
| Body/params của API                     | `z.infer<typeof ...>`             | `server/src/schemas/*.schemas.ts` |
| `req.auth`, `req.user`, `req.validated` | Repo tự khai                      | `server/src/types/express.d.ts`   |
| Response API ở client                   | Repo tự khai bằng tay             | `client/src/types/api.ts`         |
| Express, React, MUI                     | Thư viện                          | `@types/*` hoặc có sẵn            |

Trong controller của server, đọc dữ liệu đã validate bằng helper `validatedBody<T>(req)` và `validatedParams<T>(req)` ở `server/src/utils/request.ts`. Đây là chỗ **duy nhất** trong `src` dùng `as`, đã có comment lý do.

## Ba điều dễ gây bối rối

- **Import trong server ghi đuôi `.js`** dù file thật là `.ts`: `import { createError } from "../utils/httpError.js"`. Đường dẫn trỏ tới file sau khi build, `tsc` hiểu `.js` ở đây là file `.ts` cùng tên. Thiếu đuôi sẽ báo `Cannot find module`. Client thì **không** ghi đuôi vì Vite tự tìm.
- **Lỗi type dài, khó đọc.** Đọc dòng cuối của thông báo trước, đó thường là nguyên nhân thật.
- **File config vẫn là `.js`** (ví dụ `eslint.config.js`). Đó là chủ đích, đừng đổi.

## Lỗi hay gặp

| Lỗi                                                                         | Nghĩa là                                                  | Cách sửa                                               |
| --------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| `'x' is possibly 'undefined'` / `'null'`                                    | Giá trị có thể không tồn tại (ví dụ kết quả `findUnique`) | `if (!x) throw ...` trước khi dùng                     |
| `Argument of type 'string' is not assignable to parameter of type 'number'` | Truyền sai kiểu, ví dụ `req.params.id` luôn là chuỗi      | Dùng giá trị đã parse qua Zod                          |
| `Property 'x' does not exist on type 'Y'`                                   | Gõ sai tên field, hoặc field chưa khai                    | Kiểm tra tên; nếu cần field đó thì thêm vào type       |
| `Parameter 'x' implicitly has an 'any' type`                                | Quên khai kiểu cho tham số                                | Khai kiểu cho tham số                                  |
| `Cannot find module '../foo'` (server)                                      | Import thiếu đuôi                                         | Thêm `.js` vào đường dẫn                               |
| `'error' is of type 'unknown'`                                              | `error` trong `catch` là `unknown`                        | Kiểm `error instanceof Error` trước khi đọc `.message` |

## Tự kiểm tra

1. `npm run dev` chạy bình thường. Code đã đúng type chưa?
2. Bạn cần type cho body của API tạo phiếu nhập. Viết tay hay lấy từ đâu?
3. Gặp `'product' is possibly 'null'`, bạn thêm `product!.name` cho qua. Vì sao không nên?

<details>
<summary>Đáp án</summary>

1. Chưa chắc. `tsx` và Vite không kiểm type, phải chạy `npm run typecheck`.
2. Lấy từ schema Zod: `z.infer<typeof createGoodsReceiptBody>`.
3. `!` bảo compiler "chắc chắn không null" mà không kiểm tra gì. Nếu thật sự null thì lỗi nổ lúc chạy. Hãy kiểm tra (`if (!product) throw ...`) rồi mới dùng.

</details>
