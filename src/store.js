import { create } from 'zustand';
import { nanoid } from 'nanoid';

const initialColumns = [
  { id: 'todo', name: 'To Do', taskIds: [] },
  { id: 'inprogress', name: 'In Progress', taskIds: [] },
  { id: 'done', name: 'Done', taskIds: [] },
];

export const useDashboardStore = create((set, get) => ({
  columns: initialColumns,
  tasks: {},
  darkMode: false,
  addTask: (columnId, text) => {
    const id = nanoid();
    set(state => {
      const newTask = { id, text };
      return {
        tasks: { ...state.tasks, [id]: newTask },
        columns: state.columns.map(col =>
          col.id === columnId
            ? { ...col, taskIds: [...col.taskIds, id] }
            : col
        ),
      };
    });
  },
  moveTask: (taskId, fromCol, toCol, toIndex) => {
    set(state => {
      const columns = state.columns.map(col => {
        if (col.id === fromCol) {
          return { ...col, taskIds: col.taskIds.filter(id => id !== taskId) };
        }
        if (col.id === toCol) {
          const newTaskIds = [...col.taskIds];
          newTaskIds.splice(toIndex, 0, taskId);
          return { ...col, taskIds: newTaskIds };
        }
        return col;
      });
      return { columns };
    });
  },
  deleteTask: (taskId) => {
    set(state => {
      // Remove from tasks
      const { [taskId]: _, ...restTasks } = state.tasks;
      // Remove from columns
      const columns = state.columns.map(col => ({
        ...col,
        taskIds: col.taskIds.filter(id => id !== taskId)
      }));
      return { tasks: restTasks, columns };
    });
  },
  toggleDarkMode: () => set(state => ({ darkMode: !state.darkMode })),
  // Placeholder for real-time sync
  sync: () => {},
}));
