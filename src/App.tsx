
import { useEffect, useState } from "react";

import {
  DndContext,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";

import { arrayMove } from "@dnd-kit/sortable";

import BoardColumn from "./BoardColumn";
import MyTasks from "./MyTasks";
import Navbar from "./Navbar";
import TeamMembers from "./TeamMembers";
import Settings from "./Settings";

import {
  useTaskStore,
  type Task,
} from "./store/taskStore";

import { db, type Member } from "./db";

function App() {
  const columns = useTaskStore((state) => state.columns);
  const setColumns = useTaskStore((state) => state.setColumns);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignedTo, setAssignedTo] = useState<number | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("Light");

  // Load tasks and team members
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedColumns = await db.columns.toArray();
        const savedMembers = await db.members.toArray();

        if (savedColumns.length > 0) {
          setColumns(savedColumns);
        } else {
          await db.columns.bulkPut(columns);
        }

        setMembers(savedMembers);
      } catch (error) {
        console.error("Database loading failed:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Refresh team members
  useEffect(() => {
    if (activePage === "Team Members") {
      db.members.toArray().then(setMembers);
    }
  }, [activePage]);

  // Save tasks
  const saveColumns = async (updatedColumns: typeof columns) => {
    setColumns(updatedColumns);

    try {
      await db.columns.bulkPut(updatedColumns);
    } catch (error) {
      console.error("Database saving failed:", error);
      alert("Unable to save tasks.");
    }
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  // Add Task
  const addTask = async () => {
    if (!title.trim()) {
      alert("Please enter a task title");
      return;
    }

    const newTask: Task = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      assignedTo,
    };

    const updatedColumns = columns.map((column) =>
      column.id === "todo"
        ? {
            ...column,
            tasks: [...column.tasks, newTask],
          }
        : column
    );

    await saveColumns(updatedColumns);

    setTitle("");
    setDescription("");
    setAssignedTo(null);
  };

  // Edit Task
  const editTask = async (id: number) => {
    const task = columns
      .flatMap((column) => column.tasks)
      .find((item) => item.id === id);

    if (!task) return;

    const newTitle = window.prompt(
      "Enter new task title:",
      task.title
    );

    if (newTitle === null || !newTitle.trim()) return;

    const newDescription = window.prompt(
      "Enter new description:",
      task.description
    );

    if (newDescription === null) return;

    const currentMember = members.find(
      (member) => member.id === task.assignedTo
    );

    const memberList = members
      .map((member) => member.name)
      .join(", ");

    const selectedName = window.prompt(
      `Enter member name to assign:\n${memberList}\n\nType Unassigned to remove assignment:`,
      currentMember?.name ?? "Unassigned"
    );

    if (selectedName === null) return;

    let newAssignedTo: number | null = null;

    if (selectedName.trim().toLowerCase() !== "unassigned") {
      const selectedMember = members.find(
        (member) =>
          member.name.toLowerCase() ===
          selectedName.trim().toLowerCase()
      );

      if (!selectedMember) {
        alert("Member not found. Please enter a valid member name.");
        return;
      }

      newAssignedTo = selectedMember.id;
    }

    const updatedColumns = columns.map((column) => ({
      ...column,
      tasks: column.tasks.map((item) =>
        item.id === id
          ? {
              ...item,
              title: newTitle.trim(),
              description: newDescription,
              assignedTo: newAssignedTo,
            }
          : item
      ),
    }));

    await saveColumns(updatedColumns);
  };

  // Delete Task
  const deleteTask = async (id: number) => {
    if (!window.confirm("Do you want to delete this task?")) {
      return;
    }

    const updatedColumns = columns.map((column) => ({
      ...column,
      tasks: column.tasks.filter((task) => task.id !== id),
    }));

    await saveColumns(updatedColumns);
  };

  // Drag and Drop
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const sourceColumn = columns.find((column) =>
      column.tasks.some(
        (task) => task.id === Number(active.id)
      )
    );

    const targetColumn = columns.find(
      (column) =>
        column.id === String(over.id) ||
        column.tasks.some(
          (task) => task.id === Number(over.id)
        )
    );

    if (!sourceColumn || !targetColumn) return;

    const activeTask = sourceColumn.tasks.find(
      (task) => task.id === Number(active.id)
    );

    if (!activeTask) return;

    let updatedColumns;

    if (sourceColumn.id === targetColumn.id) {
      const oldIndex = sourceColumn.tasks.findIndex(
        (task) => task.id === Number(active.id)
      );

      const newIndex = sourceColumn.tasks.findIndex(
        (task) => task.id === Number(over.id)
      );

      if (newIndex === -1) return;

      updatedColumns = columns.map((column) =>
        column.id === sourceColumn.id
          ? {
              ...column,
              tasks: arrayMove(
                column.tasks,
                oldIndex,
                newIndex
              ),
            }
          : column
      );
    } else {
      updatedColumns = columns.map((column) => {
        if (column.id === sourceColumn.id) {
          return {
            ...column,
            tasks: column.tasks.filter(
              (task) => task.id !== activeTask.id
            ),
          };
        }

        if (column.id === targetColumn.id) {
          const targetIndex = column.tasks.findIndex(
            (task) => task.id === Number(over.id)
          );

          const newTasks = [...column.tasks];

          if (targetIndex === -1) {
            newTasks.push(activeTask);
          } else {
            newTasks.splice(targetIndex, 0, activeTask);
          }

          return {
            ...column,
            tasks: newTasks,
          };
        }

        return column;
      });
    }

    await saveColumns(updatedColumns);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-100 p-8">
        <p className="text-lg font-semibold">
          Loading Kanban Board...
        </p>
      </main>
    );
  }

  return (
    <main
      className={`min-h-screen p-8 transition-colors ${
        theme === "Dark"
          ? "bg-slate-900 text-white"
          : "bg-slate-100 text-slate-800"
      }`}
    >
      <header className="mb-8">
        <h1
          className={`text-3xl font-bold ${
            theme === "Dark" ? "text-white" : "text-slate-800"
          }`}
        >
          Kanban Board
        </h1>

        <p
          className={`mt-2 ${
            theme === "Dark" ? "text-slate-300" : "text-slate-500"
          }`}
        >
          Manage your tasks and track your progress.
        </p>
      </header>

      <Navbar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {activePage === "Dashboard" && (
        <>
          <section
            className={`mb-8 rounded-xl p-5 shadow-sm ${
              theme === "Dark" ? "bg-slate-800" : "bg-white"
            }`}
          >
            <h2
              className={`mb-4 text-xl font-semibold ${
                theme === "Dark" ? "text-white" : "text-slate-800"
              }`}
            >
              Add New Task
            </h2>

            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Enter task title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-lg border border-slate-300 p-3 text-slate-800"
              />

              <textarea
                placeholder="Enter task description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-lg border border-slate-300 p-3 text-slate-800"
              />

              <select
                value={assignedTo ?? ""}
                onChange={(e) =>
                  setAssignedTo(
                    e.target.value === ""
                      ? null
                      : Number(e.target.value)
                  )
                }
                className="rounded-lg border border-slate-300 p-3 text-slate-800"
              >
                <option value="">Unassigned</option>

                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>

              <button
                onClick={addTask}
                className="w-fit rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
              >
                + Add Task
              </button>
            </div>
          </section>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={handleDragEnd}
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {columns.map((column) => (
                <BoardColumn
                  key={column.id}
                  id={column.id}
                  title={column.title}
                  tasks={column.tasks}
                  members={members}
                  onEdit={editTask}
                  onDelete={deleteTask}
                />
              ))}
            </div>
          </DndContext>
        </>
      )}

      {activePage === "My Tasks" && <MyTasks />}

      {activePage === "Team Members" && <TeamMembers />}

      {activePage === "Settings" && (
        <Settings
          theme={theme}
          setTheme={setTheme}
        />
      )}
    </main>
  );
}

export default App;
