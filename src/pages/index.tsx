import { useState, FC, FormEvent, ChangeEvent, useEffect } from 'react';
import Head from 'next/head';
import { FaRegCircle, FaCheckCircle, FaRegTrashAlt, FaLock, FaSignInAlt, FaSignOutAlt } from "react-icons/fa";


interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

const generateId = (): string => {
  const time = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2)
  return time + randomPart
};

const LOCAL_STORAGE_KEY = 'nextjs-todos-list';

interface LoginFormProps {
  onLogin: (credentials: { username: string; password: string }) => void;
}

const LoginForm: FC<LoginFormProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    onLogin({ username, password });

    if (username !== 'guest@mail.com' || password !== 'password123') {
      setError('Invalid credentials. Hint: guest@mail.com / password123');
    } else {
      setUsername('');
      setPassword('');
    }
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold mb-6 text-center text-gray-900 flex items-center justify-center gap-2">
        <FaLock className="w-5 h-5" /> Login Required
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="email"
            placeholder="Username: guest@mail.com"
            value={username}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setUsername(e.target.value)}
            className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
            aria-label="Username input"
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password: password123"
            value={password}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            className="w-full p-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-900"
            aria-label="Password input"
          />
        </div>
        {error && <p className="text-red-500 text-sm">{error}</p>}
        <button
          type="submit"
          className="w-full p-3 bg-black text-white font-bold rounded-lg hover:bg-gray-700 transition-colors shadow-md flex items-center justify-center gap-2"
          aria-label="Login button"
        >
          <FaSignInAlt className="w-4 h-4" /> Sign In
        </button>
      </form>
    </div>
  );
};

const App: FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [todos, setTodos] = useState<Todo[]>(() => {
    if (typeof window !== 'undefined') {
      const savedTodos = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedTodos) {
        return JSON.parse(savedTodos);
      }
    }
    return [
      { id: generateId(), text: 'Respond to urgent emails', completed: true },
      { id: generateId(), text: 'Buy groceries', completed: false },
      { id: generateId(), text: 'Go to the gym', completed: false },
    ];
  });

  const [newTodo, setNewTodo] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined' && isLoggedIn) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(todos));
    }
  }, [todos, isLoggedIn]); // Only save if logged in

  const handleLogin = (credentials: { username: string; password: string }) => {
    const DUMMY_USERNAME = 'guest@mail.com';
    const DUMMY_PASSWORD = 'password123';

    if (credentials.username === DUMMY_USERNAME && credentials.password === DUMMY_PASSWORD) {
      setIsLoggedIn(true);
    }
    
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    if (typeof window !== 'undefined') {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  const addTodo = (e: FormEvent): void => {
    e.preventDefault();
    if (!isLoggedIn || newTodo.trim() === '') return; 
    const newTodoItem: Todo = {
      id: generateId(),
      text: newTodo.trim(),
      completed: false,
    };
    setTodos([newTodoItem, ...todos]);
    setNewTodo('');
  };

  const toggleComplete = (id: string): void => {
    if (!isLoggedIn) return; // Check login
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: string): void => {
    if (!isLoggedIn) return; // Check login
    setTodos(todos.filter((todo) => todo.id !== id));
  };

  interface TodoItemProps {
    todo: Todo;
  }

  const TodoItem: FC<TodoItemProps> = ({ todo }) => (
    <div
      className="flex items-center justify-between p-4 border-b border-gray-200 transition duration-150 ease-in-out hover:bg-gray-50"
    >
      <div className={`flex items-center flex-1 min-w-0 ${isLoggedIn ? 'cursor-pointer' : 'cursor-default'}`} onClick={() => toggleComplete(todo.id)}>
        <button
          className={`w-6 h-6 mr-4 focus:outline-none transition-transform duration-150 ${isLoggedIn ? '' : 'cursor-not-allowed'}`}
          aria-label={todo.completed ? 'Mark incomplete' : 'Mark complete'}
          disabled={!isLoggedIn}
        >
          {todo.completed ? (
            <FaCheckCircle className="w-6 h-6 text-gray-900 fill-gray-900 stroke-white" />
          ) : (
            <FaRegCircle className="w-6 h-6 text-gray-400" />
          )}
        </button>
        <span
          className={`text-lg font-inter truncate ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'
            }`}
        >
          {todo.text}
        </span>
      </div>
      <button
        onClick={() => deleteTodo(todo.id)}
        className={`p-2 rounded-full transition-colors duration-150 focus:outline-none ml-4 ${isLoggedIn
            ? 'text-gray-400 hover:text-red-600 focus:ring-2 focus:ring-red-600 focus:ring-opacity-50'
            : 'text-gray-200 cursor-not-allowed'
          }`}
        aria-label="Delete todo"
        disabled={!isLoggedIn}
      >
        <FaRegTrashAlt className="w-5 h-5" />
      </button>
    </div>
  );

  return (
    <>
    <Head>
        <title>Next Js Todo List App </title>
        <meta name="description" content="A simple secure, local storage-based Todo built with Next Js." />
         </Head>

    <div className="min-h-screen bg-gray-100 flex items-start justify-center p-4 sm:p-8 font-grotesk">
      <div className="w-full max-w-lg bg-white shadow-xl rounded-xl overflow-hidden border border-gray-200">
        <div className="p-6 bg-black text-white flex justify-between items-center rounded-t-lg">
          <h1 className="text-3xl font-extrabold uppercase tracking-wide">
              Todo List
          </h1>
          {isLoggedIn ? (
              <div className="flex items-center gap-2 text-sm">
                  <span className="hidden sm:inline">Logged in as guest@mail.com</span>
                  <button 
                      onClick={handleLogout}
                      className="p-2 bg-white text-black font-semibold rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-1"
                  >
                     <FaSignOutAlt className="w-4 h-4" /> Logout
                  </button>
              </div>
          ) : null}
        </div>

        {!isLoggedIn ? (
            <LoginForm onLogin={handleLogin} />
        ) : (
            <>
                <form onSubmit={addTodo} className="p-6 border-b border-gray-400">
                    <div className="flex space-x-3">
                        <input
                            type="text"
                            className="flex-1 p-3 text-lg text-gray-900 border border-gray-400 rounded-lg focus:outline-none focus:border-gray-900 focus:ring-2 focus:ring-gray-900 transition-colors placeholder:text-gray-500"
                            placeholder="What needs to be done?"
                            value={newTodo}
                            onChange={(e: ChangeEvent<HTMLInputElement>) => setNewTodo(e.target.value)}
                            aria-label="New todo text"
                        />
                        <button
                            type="submit"
                            className="p-3 bg-black text-white font-bold rounded-lg hover:bg-gray-700 transition-colors shadow-md flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-gray-900"
                            aria-label="Add todo"
                        >
                            Add to list
                        </button>
                    </div>
                </form>
                <div className="divide-y divide-gray-100">
                    {todos.length > 0 ? (
                        todos.map((todo) => <TodoItem key={todo.id} todo={todo} />)
                    ) : (
                        <div className="p-8 text-center text-gray-500 italic">
                            Add a new task to begin!
                        </div>
                    )}
                </div>
            </>
        )}

      </div>
    </div>
    </>
  );
};

export default App;