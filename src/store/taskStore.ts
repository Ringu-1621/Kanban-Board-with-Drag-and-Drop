
import { create } from "zustand";

export type Task = {
  id: number;
  title: string;
  description: string;
  assignedTo?: number | null;
};

export type Column = {
  id: string;
  title: string;
  tasks: Task[];
};

type TaskStore = {
  columns: Column[];
  setColumns: (columns: Column[]) => void;
};

export const useTaskStore = create<TaskStore>((set) => ({
  columns: [
    {
      id: "todo",
      title: "To Do",
      tasks: [
        {
          id: 1,
          title: "Design Dashboard",
          description: "Create the Kanban board layout",
          assignedTo: null,
        },
        {
          id: 2,
          title: "Create Login Page",
          description: "Build the user login interface",
          assignedTo: null,
        },
      ],
    },
    {
      id: "progress",
      title: "In Progress",
      tasks: [
        {
          id: 3,
          title: "Develop Task Cards",
          description: "Create reusable task components",
          assignedTo: null,
        },
      ],
    },
    {
      id: "done",
      title: "Done",
      tasks: [
        {
          id: 4,
          title: "Project Setup",
          description: "React and TypeScript setup completed",
          assignedTo: null,
        },
      ],
    },
  ],
  setColumns: (columns) => set({ columns }),
}));
