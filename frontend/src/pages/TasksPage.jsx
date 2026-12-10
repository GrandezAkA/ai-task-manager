import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskTable from '../components/TaskTable.jsx';

export default function TasksPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) {
        logout();
        return;
      }
      setError(err.message);
    },
    [logout]
  );

  useEffect(() => {
    api
      .getTasks()
      .then(setTasks)
      .catch(handleError)
      .finally(() => setIsLoading(false));
  }, [handleError]);

  const handleCreate = async (task) => {
    try {
      const created = await api.createTask(task);
      setTasks((current) => [created, ...current]);
    } catch (err) {
      if (err.status === 401) logout();
      throw err;
    }
  };

  const handleStatusChange = async (id, status) => {
    setError('');
    try {
      const updated = await api.updateTaskStatus(id, status);
      setTasks((current) => current.map((task) => (task.id === id ? updated : task)));
    } catch (err) {
      handleError(err);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api.deleteTask(id);
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <main className="page">
      <header className="page-header">
        <h1>Мои задачи</h1>
        <div className="user-box">
          <span>{user.email}</span>
          <button type="button" className="secondary" onClick={logout}>Выйти</button>
        </div>
      </header>

      <TaskForm onCreate={handleCreate} />

      {error && <p className="error" role="alert">{error}</p>}

      <section className="panel">
        {isLoading ? (
          <p className="empty">Загружаем задачи…</p>
        ) : (
          <TaskTable tasks={tasks} onStatusChange={handleStatusChange} onDelete={handleDelete} />
        )}
      </section>
    </main>
  );
}
