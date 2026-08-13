# Bài 7: Component Lifecycle (Vòng đời Component)
![alt text](image-3.png)
## 1. Tổng quan

Một **class component** trong React trải qua 3 giai đoạn (phase) chính trong "vòng đời" của nó:

- **Mounting** (Khởi tạo): component được tạo ra và chèn vào DOM lần đầu tiên. (chạy 1 lần)
- **Updating** (Cập nhật): component được render lại do props mới, `setState()`, hoặc `forceUpdate()`.
- **Unmounting** (Gỡ bỏ): component bị loại khỏi DOM.(chạy 1 lần)

Ở mỗi giai đoạn, React lại chia nhỏ ra làm 2 "phase" (pha xử lý nội bộ):

- **"Render phase"**: là các bước **thuần túy (pure), không có side effect**. React có thể **tạm dừng, hủy bỏ hoặc chạy lại** các bước này bất cứ lúc nào (đặc biệt quan trọng với Concurrent Mode) — vì vậy **tuyệt đối không được** thực hiện side effect (gọi API, thao tác DOM, đăng ký subscription...) trong các hàm thuộc render phase.
- **"Commit phase"**: là lúc React **thực sự cập nhật DOM và refs**. Đây là nơi **an toàn để chạy side effect**, thao tác trực tiếp với DOM, hoặc schedule các lần cập nhật tiếp theo.

```
"Render phase"                    "Commit phase"
(pure, không side effect)         (có thể động vào DOM, chạy side effect)
```

## 2. Mounting — khởi tạo component

Khi một instance của component được tạo ra và chèn vào DOM lần đầu, các hàm sau được gọi **theo đúng thứ tự**:

```jsx
class Welcome extends React.Component {
  constructor(props) {           // Render phase
    super(props);
    this.state = { count: 0 };
  }

  render() {                     // Render phase
    return <h1>Xin chào, {this.props.name}!</h1>;
  }

  componentDidMount() {          // Commit phase
    // An toàn để: gọi API, đăng ký event listener, thao tác DOM...
    console.log('Component đã được gắn vào DOM');
  }
}
```

- `constructor(props)`: khởi tạo state ban đầu, bind method — thuộc **render phase**.
- `render()`: trả về JSX mô tả UI — thuộc **render phase**, phải là **pure function** đối với `props`/`state`.
- → React cập nhật DOM và refs (commit phase, do chính React thực hiện, không phải lifecycle method của ta).
- `componentDidMount()`: được gọi **ngay sau khi** component đã xuất hiện trên DOM thật — thuộc **commit phase**, là nơi thích hợp để gọi API, đăng ký subscription, thao tác trực tiếp lên DOM node.


Khác với componentDidUpdate (chạy mỗi lần update), componentDidMount chỉ chạy một lần duy nhất khi component xuất hiện lần đầu. Đây chính là thời điểm hợp lý để:

Fetch data khởi tạo cho component (danh sách, thông tin user...)
Subscribe (websocket, event listener)
Setup timer/interval

componentDidMount() {
  // Chạy đúng 1 lần, sau khi DOM đã có -> an toàn để fetch
  fetch(`/api/users/${this.props.userId}`)
    .then(res => res.json())
    .then(data => this.setState({ user: data }));
}
Không cần lo lặp vô hạn như componentDidUpdate, vì componentDidMount không tự trigger lại chính nó.

## 3. Updating — cập nhật component

Component được render lại khi có 1 trong 3 nguyên nhân:

- Nhận **props mới** từ component cha.
- Gọi **`setState()`**.
- Gọi **`forceUpdate()`** (ép render lại, bỏ qua so sánh `shouldComponentUpdate`).

```jsx
class Counter extends React.Component {
  state = { count: 0 };

  increase = () => {
    this.setState({ count: this.state.count + 1 }); // trigger Updating
  };

  render() {                                   // Render phase
    return (
      <button onClick={this.increase}>
        Đếm: {this.state.count}
      </button>
    );
  }

  componentDidUpdate(prevProps, prevState) {   // Commit phase
    if (prevState.count !== this.state.count) {
      console.log(`count đổi từ ${prevState.count} thành ${this.state.count}`);
    }
  }
}
```

- Dù nguyên nhân là props mới, `setState()`, hay `forceUpdate()`, cả 3 đều dẫn tới việc gọi lại `render()` (**render phase**).
- → React so sánh (diff) và cập nhật DOM/refs tương ứng (commit phase, do React thực hiện).
- `componentDidUpdate(prevProps, prevState)` ( Hnaj chế dùng ít nhất có thể - nguy hiểm có thể bị vòng lặp vô tận) được gọi ngay sau khi DOM đã được cập nhật xong — thuộc **commit phase**. Nhận được `prevProps`/`prevState` để so sánh với giá trị hiện tại (`this.props`/`this.state`), tránh việc setState vô tội vạ gây lặp vô hạn. 

