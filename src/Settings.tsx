
type SettingsProps = {
  theme: string;
  setTheme: (theme: string) => void;
};

function Settings({ theme, setTheme }: SettingsProps) {
  return (
    <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
      <h2 className="mb-6 text-2xl font-bold text-slate-800">
        Settings
      </h2>

      <div className="mb-6">
        <h3 className="mb-2 font-semibold text-slate-700">
          Appearance
        </h3>

        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className="rounded-lg border border-slate-300 p-3"
        >
          <option value="Light">Light Theme</option>
          <option value="Dark">Dark Theme</option>
        </select>
      </div>

      <p className="text-sm text-slate-500">
        Current Theme: {theme}
      </p>
    </section>
  );
}

export default Settings;
