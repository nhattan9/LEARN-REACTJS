# Bài 5: Nhúng biểu thức JS trong JSX & Conditional Rendering

Dựa theo ví dụ:

```jsx
function App() {
  const name = 'Hau';
  const age = 18;
  const isMale = true;
  const student = { name: 'Easy Frontend' };
  const colorList = ['red', 'green', 'blue'];

  return (
    <div className="App">
      <header className="App-header">
        <p>Xin chao {name} - {age} - {isMale ? 'Male' : 'Female'}</p>

        {isMale ? <p>Male</p> : <p>Female</p>}

        {isMale && <p>Male</p>}
        {!isMale && <p>Female</p>}
      </header>
    </div>
  );
}
```

## 1. Nhúng biểu thức JavaScript vào JSX bằng `{}`

Trong JSX, bất kỳ **biểu thức JavaScript hợp lệ (expression)** nào cũng có thể được nhúng vào bằng cách đặt trong cặp dấu ngoặc nhọn `{}`.

```jsx
<p>Xin chao {name} - {age}</p>
```

Những gì đặt được vào trong `{}`:

- Biến: `{name}`, `{age}`
- Phép toán: `{age + 1}`, `{price * quantity}`
- Truy cập thuộc tính object: `{student.name}`
- Gọi hàm: `{formatDate(date)}`
- Toán tử điều kiện (ternary): `{isMale ? 'Male' : 'Female'}`
- Một element/component khác: `{<Greeting />}`

### Những thứ KHÔNG nhúng được vào `{}`

`{}` trong JSX chỉ chấp nhận **expression** (biểu thức — thứ trả về giá trị), **không chấp nhận statement** (câu lệnh):

```jsx
// ❌ SAI — if/else là statement, không phải expression
<p>{ if (isMale) { 'Male' } else { 'Female' } }</p>

// ❌ SAI — không thể render trực tiếp 1 object
<p>{student}</p>
// → Lỗi: "Objects are not valid as a React child"

// ✅ ĐÚNG — phải lấy đúng field (string/number) bên trong object ra để render
<p>{student.name}</p>
```

> Lưu ý quan trọng: React **chỉ render được** các kiểu dữ liệu: string, number, element/component, mảng các thứ kể trên. Object thường (plain object) **không render trực tiếp được** — đây là lỗi rất hay gặp với người mới.

## 2. Conditional Rendering (Render có điều kiện)

Conditional Rendering là kỹ thuật **hiển thị UI khác nhau tùy theo điều kiện** (giá trị của biến, state, props...). Vì JSX không cho dùng trực tiếp `if/else` bên trong `{}`, React có vài cách thay thế:

### 2.1. Toán tử ba ngôi `? :` (ternary) — dùng khi có 2 nhánh (if/else)

Phù hợp khi cần **cả 2 trường hợp đều phải render ra thứ gì đó**.

```jsx
{isMale ? 'Male' : 'Female'}
```

```jsx
{isMale ? <p>Male</p> : <p>Female</p>}
```

Cách này tương đương với:

```js
let result;
if (isMale) {
  result = <p>Male</p>;
} else {
  result = <p>Female</p>;
}
```

### 2.2. Toán tử `&&` (short-circuit) — dùng khi chỉ có 1 nhánh (if, không có else)

Phù hợp khi **chỉ cần render khi điều kiện đúng, còn sai thì không render gì cả**.

```jsx
{isMale && <p>Male</p>}
{!isMale && <p>Female</p>}
```

Cách viết `{isMale && <p>Male</p>}` và `{!isMale && <p>Female</p>}` ở ví dụ trên thực chất là **giả lập if/else bằng 2 lần `&&`** — về mặt kết quả tương đương với cách dùng ternary ở mục 2.1, nhưng **dài dòng và kém rõ ràng hơn**. Khi có đúng 2 nhánh loại trừ nhau (true/false), nên ưu tiên dùng **ternary** thay vì viết 2 điều kiện `&&` riêng lẻ như vậy.

`&&` thực sự phát huy tác dụng khi **chỉ có 1 điều kiện, không cần nhánh else**:

```jsx
{isLoading && <Spinner />}          {/* chỉ hiện Spinner khi đang loading */}
{errorMessage && <p className="error">{errorMessage}</p>}   {/* chỉ hiện khi có lỗi */}
```

### ⚠️ Bẫy thường gặp với `&&`: giá trị `0`

`&&` hoạt động dựa trên tính "truthy/falsy" của JavaScript. Nếu vế trái là số **`0`** (falsy nhưng vẫn là giá trị hợp lệ để render), React sẽ **render ra chữ số `0`** thay vì không hiển thị gì:

```jsx
const count = 0;
{count && <p>Có {count} thông báo</p>}
// ❌ Kết quả: hiển thị ra số "0" ngoài màn hình, không phải "không hiển thị gì"!

// ✅ Sửa lại bằng cách ép về boolean, hoặc so sánh rõ ràng
{count > 0 && <p>Có {count} thông báo</p>}
{Boolean(count) && <p>Có {count} thông báo</p>}
```

### 2.3. Khi có từ 3 nhánh trở lên: dùng `if/else` ngoài JSX hoặc biến trung gian

`? :` và `&&` chỉ phù hợp với 1-2 nhánh. Nếu có nhiều nhánh, nên xử lý `if/else`/`switch` **trước phần `return`**, gán kết quả vào 1 biến, rồi render biến đó:

```jsx
function StatusBadge({ status }) {
  let content;
  if (status === 'success') {
    content = <span className="badge green">Thành công</span>;
  } else if (status === 'error') {
    content = <span className="badge red">Thất bại</span>;
  } else {
    content = <span className="badge gray">Đang chờ</span>;
  }

  return <div>{content}</div>;
}
```