> Lưu ý: nếu gọi `setState()` trực tiếp trong `componentDidUpdate` mà không có điều kiện dừng, sẽ gây ra **vòng lặp render vô hạn**.



> componentDidUpdate là nơi hợp lý để gọi API vì 3 lý do liên quan trực tiếp đến vòng đời trong hình:
>
> 1. Nó thuộc "Commit phase" — DOM đã cập nhật xong
> Nhìn vào bảng: componentDidUpdate chạy sau khi React đã update DOM/refs (khối màu vàng "React updates DOM and refs"). Nghĩa là:
>
> Component đã render xong với props/state mới
> DOM đã phản ánh đúng UI mới nhất
> An toàn để đọc DOM, đo kích thước, hoặc thực hiện side effect (gọi API, set timer, thao tác thủ công với DOM...)
> Ngược lại, render (Render phase) phải pure, không được có side effect (không fetch API ở đây), vì React có thể gọi render nhiều lần, tạm dừng, hoặc huỷ giữa chừng mà không cảnh báo.
>
> 2. Nó được gọi lại mỗi khi có update — đúng lúc để "phản ứng" với thay đổi
> Nhìn cột Updating: componentDidUpdate được trigger khi có New props, setState(), hoặc forceUpdate(). Đây chính là những lúc bạn muốn gọi lại API — ví dụ:
>
> ```jsx
> componentDidUpdate(prevProps) {
>   if (prevProps.userId !== this.props.userId) {
>     // userId đổi -> cần fetch lại data cho user mới
>     this.fetchUserData(this.props.userId);
>   }
> }
> ```
>
> 3. Bắt buộc phải so sánh prevProps/prevState — nếu không sẽ vô hạn
> componentDidUpdate nhận (prevProps, prevState) để bạn so sánh. Đây là điểm cực kỳ quan trọng: nếu bạn gọi API mà không check điều kiện, và API đó lại setState → setState lại trigger render → lại trigger componentDidUpdate → gọi API lại → loop vô hạn.
>
> ```jsx
> componentDidUpdate(prevProps, prevState) {
>   // SAI - vô hạn loop
>   // this.fetchData();
>
>   // ĐÚNG - có điều kiện
>   if (prevProps.id !== this.props.id) {
>     this.fetchData();
>   }
> }
> ```

## 4. Unmounting — gỡ bỏ component

Khi component bị loại bỏ khỏi DOM (ví dụ: component cha ngừng render nó, chuyển route...):

```jsx
class Timer extends React.Component {
  componentDidMount() {
    this.timerId = setInterval(() => console.log('tick'), 1000);
  }

  componentWillUnmount() {   // Commit phase — chạy TRƯỚC khi component bị gỡ khỏi DOM
    clearInterval(this.timerId); // dọn dẹp side effect đã tạo ở componentDidMount
  }

  render() {
    return <p>Đang đếm giờ...</p>;
  }
}
```

- `componentWillUnmount()` là nơi bắt buộc phải **dọn dẹp (cleanup)** mọi side effect đã tạo ra trước đó (`clearInterval`, `clearTimeout`, hủy subscription, hủy event listener...) để tránh **memory leak**.
- Giai đoạn Unmounting chỉ có 1 lifecycle method duy nhất, không có bước "render" lại vì component sắp biến mất.

### 4.1. Case thực tế: lỗi `Can't call setState() on unmounted component`

```
Warning: Can't call setState (or forceUpdate) on an unmounted component.
This is a no-op, but it indicates a memory leak in your application. To
fix, cancel all subscriptions and asynchronous tasks in the
componentWillUnmount method.
    in TagCloud (at WordCloudChart.js:90)
    in div (at WordCloudChart.js:82)
    in WordCloud (at WordCloudAggregation.js:31)
```

**Lý do lỗi xảy ra:**

- Ở trang `Home`, component đang gọi API lấy dữ liệu, chờ trả về rồi `setState`.
- Nhưng ác thay, dữ liệu **chưa lấy xong** thì user đã **chuyển qua trang `About`**.
- Thế là component `Home` **bị unmount** (React đã gỡ nó khỏi DOM).
- Ngay sau đó, request API mới trả về, code vẫn cố **gọi `setState()`**.
- Đau lòng thay, component `Home` **đâu còn tồn tại nữa** để mà update state → React cảnh báo memory leak (giữ closure/promise tham chiếu đến component đã chết, không giải phóng được bộ nhớ).

**Cách fix — hủy (cancel) side effect bất đồng bộ trong `componentWillUnmount`:**

