import Dexie, { type Table } from "dexie";
import type { Column } from "./store/taskStore";

export type Member = {
  id: number;
  name: string;
  email: string;
};

class KanbanDatabase extends Dexie {
  columns!: Table<Column, string>;
  members!: Table<Member, number>;

  constructor() {
    super("KanbanDatabase");

    this.version(1).stores({
      columns: "id",
      members: "id",
    });
  }
}

export const db = new KanbanDatabase();