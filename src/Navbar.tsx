
type NavbarProps = {
  activePage: string;
  setActivePage: (page: string) => void;
};

function Navbar({ activePage, setActivePage }: NavbarProps) {
  const menuItems = [
    "Dashboard",
    "My Tasks",
    "Team Members",
    "Settings",
  ];

  return (
    <nav className="mb-8 flex flex-wrap gap-3 rounded-xl bg-slate-800 p-4">
      {menuItems.map((item) => (
        <button
          key={item}
          onClick={() => setActivePage(item)}
          className={`rounded-lg px-4 py-2 font-medium ${
            activePage === item
              ? "bg-blue-600 text-white"
              : "text-slate-200 hover:bg-slate-700"
          }`}
        >
          {item}
        </button>
      ))}
    </nav>
  );
}

export default Navbar;
