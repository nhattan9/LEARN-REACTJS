# Bài 3: Props và Composition

## 1. Props là gì?

**Props** (viết tắt của "properties") là dữ liệu được **truyền từ component cha xuống component con**, thông qua các thuộc tính giống như attribute của HTML.

```jsx
function Greeting(props) {
  return <h1>Xin chào, {props.name}!</h1>;
}

// Component cha truyền props xuống
function App() {
  return <Greeting name="An" />;
}
```

Ở ví dụ trên, `App` là cha, truyền `name="An"` xuống cho `Greeting` (con) thông qua props. Có thể truyền nhiều props cùng lúc, giá trị bất kỳ kiểu dữ liệu nào (string, number, object, function, thậm chí cả component khác):

```jsx
<UserCard name="An" age={25} isOnline={true} onClick={() => console.log('clicked')} />
```

## 2. Props là READ-ONLY (chỉ đọc)

Props là **bất biến (immutable)** đối với component con — component con **không được phép** tự ý thay đổi props nhận vào.

```jsx
function Greeting(props) {
  props.name = 'Bình'; // ❌ SAI — không được sửa trực tiếp props
  return <h1>{props.name}</h1>;
}
```

Đây là một trong những nguyên tắc cốt lõi của React: **mọi component phải hoạt động như một "pure function" đối với props của nó** — cùng một props đầu vào phải luôn trả về cùng một kết quả render, không được gây ra tác dụng phụ (side effect) làm thay đổi props.

### Vậy muốn thay đổi thì làm sao?

Component con **không tự đổi được props**, mà phải **nhờ component cha đổi giúp** — thường bằng cách cha truyền xuống một **callback function** qua props, con gọi hàm đó để "yêu cầu" cha cập nhật lại state, khiến cha re-render và truyền props mới xuống:

```jsx
function Child({ count, onIncrease }) {
  // Child KHÔNG tự sửa count, mà gọi onIncrease để nhờ Parent xử lý
  return <button onClick={onIncrease}>Số lượng: {count}</button>;
}

function Parent() {
  const [count, setCount] = React.useState(0);
  return <Child count={count} onIncrease={() => setCount(count + 1)} />;
}
```

> Lưu ý: props read-only, nhưng **state thì ngược lại** — state là dữ liệu nội bộ do chính component đó quản lý và **có thể tự thay đổi** bằng `setState`/`useState`.

## 3. Props giúp tạo ra sự đa dạng cho component

Nhờ props, **cùng một component** có thể **render ra kết quả khác nhau** tùy vào dữ liệu được truyền vào — đây chính là sức mạnh giúp component tái sử dụng được ở nhiều nơi.

```jsx
function Button({ label, color }) {
  return <button style={{ backgroundColor: color }}>{label}</button>;
}

// Cùng 1 component Button, props khác nhau => giao diện khác nhau
<Button label="Lưu" color="green" />
<Button label="Xóa" color="red" />
<Button label="Hủy" color="gray" />
```

Không có props, mỗi trường hợp trên sẽ phải viết thành một component riêng biệt (`SaveButton`, `DeleteButton`, `CancelButton`...), gây trùng lặp code.

---

## 4. Composition (Kết hợp component)

**Composition** là kỹ thuật xây dựng UI phức tạp bằng cách **kết hợp (lồng ghép) nhiều component nhỏ lại với nhau**, thay vì nhồi tất cả logic/UI vào một component lớn.

React chính thức khuyến nghị dùng **composition thay vì kế thừa (inheritance)** để tái sử dụng code giữa các component — khác với lập trình hướng đối tượng truyền thống.

### 4.1. Composition qua prop `children`

Mọi component đều có một prop đặc biệt tên là `children`, đại diện cho **nội dung được lồng vào giữa cặp thẻ mở/đóng** của component đó:

