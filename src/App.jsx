import { useState } from "react";
import { listByMonth, listAll, createExpense, deleteExpense } from "./services/expenses";

function currentYearMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [mode, setMode] = useState("month"); // "month" | "all"
  const [month, setMonth] = useState(currentYearMonth());
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const [form, setForm] = useState({
    date: today(),
    category: "",
    description: "",
    amount: "",
  });

  async function load() {
    try {
      setLoading(true);
      setError("");
      setInfo("");
      const data = mode === "all" ? await listAll() : await listByMonth(month);
      setItems(data.items ?? []);
      setTotal(data.total ?? 0);
    } catch (e) {
      setError(e?.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  async function onCreate(ev) {
    ev.preventDefault();
    try {
      setError("");
      setInfo("");
      const payload = {
        date: form.date,
        category: form.category.trim(),
        description: form.description.trim(),
        amount: form.amount === "" ? null : Number(form.amount),
      };
      if (!payload.date || !payload.category || !payload.description || payload.amount == null) {
        throw new Error("Please fill all fields");
      }
      await createExpense(payload);
      setInfo("Saved ✔");
      setForm((f) => ({ ...f, description: "", amount: "" }));
      await load();
    } catch (e) {
      setError(e?.message || "Failed to save");
    }
  }

  async function onDelete(id) {
    if (!confirm("Delete this expense?")) return;
    try {
      setError("");
      setInfo("");
      await deleteExpense(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      const victim = items.find((x) => x.id === id);
      if (victim) setTotal((t) => Number((t - Number(victim.amount || 0)).toFixed(2)));
      setInfo("Deleted ✔");
    } catch (e) {
      setError(e?.message || "Failed to delete");
    }
  }

  return (
    <div className="container">
      <h1 className="title">Expense Tracker</h1>
      <p className="subtitle">GET (month/all) • POST • DELETE</p>

      <div className="controls">
        <div className="group">
          <span className="label">Mode</span>
          <div className="radio">
            <label>
              <input
                type="radio"
                name="mode"
                value="month"
                checked={mode === "month"}
                onChange={() => setMode("month")}
              />{" "}
              By month
            </label>
            <label>
              <input
                type="radio"
                name="mode"
                value="all"
                checked={mode === "all"}
                onChange={() => setMode("all")}
              />{" "}
              All
            </label>
          </div>
        </div>

        <div className="group">
          <label className="label">Month</label>
          <input
            className="input"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            disabled={mode === "all"}
          />
        </div>

        <button className="btn btn-primary" onClick={load}>
          Load
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p className="flash-error">{error}</p>}
      {info && <p className="flash-info">{info}</p>}

      <section className="card">
        <h2 className="card-title">Add Expense</h2>
        <form className="form-grid" onSubmit={onCreate}>
          <div className="group">
            <label className="label">Date</label>
            <input
              className="input"
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              required
            />
          </div>
          <div className="group">
            <label className="label">Category</label>
            <input
              className="input"
              type="text"
              placeholder="GROCERIES"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
          </div>
          <div className="group">
            <label className="label">Description</label>
            <input
              className="input"
              type="text"
              placeholder="Notes"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </div>
          <div className="group">
            <label className="label">Amount</label>
            <input
              className="input"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              required
            />
          </div>
          <div className="group">
            <button className="btn btn-primary" type="submit">
              Save
            </button>
          </div>
        </form>
      </section>

      <div className="header-row">
        <h2 className="title">Expenses</h2>
        <div className="total">
          <small>{mode === "all" ? "Total (All)" : `Total for ${month}`}</small>
          <strong>₹{Number(total).toFixed(2)}</strong>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="subtitle">No data. Click Load.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              <th>Description</th>
              <th className="right">Amount</th>
              <th className="right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id}>
                <td>{e.date}</td>
                <td>{e.category}</td>
                <td>{e.description}</td>
                <td className="right">₹{Number(e.amount).toFixed(2)}</td>
                <td className="right">
                  <button className="btn btn-danger btn-sm" onClick={() => onDelete(e.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
