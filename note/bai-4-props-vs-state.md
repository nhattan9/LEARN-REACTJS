# Bài 4: Props vs State
![alt text](image-2.png)
## Props vs State

Có 3 cách chính để truyền/chia sẻ dữ liệu giữa các component trong React:

- Truyền dữ liệu **từ cha xuống con**: dùng **Props**.
- Truyền dữ liệu **giữa component ngang hàng**: để **state trên component cha**, rồi từ cha truyền ngược xuống component con.
- Truyền dữ liệu **giữa các trang khác nhau**: dùng **Redux**.

### 1. Props: truyền từ cha xuống con

```jsx
function Child({ name }) {
  return <p>Xin chào, {name}!</p>;
}

function Parent() {
  return <Child name="An" />;
}
```

`Parent` truyền dữ liệu `name` xuống `Child` thông qua props — đây là chiều dữ liệu duy nhất và tự nhiên nhất trong React (one-way data flow, từ trên xuống dưới).

### 2. State trên component cha: truyền giữa các component ngang hàng

Hai component `InputBox` và `DisplayValue` cùng nằm trong `Parent`, không có quan hệ cha-con với nhau, nên không thể truyền props trực tiếp cho nhau. Giải pháp là **đưa state cần chia sẻ lên component cha chung gần nhất**, rồi từ cha truyền xuống cho cả hai qua props:

```jsx
function DisplayValue({ value }) {
  return <p>Giá trị hiện tại: {value}</p>;
}

function InputBox({ value, onChange }) {
  return <input value={value} onChange={(e) => onChange(e.target.value)} />;
}

function Parent() {
  const [value, setValue] = React.useState('');

  return (
    <>
      {/* InputBox và DisplayValue là 2 component ngang hàng */}
      <InputBox value={value} onChange={setValue} />
      <DisplayValue value={value} />
    </>
  );
}
```

Ở đây, `value` được lưu trong **state của `Parent`**. `InputBox` cập nhật state (thông qua callback `onChange` được truyền từ cha), khiến `Parent` re-render và truyền giá trị mới xuống `DisplayValue` — nhờ vậy 2 component ngang hàng "chia sẻ" được dữ liệu với nhau dù không truyền trực tiếp cho nhau.

> Kỹ thuật này gọi là **"Lifting State Up"** (nâng state lên) — một trong những pattern quan trọng và phổ biến nhất khi làm việc với React.

### 3. Redux: truyền giữa các trang/khu vực khác nhau

Khi 2 component ở **quá xa nhau** trong cây component (ví dụ: nằm ở 2 trang khác nhau, hoặc phải truyền qua rất nhiều tầng component trung gian mới tới nơi — gây ra vấn đề "prop drilling"), việc nâng state lên tận component gốc rồi truyền qua nhiều tầng props sẽ trở nên cồng kềnh, khó bảo trì.

Giải pháp là dùng một **kho chứa state toàn cục (global store)**, nằm ngoài cây component, mà bất kỳ component nào cũng có thể đọc/ghi vào mà không cần truyền qua props:

```jsx
// store.js — Redux store chứa state dùng chung toàn app
import { configureStore, createSlice } from '@reduxjs/toolkit';

const userSlice = createSlice({
  name: 'user',
  initialState: { name: '' },
  reducers: {
    setName: (state, action) => {
      state.name = action.payload;
    },
  },
});

export const { setName } = userSlice.actions;
export const store = configureStore({ reducer: { user: userSlice.reducer } });
```

```jsx
// PageA.jsx — trang A ghi dữ liệu vào store
import { useDispatch } from 'react-redux';
import { setName } from './store';

function PageA() {
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(setName('An'))}>Đặt tên</button>;
}
```

```jsx
// PageB.jsx — trang B đọc dữ liệu từ store, không cần Props truyền qua
import { useSelector } from 'react-redux';

function PageB() {
  const name = useSelector((state) => state.user.name);
  return <p>Tên: {name}</p>;
}
```

`PageA` và `PageB` không có quan hệ cha-con, thậm chí có thể nằm ở 2 route/trang hoàn toàn khác nhau, nhưng vẫn chia sẻ được dữ liệu thông qua Redux store, mà không cần truyền props qua nhiều tầng component trung gian.

---

## Tổng kết

| Tình huống | Giải pháp |
|---|---|
| Truyền dữ liệu từ cha xuống con | **Props** |
| Truyền dữ liệu giữa các component ngang hàng | **Nâng state lên** component cha chung, rồi truyền xuống qua props |
| Truyền dữ liệu giữa các trang/khu vực khác xa nhau | **Redux** (hoặc Context API, Zustand...) |
