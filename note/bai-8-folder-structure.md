# Bài 8: Folder Structure (Cấu trúc thư mục) trong dự án ReactJS

## 1. Hai cách tổ chức thư mục phổ biến

Khi dự án React lớn dần, việc tổ chức thư mục hợp lý giúp code dễ tìm, dễ maintain. Có 2 trường phái chính:

| Kiểu tổ chức | Mô tả | Nhược điểm khi dự án lớn |
|---|---|---|
| **Type-based** (theo loại file) | Gom chung theo loại: `components/`, `pages/`, `hooks/`, `services/`... | Code của 1 tính năng bị rải rác khắp nơi, khó tìm, khó xóa tính năng khi không dùng nữa |
| **Feature-based** (theo tính năng) | Gom theo từng tính năng/nghiệp vụ (`features/Todo`, `features/User`...), mỗi feature tự chứa component/page/logic riêng | Cần quy ước rõ ràng để tránh trùng lặp; nhưng **dễ maintain, dễ scale hơn nhiều** ở dự án lớn |

Cấu trúc trong ảnh là ví dụ điển hình của **Feature-based structure** — cách tổ chức được khuyến khích cho các dự án React vừa và lớn.

## 2. Cấu trúc thư mục

```
src
├── components (shared components between features)
│   └── Loading
│       ├── index.jsx
│       └── styles.scss
│
├── features
│   └── Todo
│       ├── components (components of feature Todo)
│       ├── pages (pages of feature Todo)
│       └── index.jsx (entry point of feature Todo)
│
└── App.js
```

## 3. Giải thích từng phần

### `src/components/` — Shared Components (component dùng chung)

Chứa các **component tái sử dụng được giữa nhiều feature khác nhau** — đúng tinh thần Presentational/Reusable Component đã nói ở [Bài 2](bai-2-component-la-gi-va-phan-loai.md). Ví dụ: `Loading`, `Button`, `Modal`, `Input`...

Mỗi component thường được đặt trong **1 thư mục riêng** (thay vì 1 file `.jsx` lẻ), gồm:
- `index.jsx` — code component, cho phép import gọn: `import Loading from 'components/Loading'` (không cần ghi rõ tên file).
- `styles.scss` — style riêng cho component đó, đặt cạnh để dễ quản lý (co-location).

```jsx
// src/components/Loading/index.jsx
import './styles.scss';

function Loading() {
  return <div className="loading-spinner">Đang tải...</div>;
}

export default Loading;
```

### `src/features/` — Nơi chứa các tính năng (nghiệp vụ) của app

Mỗi thư mục con trong `features/` đại diện cho **1 tính năng/nghiệp vụ độc lập** của ứng dụng (VD: `Todo`, `User`, `Auth`, `Dashboard`...). Bên trong mỗi feature thường có:

- **`components/`** — các component **chỉ dùng riêng cho feature này**, không dùng chung với feature khác (khác với `src/components/` ở cấp cao nhất).
- **`pages/`** — các component đại diện cho **1 trang/route cụ thể** thuộc feature này (VD: `TodoListPage`, `TodoDetailPage`).
- **`index.jsx`** — **entry point** (điểm vào) của cả feature, thường export ra component gốc hoặc router con của feature để nơi khác (VD: `App.js`) import vào sử dụng mà không cần biết chi tiết bên trong feature có gì.

### `src/App.js` — Nơi ráp các feature lại với nhau

```jsx
// src/App.js
import Todo from './features/Todo';

function App() {
  return (
    <div className="App">
      <Todo />
    </div>
  );
}

export default App;
```

## 4. Ví dụ mở rộng đầy đủ hơn

Giả sử app có 2 tính năng: **Todo** (quản lý công việc) và **User** (quản lý người dùng), cùng dùng chung 1 vài component:

```
src
├── components                          # dùng chung toàn app
│   ├── Loading
│   │   ├── index.jsx
│   │   └── styles.scss
│   └── Button
│       ├── index.jsx
│       └── styles.scss
│
├── features
│   ├── Todo
│   │   ├── components                  # chỉ Todo dùng
│   │   │   ├── TodoItem
│   │   │   │   ├── index.jsx
│   │   │   │   └── styles.scss
│   │   │   └── TodoForm
│   │   │       └── index.jsx
│   │   ├── pages
│   │   │   ├── TodoListPage
│   │   │   │   └── index.jsx
│   │   │   └── TodoDetailPage
│   │   │       └── index.jsx
│   │   └── index.jsx                   # export Router/entry của feature Todo
│   │
│   └── User
│       ├── components
│       │   └── UserAvatar
│       │       └── index.jsx
│       ├── pages
│       │   └── UserProfilePage
│       │       └── index.jsx
│       └── index.jsx
│
└── App.js
```

```jsx
// src/features/Todo/index.jsx — entry point của feature Todo
import { Routes, Route } from 'react-router-dom';
import TodoListPage from './pages/TodoListPage';
import TodoDetailPage from './pages/TodoDetailPage';

function TodoFeature() {
  return (
    <Routes>
      <Route path="/" element={<TodoListPage />} />
      <Route path="/:id" element={<TodoDetailPage />} />
    </Routes>
  );
}

export default TodoFeature;
```

```jsx
// src/features/Todo/pages/TodoListPage/index.jsx
import { useState } from 'react';
import TodoItem from '../../components/TodoItem';   // component riêng của feature Todo
import Loading from 'components/Loading';            // component dùng chung toàn app

function TodoListPage() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(false);

  if (loading) return <Loading />;

  return (
    <ul>
      {todos.map(todo => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </ul>
  );
}

export default TodoListPage;
```

## 5. Vì sao nên tổ chức theo Feature-based?

- **Dễ tìm code:** muốn sửa gì thuộc Todo, chỉ cần vào đúng `features/Todo/`, không phải lục tung `components/`, `pages/` chung của cả app.
- **Dễ xóa/tách tính năng:** khi không cần feature nào nữa, chỉ cần xóa nguyên thư mục đó mà (gần như) không ảnh hưởng phần còn lại.
- **Rõ ràng về phạm vi dùng lại:** nhìn vào thư mục là biết ngay component nào dùng chung toàn app (`src/components/`) và component nào chỉ phục vụ riêng 1 tính năng (`features/<Ten>/components/`).
- **Dễ làm việc nhóm:** mỗi thành viên/nhóm có thể phụ trách riêng 1 feature mà ít đụng code lẫn nhau.

## 6. Tổng kết

| Thư mục | Chứa gì |
|---|---|
| `src/components/` | Component **dùng chung** giữa nhiều feature |
| `src/features/<TenFeature>/components/` | Component **chỉ dùng riêng** cho feature đó |
| `src/features/<TenFeature>/pages/` | Component đại diện cho 1 trang/route của feature |
| `src/features/<TenFeature>/index.jsx` | Entry point — nơi tổng hợp/export feature ra ngoài |
| `src/App.js` | Ráp các feature lại thành ứng dụng hoàn chỉnh |
