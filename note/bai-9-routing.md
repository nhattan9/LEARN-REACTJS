# Bài 9: Routing trong ReactJS

## 1. Tổng quan

- **Package**: `react-router-dom`
- **Chức năng**: phục vụ cho việc routing (điều hướng giữa các "trang") trong ứng dụng React — React tự thân không có khái niệm routing, phải cài thêm thư viện này.

```bash
npm install react-router-dom
```

## 2. Các component chính trong react-router-dom

| Component | Mô tả |
|---|---|
| `BrowserRouter` (Router) | Component bao bọc **ngoài cùng**, cung cấp context routing (lịch sử URL...) cho toàn bộ ứng dụng |
| `Routes` | Bao bọc tập hợp các `Route`, chịu trách nhiệm so khớp URL hiện tại và chỉ render **route đầu tiên khớp** |
| `Route` | Khai báo 1 cặp `path` ↔ component sẽ render khi URL khớp `path` đó |
| `Link` | Tạo thẻ điều hướng tới 1 `path`, thay thế cho `<a href>` (không load lại trang) |
| `NavLink` | Giống `Link` nhưng tự động thêm class active (mặc định là `active`) vào phần tử đang khớp với URL hiện tại |
| `Redirect` / `Navigate` | Điều hướng (redirect) từ path này sang path khác |

> ⚠️ **Lưu ý phiên bản**: bảng trên là API của **react-router-dom v5**. Từ **v6 trở đi** (project hiện tại đang dùng **v7**):
> - `Switch` đã bị **xóa**, thay bằng `Routes` (bắt buộc `Route` phải là con trực tiếp của `Routes`, nếu không React sẽ throw lỗi và crash cả cây component).
> - `Redirect` đổi thành `Navigate` (dùng như 1 component: `<Navigate to="/" />`), hoặc dùng hook `useNavigate()`.
> - Cách khai báo component để render đổi từ `component={X}` / `render={() => <X/>}` (v5) sang `element={<X/>}` hoặc `Component={X}` (v6+).

## 3. Cấu trúc cơ bản

**`index.js`** — đặt `BrowserRouter` ở gốc, bọc toàn bộ `App`:

```jsx
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
```

**`App.js`** — khai báo menu điều hướng bằng `Link`/`NavLink` và khai báo các `Route` bên trong `Routes`:

```jsx
import { NavLink, Route, Routes } from 'react-router-dom';
import TodoFeature from './features/Todo';
import AlbumFeature from './features/Album';

function App() {
  return (
    <div className="App">
      Home Page

      <p><NavLink to={'/todos'}>Todos</NavLink></p>
      <p><NavLink to={'/albums'}>Album</NavLink></p>

      <Routes>
        <Route path='/todos' Component={TodoFeature} />
        <Route path='/albums' Component={AlbumFeature} />
      </Routes>

      Footer
    </div>
  );
}
```

- `BrowserRouter` phải đặt ở **index.js** (gốc app) — chỉ cần bọc 1 lần duy nhất.
- `Routes` đặt ở nơi cần hiển thị nội dung thay đổi theo URL (thường trong `App.js`), có thể đặt nhiều cụm `Routes` lồng nhau ở các cấp khác nhau nếu cần (nested routes).
- Nếu URL hiện tại (`/`) không khớp `path` nào trong `Routes`, thì **không có `Route` nào được render** — đây là hành vi đúng, không phải lỗi.

## 4. `Link` vs `NavLink`

- `Link`: chỉ đơn thuần điều hướng, không tự thêm class khi active.
- `NavLink`: tự động gắn class `active` (có thể đổi tên qua `className`) vào phần tử đang khớp với URL hiện tại — hữu ích để tô sáng menu đang chọn.

```css
/* index.css */
.active {
  color: red;
}
```

```jsx
<NavLink to={'/todos'}>Todos</NavLink>
```
→ khi URL là `/todos`, thẻ `<a>` render ra sẽ tự có class `active`, chữ "Todos" chuyển màu đỏ theo CSS trên.

## 5. Lỗi thường gặp

**Render `<Route>` mà không bọc trong `<Routes>`** (hay gặp khi copy code từ tài liệu v5 cũ sang dự án dùng v6+):

```jsx
// ❌ Sai — v6+ sẽ throw lỗi runtime, làm crash toàn bộ trang (màn hình trắng)
<div className="App">
  <Route path='/todos' Component={TodoFeature} />
</div>
```

```jsx
// ✅ Đúng
<div className="App">
  <Routes>
    <Route path='/todos' Component={TodoFeature} />
  </Routes>
</div>
```

