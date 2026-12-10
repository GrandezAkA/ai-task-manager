import { CATEGORY_LABELS, PRIORITY_LABELS, STATUS_LABELS } from '../labels.js';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

export default function TaskTable({ tasks, onStatusChange, onDelete }) {
  if (tasks.length === 0) {
    return <p className="empty">Задач пока нет. Добавьте первую в форме выше.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Название</th>
            <th>Статус</th>
            <th>Приоритет</th>
            <th>Категория</th>
            <th>Создана</th>
            <th aria-label="Действия" />
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id}>
              <td>
                <strong>{task.title}</strong>
                {task.description && <p className="task-description">{task.description}</p>}
              </td>
              <td>
                <select
                  value={task.status}
                  onChange={(e) => onStatusChange(task.id, e.target.value)}
                  aria-label={`Статус задачи «${task.title}»`}
                >
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </td>
              <td>
                <span className={`badge priority-${task.priority}`}>
                  {PRIORITY_LABELS[task.priority] ?? task.priority}
                </span>
              </td>
              <td>{CATEGORY_LABELS[task.category] ?? task.category}</td>
              <td>{dateFormatter.format(new Date(task.created_at))}</td>
              <td>
                <button type="button" className="danger" onClick={() => onDelete(task.id)}>
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
