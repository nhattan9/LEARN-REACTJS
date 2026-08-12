# Bài 1: Quy ước đặt tên file & JSX cơ bản

## 1. Quy ước đặt tên file (best practice)

- `.jsx`: dùng cho file có chứa **component** (file có return JSX/markup).
- `.js`: dùng cho file **không phải component** (helper, util, service, config, constants, custom hook thuần logic...).

> Lưu ý: Create React App (dự án này) và nhiều bundler khác vẫn cho phép viết JSX trong file `.js`. Việc phân biệt `.jsx`/`.js` chỉ là **quy ước để dễ đọc code**, không phải bắt buộc về mặt kỹ thuật. Một số công cụ (ví dụ Vite mặc định) lại **bắt buộc** JSX phải nằm trong file `.jsx`, nên cứ theo quy ước này cho an toàn.

## 2. JSX không phải HTML

JSX trông giống HTML nhưng thực chất là cú pháp mở rộng của JavaScript, được biên dịch thành `React.createElement(...)`. Vì vậy một số thuộc tính HTML bị trùng với từ khóa của JavaScript phải đổi tên:

- `class` → **`className`** (vì `class` là từ khóa khai báo class trong JS).
- `for` → **`htmlFor`** (vì `for` là từ khóa của vòng lặp trong JS).

```jsx
// Sai (đây là cú pháp HTML, không dùng trong JSX)
<label for="email" class="form-label">Email</label>

// Đúng (JSX)
<label htmlFor="email" className="form-label">Email</label>
```

Ngoài ra, hầu hết thuộc tính HTML khác trong JSX cũng được viết theo kiểu **camelCase**, ví dụ: `onclick` → `onClick`, `tabindex` → `tabIndex`, `readonly` → `readOnly`, `style="color:red"` → `style={{ color: 'red' }}`.
