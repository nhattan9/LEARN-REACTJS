import React from 'react';
import PropTypes from 'prop-types';
import './styles.scss'

TodoList.propTypes = {
    todoList: PropTypes.array,
    onTodoClick: PropTypes.func
};

TodoList.defaultProps = {
    todoList: [],
    onTodoClick: null
}

function TodoList({ todoList, onTodoClick }) {
    const handleTodoList = (todo, idx) => {
        if (!onTodoClick) return;
        onTodoClick(todo, idx);
    }
    return (
        <ul className="todo-list">
            {todoList.map((todo, idx) => (
                <li
                    key={todo.id}
                    className={`todo-item ${todo.status === 'completed' ? 'completed' : ''}`}
                    onClick={() => handleTodoList(todo, idx)}
                >
                    {todo.title}
                </li>
            ))}
        </ul>
    );
}

export default TodoList;