## 3. Render mảng (Array) và mảng Object

Tương tự như `if/else`, JSX cũng **không có cú pháp lặp `for`** bên trong `{}` vì `{}` chỉ nhận expression. Muốn hiển thị danh sách dữ liệu (VD: `colorList` ở ví dụ đầu bài), cách chuẩn là dùng `.map()` để **biến mỗi phần tử dữ liệu thành 1 element JSX**, rồi nhúng mảng element đó vào `{}` — React tự hiểu và render lần lượt từng phần tử.

### 3.1. Render mảng dữ liệu đơn giản

```jsx
const colorList = ['red', 'green', 'blue'];

<ul>
  {colorList.map(color => (
    <li key={color}>{color}</li>
  ))}
</ul>
```

### 3.2. Render mảng Object

Thực tế hầu hết dữ liệu (từ API, database...) đều là **mảng các object**, mỗi object có nhiều field. Cách làm tương tự, chỉ khác là bên trong `.map()` ta truy cập vào từng field của object để hiển thị:

```jsx
const students = [
  { id: 1, name: 'Hau Nguyen', age: 18 },
  { id: 2, name: 'An Tran', age: 20 },
  { id: 3, name: 'Binh Le', age: 19 },
];

<ul>
  {students.map(student => (
    <li key={student.id}>
      {student.name} - {student.age} tuổi
    </li>
  ))}
</ul>
```

Trong dự án thực tế, nên **tách riêng 1 component con** cho mỗi phần tử để code rõ ràng, dễ tái sử dụng (đúng tinh thần Presentational Component đã nói ở [Bài 2](bai-2-component-la-gi-va-phan-loai.md)):

```jsx
function StudentItem({ student }) {
  return (
    <li>
      {student.name} - {student.age} tuổi
    </li>
  );
}

function StudentList({ students }) {
  return (
    <ul>
      {students.map(student => (
        <StudentItem key={student.id} student={student} />
      ))}
    </ul>
  );
}
```

### 3.3. Prop đặc biệt `key` — bắt buộc phải có khi render mảng

Khi render 1 danh sách element bằng `.map()`, React **yêu cầu mỗi phần tử phải có prop `key` là duy nhất** trong danh sách đó, để nhận diện:

- Phần tử nào **bị thêm mới**
- Phần tử nào **bị xóa**
- Phần tử nào **bị thay đổi vị trí** (sắp xếp lại)
- Phần tử nào **giữ nguyên** (không cần render lại)

Nếu thiếu `key`, React sẽ cảnh báo trong console:

```
Warning: Each child in a list should have a unique "key" prop.
```

Quan trọng hơn: nếu `key` không ổn định/không duy nhất, React có thể **cập nhật nhầm DOM node** giữa các phần tử khi danh sách thay đổi thứ tự → gây bug hiển thị sai dữ liệu, mất trạng thái input, mất trạng thái animation...

**Nên lấy gì làm `key`?**

- **Nên dùng:** giá trị **ổn định, duy nhất** có sẵn trong data — thường là `id` từ database/API (`student.id`,...).
- **Không nên dùng `index` của mảng làm `key`**, trừ khi chắc chắn danh sách không bao giờ thêm/xóa/sắp xếp lại và không có state riêng trong từng item:

```jsx
// ❌ Không nên — dùng index làm key khi danh sách có thể thay đổi thứ tự
{students.map((student, index) => (
  <StudentItem key={index} student={student} />
))}

// ✅ Nên — dùng id ổn định, duy nhất
{students.map(student => (
  <StudentItem key={student.id} student={student} />
))}
```

`key` là prop đặc biệt **chỉ React dùng nội bộ**, **không** đọc được qua `props.key` bên trong component con — nếu component con cần giá trị đó, phải truyền thêm 1 prop khác song song (VD: `id={student.id}`).

### 3.4. Kết hợp render mảng với Conditional Rendering và Fragment

```jsx
{students.length > 0 ? (
  students.map(student => (
    <React.Fragment key={student.id}>
      <dt>{student.name}</dt>
      <dd>{student.age} tuổi</dd>
    </React.Fragment>
  ))
) : (
  <p>Không có dữ liệu sinh viên.</p>
)}
```

> Lưu ý: khi mỗi phần tử trong `.map()` cần trả về **nhiều element ngang hàng** (như `<dt>`/`<dd>` ở trên), phải dùng `React.Fragment key={...}` đầy đủ — **không dùng được** cú pháp rút gọn `<>` vì nó không nhận prop `key` (xem [Bài 6](bai-6-react-fragment.md)).

## 4. Tổng kết

| Tình huống | Cách dùng | Ví dụ |
|---|---|---|
| Nhúng giá trị đơn giản vào JSX | `{}` | `{name}`, `{age}` |
| Object cần lấy field ra mới render được | Truy cập property | `{student.name}` |
| Cần cả 2 nhánh true/false | Ternary `? :` | `{isMale ? <p>Male</p> : <p>Female</p>}` |
| Chỉ cần render khi đúng, sai thì không hiện gì | `&&` | `{isLoading && <Spinner />}` |
| Vế trái của `&&` có thể là số `0` | So sánh rõ ràng, tránh render nhầm số `0` | `{count > 0 && ...}` |
| Từ 3 nhánh trở lên | `if/else` ngoài JSX + biến trung gian | Xem ví dụ `StatusBadge` |
| Render mảng dữ liệu | `.map()` | `{colorList.map(color => <li>{color}</li>)}` |
| Render mảng object | `.map()` + truy cập field | `{students.map(s => <li>{s.name}</li>)}` |
| Mỗi phần tử trong `.map()` cần định danh | Prop `key` duy nhất, ổn định | `key={student.id}` (tránh dùng `index`) |