## 6. Các hooks trong react-router-dom

| Hook | Mô tả |
|---|---|
| `useHistory` | Trả về `history` instance, dùng để navigate |
| `useLocation` | Trả về `location` object của URL hiện tại |
| `useParams` | Trả về `path params` object của URL hiện tại |
| `useRouteMatch` | Trả về `match` object của URL hiện tại |

> ⚠️ **Lưu ý phiên bản**: bảng trên là API của **react-router-dom v5**. Từ **v6 trở đi** (project hiện tại đang dùng **v7**):
> - `useHistory` đã bị **xóa**, thay bằng **`useNavigate()`** — gọi `navigate('/todos')` thay vì `history.push('/todos')`.
> - `useRouteMatch` đã bị **xóa**, thay bằng **`useMatch()`**.
> - `useLocation` và `useParams` vẫn giữ nguyên tên và cách dùng.

**Ghi chú (khi nào dùng hook nào):**

- Dùng `useNavigate()` (v6+, thay `useHistory()`) để điều hướng sang trang khác bằng code (không qua click `Link`), ví dụ sau khi submit form thành công.
- Dùng `useLocation()` để đọc thông tin URL hiện tại (pathname, search, state...) — thường kết hợp với xử lý query string (`URLSearchParams`).
- Dùng `useParams()` khi muốn lấy giá trị **path params** (phần động trong `path`, ví dụ `:id`).
- Dùng `useMatch()` (v6+, thay `useRouteMatch()`) khi làm **nested routing**, cần biết route hiện tại có khớp 1 pattern nào đó không.

```jsx
// v6+ — ví dụ dùng useNavigate thay cho useHistory
import { useNavigate } from 'react-router-dom';

function LoginForm() {
  const navigate = useNavigate();

  const handleSubmit = () => {
    // ...xử lý login
    navigate('/todos'); // thay cho history.push('/todos') ở v5
  };

  return <button onClick={handleSubmit}>Đăng nhập</button>;
}
```

## 7. Phân biệt Path params với URL params (Query params)

Ví dụ URL: `/todos/5?status=done&sort=asc`

| Loại | Vị trí trong URL | Ví dụ | Cách khai báo `path` | Cách lấy giá trị |
|---|---|---|---|---|
| **Path params** | Nằm trong chính đường dẫn, là 1 phần bắt buộc của `path` | `5` trong `/todos/5` | `<Route path='/todos/:id' ... />` | `useParams()` → `{ id: '5' }` |
| **URL params (Query params)** | Nằm sau dấu `?`, dạng `key=value`, không bắt buộc | `status=done&sort=asc` | Không khai báo trong `path`, `path` vẫn là `/todos` | `useLocation()` → lấy `location.search`, parse bằng `new URLSearchParams(location.search)` |

```jsx
import { useParams, useLocation } from 'react-router-dom';

// path khai báo: <Route path='/todos/:id' Component={TodoDetail} />
// URL thực tế: /todos/5?status=done&sort=asc
function TodoDetail() {
  const { id } = useParams(); // path params -> { id: '5' }

  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const status = query.get('status'); // URL params -> 'done'
  const sort = query.get('sort');     // URL params -> 'asc'

  return <div>Todo #{id} — status: {status}, sort: {sort}</div>;
}
```

- **Path params**: bắt buộc phải có trong URL (nếu thiếu sẽ không khớp `path`), dùng cho định danh chính của resource (VD: id của 1 item cụ thể).
- **URL params**: tùy chọn, dùng để truyền thêm điều kiện lọc/sắp xếp/phân trang... mà không ảnh hưởng tới việc route có khớp hay không.

## 8. Tổng kết

| Khái niệm | Ý nghĩa |
|---|---|
| `BrowserRouter` | Cung cấp context routing, đặt 1 lần ở gốc app |
| `Routes` | Nơi so khớp URL và chọn ra 1 `Route` phù hợp để render |
| `Route` | Ánh xạ `path` ↔ component |
| `Link` / `NavLink` | Điều hướng giữa các path mà không reload trang; `NavLink` có thêm class active |
| `Navigate` (v6+) | Thay thế `Redirect` của v5 |
| `useNavigate` (v6+) | Thay thế `useHistory` của v5, điều hướng bằng code |
| `useLocation` | Đọc thông tin URL hiện tại, dùng để lấy query params |
| `useParams` | Lấy path params từ URL |
| `useMatch` (v6+) | Thay thế `useRouteMatch` của v5, dùng cho nested routing |
