
import { useState } from "react";
import { useTaskStore } from "./store/taskStore";
import { db } from "./db";
import { useEffect } from "react";

function MyTasks() {
  const columns = useTaskStore((state) => state.columns);

  const [filter, setFilter] = useState("All");
  const [members, setMembers] = useState<
    { id: number; name: string; email: string }[]
  >([]);
  const [memberFilter, setMemberFilter] = useState("All");

  useEffect(() => {
    const loadMembers = async () => {
      const savedMembers = await db.members.toArray();
      setMembers(savedMembers);
    };

    loadMembers();
  }, []);

  const allTasks = columns.flatMap((column) =>
    column.tasks.map((task) => ({
      ...task,
      status: column.title,
    }))
  );

  const filteredTasks = allTasks.filter((task) => {
    const matchesStatus =
      filter === "All" || task.status === filter;

    const matchesMember =
      memberFilter === "All" ||
      task.assignedTo === Number(memberFilter);

    return matchesStatus && matchesMember;
  });

  return (
    <section className="mt-8 rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-2xl font-bold text-slate-800">
        My Tasks
      </h2>

      <div className="mb-5 flex flex-wrap gap-3">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-lg border border-slate-300 p-3"
        >
          <option value="All">All Tasks</option>
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>

        <select
          value={memberFilter}
          onChange={(e) => setMemberFilter(e.target.value)}
          className="rounded-lg border border-slate-300 p-3"
        >
          <option value="All">All Team Members</option>
          {members.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
      </div>

      {filteredTasks.length === 0 ? (
        <p className="text-slate-500">No tasks found.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTasks.map((task) => {
            const assignedMember = members.find(
              (member) => member.id === task.assignedTo
            );

            return (
              <div
                key={task.id}
                className="rounded-lg border border-slate-200 p-4"
              >
                <h3 className="font-semibold text-slate-800">
                  {task.title}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {task.description}
                </p>

                <p className="mt-3 text-sm font-medium text-blue-600">
                  Status: {task.status}
                </p>

                <p className="mt-2 text-sm font-medium text-green-600">
                  Assigned to: {assignedMember?.name || "Unassigned"}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MyTasks;
