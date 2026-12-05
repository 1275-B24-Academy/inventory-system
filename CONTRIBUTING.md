# Quy ước đóng góp

## Ngôn ngữ

| Nơi                                                     | Ngôn ngữ       |
| ------------------------------------------------------- | -------------- |
| Code: tên biến, hàm, file, route, bảng/cột DB           | English        |
| Commit message                                          | English cơ bản |
| PR title                                                | English cơ bản |
| Comment trong code, PR description, issue, docs, README | Tiếng Việt     |

**Thuật ngữ chuyên ngành giữ nguyên tiếng Anh, không dịch.** Ví dụ: health check, liveness, connection pool, migration, middleware, rate limit, refresh token, branch, merge, deploy.

```js
// ✅ Liveness: chỉ báo process còn sống, không query DB.
// ❌ Kiểm tra sức khỏe: chỉ báo tiến trình còn sống, không truy vấn cơ sở dữ liệu.
```

## TypeScript

Cả client và server dùng TypeScript với `strict`. Chạy `npm run typecheck` trước khi tạo PR (CI cũng chạy). Đọc [docs/typescript.md](docs/typescript.md) (tối thiểu cần nắm, lỗi hay gặp) và [#134](https://github.com/1275-B24-Academy/inventory-system/issues/134).

- **Không dùng `any`** (ESLint báo lỗi). Chưa biết kiểu thì dùng `unknown` rồi thu hẹp bằng `typeof`, `instanceof`.
- **`as` (type assertion) phải có comment ghi lý do** tại sao an toàn. Ưu tiên thu hẹp kiểu thay vì ép kiểu.
- Cần bỏ qua một lỗi type thì dùng `@ts-expect-error` kèm lý do, **không dùng `@ts-ignore`** (`@ts-expect-error` báo lỗi khi chỗ đó không còn lỗi, nên không để sót comment thừa).
- Chỉ viết "JS + type": không dùng `enum`, `namespace`, parameter properties (`erasableSyntaxOnly`). Dùng union type (`"admin" | "staff"`) thay cho `enum`.
- Type của request body lấy từ schema Zod: `type X = z.infer<typeof x>`, không viết tay lại.

## Commit message & PR title

Theo [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <mô tả>`

- `type`: `feat`, `fix`, `docs`, `chore`, `ci`, `refactor`, `test`, `style`
- `scope` (không bắt buộc): `server`, `client`, `db`…
- Mô tả: English cơ bản, viết thường, dạng mệnh lệnh (`add`, không phải `added`), không dấu chấm cuối

```text
feat(server): add GET /health endpoint
fix(client): keep user logged in after page refresh
docs: add language convention
```

PR title phải theo đúng format này: repo dùng **squash merge**, PR title sẽ thành commit message trên `main`.
