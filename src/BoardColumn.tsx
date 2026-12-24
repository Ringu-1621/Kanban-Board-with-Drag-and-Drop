
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import TaskCard from "./TaskCard";
import type { Member } from "./db";
import type { Task } from "./store/taskStore";

type BoardColumnProps = {
  id: string;
  title: string;
  tasks: Task[];
  members: Member[];
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
};

function BoardColumn({
  id,
  title,
  tasks,
  members,
  onEdit,
  onDelete,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  return (
    <section
      ref={setNodeRef}
      className={`rounded-xl p-4 min-h-80 ${
        isOver ? "bg-blue-100" : "bg-slate-200"
      }`}
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800">
          {title}
        </h2>

        <span className="rounded-full bg-white px-3 py-1 text-sm">
          {tasks.length}
        </span>
      </div>

      <SortableContext
        items={tasks.map((task) => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3 min-h-40">
          {tasks.map((task) => {
            const assignedMember = members.find(
              (member) => member.id === task.assignedTo
            );

            return (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                description={task.description}
                assignedMember={assignedMember?.name}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            );
          })}
        </div>
      </SortableContext>
    </section>
  );
}

export default BoardColumn;
