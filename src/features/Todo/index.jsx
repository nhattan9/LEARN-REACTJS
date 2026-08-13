import React, { useEffect, useMemo, useState } from "react";
import queryString from "query-string";
import TodoList from "./components/TodoList";
import { useLocation, useNavigate } from "react-router-dom";
// import PropTypes from 'prop-types';

// TodoFeature.propTypes = {
// };

function TodoFeature(props) {
  const initTodoList = [
    {
      id: 1,
      title: "EAT",
      status: "new",
    },
    {
      id: 2,
      title: "SLEEP",
      status: "completed",
    },
    {
      id: 3,
      title: "CODE",
      status: "new",
    },
  ];

  const location = useLocation();
  const navigate = useNavigate();
  const [todoList, setTodoList] = useState(initTodoList);
  const [filterStatus, setFilterStatus] = useState(() => {
    // Parse query string trên URL, ví dụ: /todos?status=completed
    // queryString.parse trả thẳng về 1 plain object: { status: 'completed' }
    const params = queryString.parse(location.search);
    return params.status || "all";
  });

  // Mỗi khi location.search đổi (do navigate() ở các nút filter), đọc lại
  // param "status" và cập nhật filterStatus để renderTodoList lọc lại đúng.
  useEffect(() => {
    const params = queryString.parse(location.search);
    setFilterStatus(params.status || "all");
  }, [location.search]);

  const handleTodoClick = (todo, idx) => {
    //Trong JS, có 2 kiểu dữ liệu:
    //Primitive (string, number, boolean...): khi so sánh ===, JS so sánh giá trị.
    //Object/Array/Function (mọi thứ không phải primitive): khi so sánh ===, JS so sánh địa chỉ vùng nhớ (reference) mà biến đang trỏ tới — không so sánh nội dung bên trong.
    // Tạo MẢNG MỚI bằng cách copy (spread) toàn bộ phần tử từ todoList cũ.
    // Không được sửa trực tiếp lên todoList (state cũ) vì React so sánh
    // state theo reference (địa chỉ vùng nhớ), sửa trực tiếp sẽ không
    // đổi reference -> React có thể không nhận biết được là state đã đổi.
    const newTodoList = [...todoList];

    console.log(todo, idx);

    // Toggle (đảo) trạng thái status của todo tại vị trí idx.
    // Lưu ý: newTodoList[idx] hiện vẫn đang trỏ chung 1 object với
    // todoList[idx] cũ (vì [...todoList] chỉ copy nông - shallow copy),
    // nên phải tạo OBJECT MỚI cho phần tử này thay vì sửa thẳng
    // newTodoList[idx].status = ... (nếu sửa thẳng sẽ vô tình mutate
    // luôn cả object trong todoList cũ).
    newTodoList[idx] = {
      ...newTodoList[idx], // copy lại toàn bộ field cũ (id, title...)
      // chỉ thay đổi field status: đang 'new' thì chuyển thành
      // 'completed', ngược lại (đang 'completed') thì chuyển về 'new'
      status: newTodoList[idx].status === "new" ? "completed" : "new",
    };
    // newTodoList[idx] = newTodo;

    // Cập nhật state bằng mảng MỚI (newTodoList) -> reference khác
    // với todoList cũ -> React nhận biết được thay đổi -> re-render lại UI
    setTodoList(newTodoList);
  };
  const setFilterNew = () => {
    // setFilterStatus('new')
    const queryParams = { status: "new" };
    navigate({
      pathname: location.pathname,
      search: queryString.stringify(queryParams),
    });
  };

  const setFilterCompleted = () => {
    // setFilterStatus('completed')
    const queryParams = { status: "completed" };
    navigate({
      pathname: location.pathname,
      search: queryString.stringify(queryParams),
    });
  };

  const setFilterAll = () => {
    // setFilterStatus('all')
    const queryParams = { status: "all" };
    navigate({
      pathname: location.pathname,
      search: queryString.stringify(queryParams),
    });
  };

  // useMemo: chỉ tính lại renderTodoList khi todoList hoặc filterStatus đổi,
  // tránh phải filter lại mảng ở MỌI lần re-render (ví dụ khi component cha
  // re-render vì lý do khác không liên quan tới todoList/filterStatus).
  const renderTodoList = useMemo(
    () =>
      todoList.filter(
        (todo) => filterStatus === "all" || filterStatus === todo.status,
      ),
    [todoList, filterStatus],
  );

  return (
    <div>
      <h1>To do feature</h1>
      <TodoList todoList={renderTodoList} onTodoClick={handleTodoClick} />
      <div className="btn_">
        <button onClick={setFilterNew}>new</button>
        <button onClick={setFilterCompleted}>completed</button>
        <button onClick={setFilterAll}>all</button>
      </div>
    </div>
  );
}

export default TodoFeature;
