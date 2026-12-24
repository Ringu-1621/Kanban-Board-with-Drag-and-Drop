
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type TaskCardProps = {
  id: number;
  title: string;
  description: string;
  assignedMember?: string;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
};

function TaskCard({
  id,
  title,
  description,
  assignedMember,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="rounded-lg bg-white p-4 shadow-sm cursor-grab active:cursor-grabbing"
    >
      <h3 className="font-semibold text-slate-800">
        {title}
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>

      <div className="mt-3 rounded-lg bg-blue-50 px-3 py-2">
        <p className="text-sm font-medium text-blue-700">
          Assigned to: {assignedMember || "Unassigned"}
        </p>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onEdit(id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="rounded bg-blue-500 px-3 py-1 text-sm text-white"
        >
          Edit
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(id);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="rounded bg-red-500 px-3 py-1 text-sm text-white"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;