```jsx
function Card({ children }) {
  return <div className="card">{children}</div>;
}

// Sử dụng — nội dung bên trong <Card> ... </Card> chính là props.children
function App() {
  return (
    <Card>
      <h2>Tiêu đề</h2>
      <p>Nội dung mô tả nằm bên trong Card.</p>
    </Card>
  );
}
```

`Card` không cần biết trước bên trong nó sẽ hiển thị gì — nó chỉ đóng vai trò là một "khung chứa" (container UI), rất linh hoạt khi tái sử dụng.

### 4.2. Composition qua nhiều "slot" (nhiều props dạng JSX)

Khi cần nhiều vùng nội dung khác nhau (không chỉ 1 khối `children`), có thể truyền hẳn JSX qua nhiều props riêng biệt:

```jsx
function SplitPane({ left, right }) {
  return (
    <div className="split-pane">
      <div className="left">{left}</div>
      <div className="right">{right}</div>
    </div>
  );
}

function App() {
  return (
    <SplitPane
      left={<Sidebar />}
      right={<Content />}
    />
  );
}
```

### 4.3. Composition thay vì Inheritance

Với các ngôn ngữ OOP, người ta thường dùng kế thừa (class A extends class B) để tái sử dụng code. Trong React, **không có trường hợp nào cần tạo hệ thống phân cấp kế thừa giữa các component** — nếu muốn tái sử dụng logic/UI không liên quan đến UI cha-con, hãy dùng:

- **Composition** (lồng component qua `children`/props) cho việc tái sử dụng UI.
- **Custom Hook** cho việc tái sử dụng logic (state, side effect) giữa các component không có quan hệ cha-con.

```jsx
// Thay vì "kế thừa" một DialogBase, ta compose các phần lại với nhau
function Dialog({ title, children, footer }) {
  return (
    <div className="dialog">
      <div className="dialog-title">{title}</div>
      <div className="dialog-body">{children}</div>
      <div className="dialog-footer">{footer}</div>
    </div>
  );
}

function ConfirmDialog() {
  return (
    <Dialog
      title="Xác nhận xóa"
      footer={<button>Xóa</button>}
    >
      <p>Bạn có chắc chắn muốn xóa mục này không?</p>
    </Dialog>
  );
}
```

---

## 5. Props Type Checking (kiểm tra kiểu dữ liệu cho Props)

Vì JavaScript không có kiểu tĩnh, nếu component cha truyền **sai kiểu dữ liệu** hoặc **thiếu props bắt buộc**, lỗi thường chỉ phát hiện được khi chạy (hoặc tệ hơn là không phát hiện được, gây bug ngầm). Để tránh việc này, React hỗ trợ khai báo **kiểu dữ liệu mong muốn cho từng prop**, giúp cảnh báo sớm ngay trong lúc phát triển.

### 5.1. Dùng thư viện `prop-types`

Từ React 15.5, `PropTypes` được tách ra thành thư viện riêng (`prop-types`), cần cài thêm:

```bash
npm install prop-types
```

Khai báo kiểu cho props bằng thuộc tính tĩnh `propTypes` trên component:

```jsx
import PropTypes from 'prop-types';

function UserCard({ name, age, isOnline, onClick }) {
  return (
    <div className="card" onClick={onClick}>
      <p>{name} - {age} tuổi</p>
      {isOnline && <span>🟢 Online</span>}
    </div>
  );
}

UserCard.propTypes = {
  name: PropTypes.string.isRequired,   // bắt buộc phải có, kiểu string
  age: PropTypes.number,               // không bắt buộc, kiểu number
  isOnline: PropTypes.bool,
  onClick: PropTypes.func,
};
```

Nếu component cha truyền sai kiểu hoặc thiếu prop `isRequired`, React sẽ in **cảnh báo (warning)** ra console trong môi trường development (không làm crash app, chỉ nhắc để dev sửa):

```
Warning: Failed prop type: The prop `name` is marked as required in `UserCard`, but its value is `undefined`.
```