```jsx
class Home extends React.Component {
  state = { data: null };
  _isMounted = false; // cách đơn giản, dễ hiểu (React không khuyến khích flag này nhưng vẫn hoạt động)

  componentDidMount() {
    this._isMounted = true;
    fetch('/api/data')
      .then((res) => res.json())
      .then((data) => {
        if (this._isMounted) {
          this.setState({ data }); // chỉ setState nếu component còn "sống"
        }
      });
  }

  componentWillUnmount() {
    this._isMounted = false; // báo hiệu component đã unmount
  }

  render() {
    return <div>{this.state.data}</div>;
  }
}
```

**Cách fix chuẩn hơn (khuyến nghị) — dùng `AbortController` để hủy hẳn request:**

```jsx
componentDidMount() {
  this.controller = new AbortController();
  fetch('/api/data', { signal: this.controller.signal })
    .then((res) => res.json())
    .then((data) => this.setState({ data }))
    .catch((err) => {
      if (err.name !== 'AbortError') console.error(err);
    });
}

componentWillUnmount() {
  this.controller.abort(); // hủy thẳng request đang bay, không chỉ chặn setState
}
```

- Với function component (hook): làm tương tự bằng cách return 1 hàm cleanup trong `useEffect` để set 1 biến cờ hoặc gọi `abort()`.
- **Bài học:** mọi side effect bất đồng bộ (fetch API, `setTimeout`, subscription...) khởi tạo ở `componentDidMount`/`componentDidUpdate` đều phải có phần **hủy tương ứng** ở `componentWillUnmount`, vì không có gì đảm bảo component sẽ còn tồn tại khi side effect đó hoàn thành.

## 5. Bảng tổng hợp theo sơ đồ

| Giai đoạn | "Render phase" (pure, không side effect) | → React cập nhật DOM/refs | "Commit phase" (an toàn để chạy side effect) |
|---|---|---|---|
| **Mounting** | `constructor` → `render` | React gắn DOM lần đầu | `componentDidMount` |
| **Updating** | (New props / `setState()` / `forceUpdate()`) → `render` | React cập nhật DOM đã thay đổi | `componentDidUpdate` |
| **Unmounting** | *(không có)* | *(không có)* | `componentWillUnmount` |

## 6. Vì sao "Render phase" phải pure?

React (đặc biệt từ khi có **Concurrent Rendering**) có thể:

- **Tạm dừng (pause)** việc render giữa chừng để ưu tiên xử lý việc khẩn cấp hơn (ví dụ: phản hồi input người dùng).
- **Hủy bỏ (abort)** một lần render đang dở nếu không còn cần thiết.
- **Chạy lại (restart)** `render()` nhiều lần cho cùng một lần cập nhật.

Vì vậy nếu đặt side effect (gọi API, sửa biến ngoài, thao tác DOM...) trong `render()` hay `constructor()`, side effect đó có thể **bị gọi nhiều lần** hoặc **gọi khi không cần thiết**, gây ra bug khó lường. Mọi side effect phải được đặt trong các hàm thuộc **commit phase**: `componentDidMount`, `componentDidUpdate`, `componentWillUnmount` (hoặc `useEffect` với function component).

## 7. Với Function Component (Hooks)

Từ React 16.8, function component dùng **`useEffect`** để thay thế cho các lifecycle method ở commit phase:

```jsx
function Timer() {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    // Tương đương componentDidMount + componentDidUpdate (khi dependency đổi)
    const id = setInterval(() => setCount((c) => c + 1), 1000);

    return () => {
      // Tương đương componentWillUnmount — cleanup trước khi effect chạy lại hoặc unmount
      clearInterval(id);
    };
  }, []); // mảng dependency rỗng => chỉ chạy 1 lần như componentDidMount

  return <p>Đếm: {count}</p>;
}
```

| Class Component | Function Component (Hook) |
|---|---|
| `componentDidMount` | `useEffect(fn, [])` |
| `componentDidUpdate` | `useEffect(fn, [deps])` (chạy lại khi `deps` đổi) |
| `componentWillUnmount` | hàm `return () => {...}` bên trong `useEffect` |

---

## 8. Tổng kết

| Khái niệm | Ý nghĩa |
|---|---|
| Mounting | Component được tạo và chèn vào DOM lần đầu (`constructor` → `render` → `componentDidMount`) |
| Updating | Component render lại do props mới / `setState()` / `forceUpdate()` (`render` → `componentDidUpdate`) |
| Unmounting | Component bị gỡ khỏi DOM (`componentWillUnmount`) |
| Render phase | Pure, không side effect, có thể bị React tạm dừng/hủy/chạy lại |
| Commit phase | React đã cập nhật xong DOM/refs, an toàn để chạy side effect |
| Hooks tương ứng | `useEffect` thay thế `componentDidMount`/`componentDidUpdate`/`componentWillUnmount` cho function component |
