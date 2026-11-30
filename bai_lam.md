# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** Phạm Công Thành
- **Lớp:** K24_HCM
- **Link repository:** https://github.com/phamcongthanhvn2k6/K24_HCM_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** `2b1059b P2: them sua xoa san pham qua API`
- **Phiên bản Node.js (gõ `node -v`):** v22.18.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm bằng lệnh npm run api:cham (các request GET /api/products có tham số q bắt đầu bằng "tieu" sẽ trễ 2,5 giây; các request khác chỉ trễ 0,1 giây).
2. Tạm gắn hook src/ai/useProductSearch_ai.js vào trang danh sách /products.
3. Gõ từ khoá "tieu" vào ô tìm kiếm (search-input) và đợi 500 ms để gửi request thứ nhất (GET /api/products?q=tieu...).
4. Ngay sau đó (khi request "tieu" vẫn đang chờ 2,5 giây), xoá nhanh và gõ từ khoá "truyen" để gửi tiếp request thứ hai (GET /api/products?q=truyen...).
```

Kết quả hiển thị:

```text
Request thứ hai (q=truyen, trễ 0,1 giây) trả về trước nên bảng hiển thị danh sách truyện tranh trong chốc lát. Khoảng 2 giây sau, khi request thứ nhất (q=tieu, trễ 2,5 giây) trả về, hàm setData của request cũ chạy đè lên state làm bảng hiển thị các sản phẩm "Tiểu thuyết...", mặc dù ô tìm kiếm và URL hiện tại đang là "truyen".
```

Kết quả đúng:

```text
Bảng sản phẩm và tổng số trang phải luôn khớp với từ khoá/bộ lọc mới nhất trên ô tìm kiếm và URL ("truyen"). Request cũ (q=tieu) phải bị huỷ bằng AbortController ngay khi tham số thay đổi và kết quả trả về muộn của nó không được ghi đè lên state hiện tại.
```

#### b) Vì sao hook hiển thị sai

Vì hook `useProductSearch_ai.js` không có hàm cleanup trong `useEffect` và không sử dụng `AbortController` để huỷ request cũ khi các tham số (`params.q`, `params.category`, `params.status`, `params.page`) thay đổi. Do đó xảy ra lỗi tranh chấp bất đồng bộ (race condition): request gửi đi trước nhưng có độ trễ mạng cao hơn (2,5 giây) hoàn tất sau request gửi đi sau (0,1 giây) và vẫn gọi `setData(res.data.data)`, ghi đè dữ liệu cũ lên dữ liệu mới.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Cách sửa lỗi race condition trong `useProductSearch_ai.js` bằng `AbortController` với axios khi tham số tìm kiếm/lọc/phân trang thay đổi | Khởi tạo `const controller = new AbortController()` trong `useEffect`, truyền `signal: controller.signal` vào `api.get('/products', ...)` và return `() => controller.abort()` (`src/hooks/useProductSearch.js`) | Sửa | Giữ cơ chế `AbortController`, sửa thêm kiểm tra `axios.isCancel(err)` kết hợp cờ `active` trong `catch` để không bật state `error` khi request bị huỷ, đọc thông báo lỗi từ `err.response?.data?.message` và truyền `limit: 8` | Chạy `npm run api:cham`, gõ "tieu" rồi đổi nhanh sang "truyen". Mở tab Network của DevTools thấy request `q=tieu` có trạng thái `(canceled)` và bảng hiển thị đúng danh sách của "truyen" |
| 2 | Cách đồng bộ từ khoá tìm kiếm (debounce 500ms), bộ lọc danh mục, trạng thái và số trang với URL bằng `useSearchParams` trong React Router 6 | Dùng `useSearchParams()` để đọc `q`, `category`, `status`, `page` từ URL; dùng `setTimeout` 500ms khi gõ `keyword` để gọi `setSearchParams` và reset `page` về 1; dùng `useEffect([q])` để cập nhật lại ô input khi bấm Back/Forward (`src/pages/ProductListPage.jsx`) | Sửa | Giữ luồng `useSearchParams` và debounce 500ms, sửa thêm việc `clearTimeout` khi người dùng đổi dropdown lọc hoặc rời trang, đồng thời chuẩn hoá tham số `page` trên URL nếu không hợp lệ (`page=-3`, `page=999`) | Gõ liền "tieu" vào ô tìm kiếm: tab Network chỉ gửi 1 request sau 500ms. Mở thẳng `/products?q=truyen&category=comic&status=active&page=1` và bấm Back/Forward: các ô input, select, số trang và bảng hiển thị đúng theo URL |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng:** Từ khoá `q` được `.trim()` trước khi ghi lên URL và trước khi gọi API. Nếu người dùng chỉ nhập khoảng trắng thì không gửi tham số `q` rỗng lên server.
- **Số trang trên URL không hợp lệ (`page=-3`, `page=0`, `page=abc`):** Kiểm tra `Number.isInteger(parsedPage) && parsedPage >= 1`; nếu không hợp lệ sẽ lấy trang `1` và tự động chuẩn hoá lại URL bằng `setSearchParams(..., { replace: true })`.
- **Số trang trên URL vượt quá tổng số trang (`page=999`):** Sau khi API trả về `total`, ứng dụng tính `totalPages = Math.max(1, Math.ceil(total / 8))`. Nếu `page > totalPages` (khi `total > 0`), ứng dụng tự động điều hướng (`replace: true`) về trang cuối `totalPages`.