### 5.2. Các kiểu PropTypes thường dùng

```jsx
MyComponent.propTypes = {
  optionalString: PropTypes.string,
  optionalNumber: PropTypes.number,
  optionalBool: PropTypes.bool,
  optionalFunc: PropTypes.func,
  optionalArray: PropTypes.array,
  optionalObject: PropTypes.object,
  optionalNode: PropTypes.node,        // bất kỳ thứ gì render được: số, chuỗi, element, mảng...
  optionalElement: PropTypes.element,  // một React element cụ thể, VD: <SomeComponent />

  // Giá trị phải là 1 trong các lựa chọn liệt kê (giống enum)
  optionalEnum: PropTypes.oneOf(['News', 'Photos']),

  // Mảng chứa các phần tử có kiểu cụ thể
  optionalArrayOf: PropTypes.arrayOf(PropTypes.number),

  // Object với các field và kiểu cụ thể cho từng field
  optionalObjectWithShape: PropTypes.shape({
    name: PropTypes.string,
    age: PropTypes.number,
  }),

  // Thêm .isRequired vào bất kỳ kiểu nào ở trên để bắt buộc phải truyền
  requiredFunc: PropTypes.func.isRequired,
};
```

### 5.3. Giá trị mặc định cho props: `defaultProps`

Có thể khai báo giá trị mặc định khi component cha không truyền prop đó:

```jsx
function Button({ label, color }) {
  return <button style={{ backgroundColor: color }}>{label}</button>;
}

Button.defaultProps = {
  color: 'blue',
};
```

> Với **function component**, cách hiện đại và được khuyến khích hơn là dùng **default parameter** của JS thay vì `defaultProps` (React đã deprecate `defaultProps` cho function component từ React 18.3+):
> ```jsx
> function Button({ label, color = 'blue' }) {
>   return <button style={{ backgroundColor: color }}>{label}</button>;
> }
> ```

### 5.4. TypeScript — cách kiểm tra kiểu hiện đại và mạnh hơn

Trong các dự án hiện nay, xu hướng phổ biến là dùng **TypeScript** thay cho `prop-types`, vì TypeScript kiểm tra kiểu **ngay lúc viết code/biên dịch** (không phải chờ đến lúc chạy mới thấy warning), hỗ trợ autocomplete tốt hơn:

```tsx
type UserCardProps = {
  name: string;
  age?: number;          // dấu ? nghĩa là optional
  isOnline?: boolean;
  onClick?: () => void;
};

function UserCard({ name, age, isOnline, onClick }: UserCardProps) {
  return (
    <div className="card" onClick={onClick}>
      <p>{name} - {age} tuổi</p>
      {isOnline && <span>🟢 Online</span>}
    </div>
  );
}
```

**So sánh nhanh:**

| | `prop-types` | TypeScript |
|---|---|---|
| Thời điểm kiểm tra | Runtime (khi app chạy, dev mode) | Compile-time (ngay khi viết code) |
| Cần cài thêm gì | `npm install prop-types` | Cấu hình TypeScript cho cả dự án |
| Mức độ phổ biến hiện nay | Giảm dần, dùng cho dự án JS thuần | Được khuyến khích, phổ biến trong dự án mới |

---

## 6. Tổng kết

| Khái niệm | Ý nghĩa |
|---|---|
| Props | Dữ liệu truyền từ cha xuống con |
| Props read-only | Con không được tự sửa props; muốn đổi phải nhờ cha (qua callback) |
| Props tạo sự đa dạng | Cùng 1 component, props khác nhau → render khác nhau → tái sử dụng được |
| Composition | Kết hợp nhiều component nhỏ (qua `children` hoặc props dạng JSX) để tạo UI phức tạp, thay cho kế thừa |
| Props Type Checking | Khai báo kiểu dữ liệu cho props (`prop-types` hoặc TypeScript) để phát hiện lỗi truyền sai kiểu/thiếu props sớm |
