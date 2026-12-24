
import { useEffect, useState } from "react";
import { db, type Member } from "./db";

function TeamMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const loadMembers = async () => {
      const savedMembers = await db.members.toArray();
      setMembers(savedMembers);
    };

    loadMembers();
  }, []);

  const addMember = async () => {
    if (!name.trim() || !email.trim()) {
      alert("Please enter name and email");
      return;
    }

    const newMember: Member = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
    };

    await db.members.add(newMember);
    setMembers((previous) => [...previous, newMember]);

    setName("");
    setEmail("");
  };

  const deleteMember = async (id: number) => {
    if (!window.confirm("Delete this team member?")) return;

    await db.members.delete(id);

    setMembers((previous) =>
      previous.filter((member) => member.id !== id)
    );
  };

  return (
    <section className="rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-5 text-2xl font-bold text-slate-800">
        Team Members
      </h2>

      <div className="mb-8 flex flex-col gap-3">
        <input
          type="text"
          placeholder="Enter member name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg border border-slate-300 p-3"
        />

        <input
          type="email"
          placeholder="Enter member email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-slate-300 p-3"
        />

        <button
          onClick={addMember}
          className="w-fit rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
        >
          + Add Member
        </button>
      </div>

      <h3 className="mb-4 text-lg font-semibold">
        Team List ({members.length})
      </h3>

      {members.length === 0 ? (
        <p className="text-slate-500">No team members added yet.</p>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
            >
              <div>
                <h4 className="font-semibold text-slate-800">
                  {member.name}
                </h4>
                <p className="text-sm text-slate-500">
                  {member.email}
                </p>
              </div>

              <button
                onClick={() => deleteMember(member.id)}
                className="rounded-lg bg-red-500 px-4 py-2 text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default TeamMembers;
