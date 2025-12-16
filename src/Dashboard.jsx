import React, { useRef } from 'react';
import { useDashboardStore } from './store';
import './Dashboard.css';


// ...existing code...
function Task({ task, onDragStart, onDragEnd, isDragging }) {
  const deleteTask = useDashboardStore(s => s.deleteTask);
  // Generate avatar initials from task text
  const initials = (task.text?.trim()?.[0] || '?').toUpperCase();
  return (
    <div
      className={isDragging ? 'task dragging' : 'task'}
      draggable
      onDragStart={e => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
    >
      <span className="task-avatar">{initials}</span>
      <span style={{ flex: 1 }}>{task.text}</span>
      <button
        className="task-delete"
        title="Delete task"
        onClick={e => {
          e.stopPropagation();
          deleteTask(task.id);
        }}
        aria-label="Delete task"
      >
        ✕
      </button>
    </div>
  );
}


function Column({ column, tasks, onDropTask, onDragOver, onDragStart, onDragEnd, dragState }) {
  const inputRef = useRef();
  const addTask = useDashboardStore(s => s.addTask);
  // Highlight drop zone if dragging over
  const isDragOver = dragState.dragOverCol === column.id;

  return (
    <div className="column" onDragOver={e => onDragOver(e, column.id)} onDrop={e => onDropTask(e, column.id)}>
      <h2>{column.name}</h2>
      <div className={isDragOver ? 'tasks drag-over' : 'tasks'}>
        {column.taskIds.map(taskId => (
          <Task
            key={taskId}
            task={tasks[taskId]}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            isDragging={dragState.dragTaskId === taskId}
          />
        ))}
      </div>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (inputRef.current.value.trim()) {
            addTask(column.id, inputRef.current.value);
            inputRef.current.value = '';
          }
        }}
      >
        <input ref={inputRef} placeholder="Add task..." />
        <button type="submit">+</button>
      </form>
    </div>
  );
}


export default function Dashboard() {
  const { columns, tasks, moveTask, darkMode, toggleDarkMode } = useDashboardStore();
  const dragData = useRef({});
  const [dragState, setDragState] = React.useState({ dragTaskId: null, dragOverCol: null });

  const onDragStart = (e, taskId) => {
    dragData.current = { taskId, fromCol: findColumnId(taskId) };
    setDragState(s => ({ ...s, dragTaskId: taskId }));
    e.dataTransfer.effectAllowed = 'move';
  };
  const onDragEnd = () => {
    dragData.current = {};
    setDragState({ dragTaskId: null, dragOverCol: null });
  };
  const onDropTask = (e, toCol) => {
    e.preventDefault();
    const { taskId, fromCol } = dragData.current;
    if (!taskId || !fromCol) return;
    if (fromCol === toCol) return setDragState({ dragTaskId: null, dragOverCol: null });
    const toIndex = useDashboardStore.getState().columns.find(c => c.id === toCol).taskIds.length;
    moveTask(taskId, fromCol, toCol, toIndex);
    dragData.current = {};
    setDragState({ dragTaskId: null, dragOverCol: null });
  };
  const onDragOver = (e, colId) => {
    e.preventDefault();
    setDragState(s => (s.dragOverCol === colId ? s : { ...s, dragOverCol: colId }));
  };
  function findColumnId(taskId) {
    return columns.find(col => col.taskIds.includes(taskId))?.id;
  }

  return (
    <div className={darkMode ? 'dashboard dark' : 'dashboard'}>
      <header>
        <div style={{ flex: 1 }}>
          <h1>Project Management Dashboard</h1>
          <div className="subtitle">Created By Sheikh Sahel</div>
        </div>
        <button className="dark-toggle" onClick={toggleDarkMode}>
          {darkMode ? '🌙' : '☀️'}
        </button>
      </header>
      <div className="columns">
        {columns.map(col => (
          <Column
            key={col.id}
            column={col}
            tasks={tasks}
            onDropTask={onDropTask}
            onDragOver={onDragOver}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            dragState={dragState}
          />
        ))}
      </div>
    </div>
  );
}
