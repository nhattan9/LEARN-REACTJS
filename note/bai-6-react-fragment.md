# Bài 6: React Fragment — Render nhiều Element không cần thẻ bao thừa

Dựa theo ví dụ:

```jsx
{isMale && (
  <div>
    <p>Male 1</p>
    <p>Male 2</p>
    <p>Male 3</p>
  </div>
)}

{isMale && (
  <React.Fragment>
    <p>Male 1</p>
    <p>Male 2</p>
    <p>Male 3</p>
  </React.Fragment>
)}

{isMale && (
  <>
    <p>Male 1</p>
    <p>Male 2</p>
    <p>Male 3</p>
  </>
)}
```

## 1. Vấn đề gốc: vì sao cần "gói" nhiều element lại?

JSX được biên dịch về `React.createElement(...)`, mà một lời gọi hàm chỉ trả về **đúng 1 giá trị**. Vì vậy, một component (hoặc một khối `{}` trong JSX) **không thể trả về/nhúng nhiều element ngang hàng** mà không có 1 phần tử gốc duy nhất bọc ngoài:

```jsx
// ❌ SAI — nhiều element ngang hàng, không có node bao ngoài
{isMale && (
  <p>Male 1</p>
  <p>Male 2</p>
  <p>Male 3</p>
)}
```

React có 3 cách để "gói" nhóm element lại: dùng thẻ HTML thật (`<div>`), dùng `React.Fragment`, hoặc dùng cú pháp rút gọn `<>`.

## 2. Cách 1 — Bọc bằng thẻ HTML thật (VD: `<div>`)

```jsx
<div>
  <p>Male 1</p>
  <p>Male 2</p>
  <p>Male 3</p>
</div>
```

- Tạo ra **1 DOM node thật** trên trang.
- **Dùng khi:** thực sự cần 1 thẻ bao ngoài để **áp dụng CSS/style/className** cho cả nhóm con (VD: `<div className="male-list">` để set `display: flex`, `gap`, `border`...).
- **Nhược điểm:** nếu chỉ dùng để "gói cho khỏi lỗi cú pháp" mà không cần style gì, sẽ tạo ra DOM node dư thừa vô nghĩa (thường gọi là **"div soup"**), có thể phá vỡ layout nếu cha đang dùng CSS Grid/Flexbox và trông đợi các `<p>` là con trực tiếp.

## 3. Cách 2 — Bọc bằng `React.Fragment`

```jsx
<React.Fragment>
  <p>Male 1</p>
  <p>Male 2</p>
  <p>Male 3</p>
</React.Fragment>
```

- `Fragment` là một "vỏ bọc vô hình" — chỉ tồn tại ở tầng React để nhóm các element lại, **không tạo ra bất kỳ DOM node thật nào** trên HTML.
- **Dùng khi:** cần gộp nhiều element nhưng **không muốn thêm DOM node thừa**, giữ cấu trúc HTML sạch và không ảnh hưởng đến CSS layout của phần tử cha.
- **Điểm mạnh riêng so với cách viết tắt:** `React.Fragment` là dạng đầy đủ, **cho phép truyền prop `key`** — đây là lý do bắt buộc phải dùng dạng này khi render Fragment **bên trong vòng lặp `.map()`**:

```jsx
{items.map(item => (
  <React.Fragment key={item.id}>
    <dt>{item.term}</dt>
    <dd>{item.desc}</dd>
  </React.Fragment>
))}
```

## 4. Cách 3 — Cú pháp rút gọn `<>...</>`

```jsx
<>
  <p>Male 1</p>
  <p>Male 2</p>
  <p>Male 3</p>
</>
```

- Là **viết tắt của `React.Fragment`**, hoạt động giống hệt Cách 2 — không tạo DOM node thật.
- **Dùng khi:** đây là trường hợp **phổ biến nhất trong thực tế** — chỉ cần gộp nhiều element lại mà **không cần truyền bất kỳ prop nào**.
- **Hạn chế:** cú pháp `<>` **không nhận được prop** (kể cả `key`). Nếu cần `key` (render Fragment trong list) thì **bắt buộc phải quay lại dùng `<React.Fragment key={...}>`** đầy đủ như Cách 2.

## 5. Bảng tổng hợp: khi nào dùng case nào

| Cách | Có tạo DOM node thật? | Nhận được prop (`key`,...)? | Dùng khi nào |
|---|---|---|---|
| `<div>...</div>` (hoặc thẻ HTML khác) | Có | Có | Cần 1 thẻ bao thật để style/layout cho cả nhóm con |
| `<React.Fragment>...</React.Fragment>` | Không | Có | Cần gộp nhiều element **và cần truyền `key`** (VD: bên trong `.map()`) |
| `<>...</>` | Không | Không | Cần gộp nhiều element, **không cần prop nào** — ưu tiên dùng vì ngắn gọn nhất |

**Quy tắc chọn nhanh:**

1. Mặc định ưu tiên `<>...</>` vì ngắn gọn, không sinh DOM thừa.
2. Chỉ chuyển sang `<div>` (hoặc thẻ khác) khi **thật sự cần style riêng** cho cả nhóm.
3. Chỉ chuyển sang `<React.Fragment key={...}>` đầy đủ khi đang **lặp danh sách bằng `.map()` và cần `key`**.
