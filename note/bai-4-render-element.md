# Bài 4: Render Element trong ReactJS

## 1. Element là gì?

**Element** là đơn vị nhỏ nhất tạo nên một ứng dụng React. Một element chỉ là **một object JavaScript thuần** mô tả những gì bạn muốn thấy trên màn hình — nó **không phải** là thứ thực sự hiển thị trên trình duyệt.

```jsx
const element = <h1>Xin chào, thế giới!</h1>;
```

Đoạn JSX trên thực chất được Babel biên dịch thành:

```js
const element = React.createElement('h1', null, 'Xin chào, thế giới!');
```

Và `React.createElement` chỉ trả về 1 object đơn giản dạng:

```js
{
  type: 'h1',
  props: {
    children: 'Xin chào, thế giới!',
  },
}
```

Vì element chỉ là plain object, việc tạo ra chúng **rất rẻ (cheap)** về hiệu năng — không giống như thao tác trực tiếp lên DOM thật (vốn tốn kém).

## 2. Element khác gì Component?

Đây là điểm rất hay bị nhầm lẫn:

| | Element | Component |
|---|---|---|
| Là gì | Một object JS mô tả UI (kết quả) | Một hàm hoặc class **trả về** element |
| Có thể thay đổi (mutable)? | Không — **immutable**, tạo ra rồi không sửa được | Có thể nhận props khác nhau qua mỗi lần gọi |
| Ví dụ | `<h1>Hi</h1>` | `function Greeting() { return <h1>Hi</h1>; }` |

Nói cách khác: **gọi/render một Component sẽ tạo ra Element**. Khi bạn viết `<Greeting />` trong JSX, React sẽ gọi hàm `Greeting`, và kết quả trả về (chính là 1 element) mới là thứ được dùng để build UI.

## 3. Element là bất biến (Immutable)

Một khi đã tạo ra, **element không thể bị thay đổi** thuộc tính (`props`) hay con (`children`) của nó. Element giống như một "khung hình" (frame) trong đoạn phim tại một thời điểm cụ thể của UI.

```jsx
const element = <h1>Xin chào, {name}!</h1>; // element này "chụp lại" giá trị name tại thời điểm tạo
```

Muốn cập nhật giao diện, React **không sửa element cũ** mà sẽ **tạo ra một element mới**, rồi so sánh (diff) với element trước đó để quyết định cần cập nhật gì trên DOM thật.

## 4. Render Element ra DOM

### 4.1. Với React 18+ (cách hiện đại — dùng `createRoot`)

Trước tiên cần một "gốc" DOM (thường là `<div id="root"></div>` trong `index.html`), sau đó dùng `ReactDOM.createRoot()` để tạo root và gọi `.render()`:

```jsx
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
const element = <h1>Xin chào, thế giới!</h1>;

root.render(element);
```

### 4.2. Với React 17 trở về trước (cách cũ — `ReactDOM.render`, đã deprecated)

```jsx
import ReactDOM from 'react-dom';

const element = <h1>Xin chào, thế giới!</h1>;
ReactDOM.render(element, document.getElementById('root'));
```

> Dự án tạo bằng Create React App (như dự án này) từ CRA v5 trở lên đã mặc định dùng `createRoot` trong `src/index.js`.

## 5. React chỉ cập nhật những gì cần thiết (Reconciliation)

Đây là điểm mạnh cốt lõi của React. Giả sử có một đồng hồ tự cập nhật mỗi giây:

```jsx
function tick() {
  const element = (
    <div>
      <h1>Xin chào, thế giới!</h1>
      <h2>Bây giờ là {new Date().toLocaleTimeString()}.</h2>
    </div>
  );
  root.render(element);
}

setInterval(tick, 1000);
```

Mỗi giây, `tick()` tạo ra **một element hoàn toàn mới** rồi gọi `root.render()`. Nhưng nếu mở DevTools kiểm tra DOM thật, ta sẽ thấy: **chỉ nội dung text bên trong `<h2>` bị cập nhật**, còn `<h1>` và cấu trúc DOM xung quanh **không hề bị vẽ lại**.

Sở dĩ như vậy vì:

1. React nhận element mới (`<div><h1/><h2/></div>`).
2. So sánh (diff) nó với element được render ở lần trước đó — quá trình này gọi là **Reconciliation**.
3. React tính toán ra **phần khác biệt tối thiểu** cần thay đổi trên DOM thật.
4. Chỉ áp dụng đúng phần khác biệt đó lên DOM thật (ở đây là nội dung text của `<h2>`), thay vì render lại toàn bộ cây DOM.

> Nhờ cơ chế này, dù ta luôn nghĩ theo hướng "mô tả lại toàn bộ UI mỗi lần cập nhật" (declarative — chỉ cần khai báo UI trông như thế nào ứng với state hiện tại), React vẫn đảm bảo hiệu năng tốt bằng cách chỉ đụng vào đúng phần DOM cần thay đổi.

## 6. Tổng kết

| Khái niệm | Ý nghĩa |
|---|---|
| Element | Object JS mô tả UI, immutable, chi phí tạo ra rất rẻ |
| Component | Hàm/class trả về element khi được gọi |
| `createRoot(...).render(element)` | Cách render 1 element vào DOM thật (React 18+) |
| Reconciliation (diffing) | React so sánh element mới với element cũ để chỉ cập nhật đúng phần DOM thay đổi |
