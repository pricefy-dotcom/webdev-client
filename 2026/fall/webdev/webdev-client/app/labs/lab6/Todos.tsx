"use client";
import { useState } from "react";
import * as client from "./client";

// 6.2.5: the same CRUD verbs as Kambaz, on a small todos collection
export default function Lab6Todos() {
  const [todos, setTodos] = useState<any[]>([]);
  const [title, setTitle] = useState("");

  const findAll = async () => setTodos(await client.findAllTodos());
  const findCompleted = async () => setTodos(await client.findCompletedTodos());
  const create = async () => {
    const todo = await client.createTodo({ title: title || "New Todo", completed: false });
    setTodos([...todos, todo]);
    setTitle("");
  };
  const toggleCompleted = async (todo: any) => {
    const updated = { ...todo, completed: !todo.completed };
    await client.updateTodo(updated);
    setTodos(todos.map((t) => (t._id === todo._id ? updated : t)));
  };
  const remove = async (todoId: string) => {
    await client.deleteTodo(todoId);
    setTodos(todos.filter((t) => t._id !== todoId));
  };

  const buttonClass = "rounded bg-blue-600 px-3 py-1.5 text-sm text-white";
  return (
    <div id="wd-lab6-todos">
      <h3 className="text-xl font-semibold">Lab 6 todos (Mongoose CRUD)</h3>
      <div className="my-2 flex flex-wrap gap-2">
        <button type="button" id="wd-find-all-todos" className={buttonClass} onClick={findAll}>
          Find all
        </button>
        <button type="button" id="wd-find-completed-todos" className={buttonClass} onClick={findCompleted}>
          Find completed
        </button>
        <input
          id="wd-todo-title"
          placeholder="New todo title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="rounded border border-neutral-300 px-3 py-1.5 text-sm"
        />
        <button type="button" id="wd-create-todo" className={buttonClass} onClick={create}>
          Create
        </button>
      </div>
      <ul className="divide-y rounded border">
        {todos.map((todo) => (
          <li key={todo._id} className="flex items-center gap-2 px-3 py-2">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleCompleted(todo)}
            />
            <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            <button
              type="button"
              className="wd-delete-todo ms-auto rounded bg-red-600 px-2 py-1 text-xs text-white"
              onClick={() => remove(todo._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <hr className="my-3" />
    </div>
  );
}
