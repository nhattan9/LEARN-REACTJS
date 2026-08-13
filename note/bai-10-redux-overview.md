# Bài 10: Tổng quan về Redux
![alt text](image-4.png)
## 1. Redux là gì?

Redux là một **thư viện quản lý state (state management)**, giúp lưu trữ và quản lý dữ liệu (state) của toàn bộ ứng dụng ở **một nơi duy nhất** (single source of truth), thay vì để state rải rác ở nhiều component.

## 2. Khi nào cần sử dụng Redux?

Nên xem xét dùng Redux khi:

- **Dữ liệu được sử dụng ở nhiều nơi**: nhiều component (không có quan hệ cha-con trực tiếp) cùng cần đọc/sửa 1 phần dữ liệu chung.
- Cần hỗ trợ chức năng **undo/redo**.
- Cần **cache dữ liệu** để tái sử dụng cho những lần sau (tránh gọi lại API nhiều lần cho cùng 1 dữ liệu).

> 💡 **Lưu ý quan trọng**: Nếu app đang chạy tốt mà **không cần** Redux, vậy có thể app đó **không cần tới Redux**. Redux không phải là thứ bắt buộc phải có trong mọi dự án React — chỉ nên dùng khi thực sự cần (tránh over-engineering, thêm phức tạp không cần thiết cho dự án nhỏ).

## 3. Redux có phải chỉ để dùng với ReactJS hay không?

**Không.** Redux được sử dụng cho các **JavaScript apps** nói chung, không giới hạn ở ReactJS. Có thể dùng Redux với:

- ReactJS
- Angular
- VueJS
- Pure JavaScript App
- Các loại JavaScript app khác

→ Redux là một thư viện quản lý state độc lập với framework/library UI; `react-redux` chỉ là lớp binding (kết nối) để dùng Redux thuận tiện trong React.

## 4. Các thư viện làm việc cùng với Redux

| Thư viện | Chức năng | Link |
|---|---|---|
| **Redux Logger** | Log lại mọi action + state thay đổi ra console, hữu ích khi debug | [evgenyrodionov/redux-logger](https://github.com/evgenyrodionov/redux-logger) |
| **Redux Persist** | Lưu (persist) state của Redux xuống storage (localStorage...), giữ lại dữ liệu sau khi reload trang | [rt2zz/redux-persist](https://github.com/rt2zz/redux-persist) |
| **Redux Undo** | Hỗ trợ chức năng undo/redo cho state Redux | [omnidan/redux-undo](https://github.com/omnidan/redux-undo) |
| Và nhiều thư viện khác | Xem thêm ecosystem đầy đủ | [redux.js.org/introduction/ecosystem](https://redux.js.org/introduction/ecosystem) |

## 5. Tổng kết

| Câu hỏi | Trả lời |
|---|---|
| Khi nào cần Redux? | Dữ liệu dùng ở nhiều nơi, cần undo/redo, cần cache dữ liệu |
| App không dùng Redux mà vẫn ổn thì sao? | Không cần thêm Redux vào, tránh phức tạp hóa không cần thiết |
| Redux chỉ dùng cho React? | Không, dùng được cho mọi JS app (Angular, Vue, pure JS...) |
| Muốn debug action/state? | Dùng `redux-logger` |
| Muốn giữ state qua các lần reload? | Dùng `redux-persist` |
| Muốn undo/redo? | Dùng `redux-undo` |
