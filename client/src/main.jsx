import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";
import { CheckCircle2, Circle, Trash2 } from "lucide-react";
import "./styles.css";

const api = axios.create({
  baseURL: "http://localhost:5000/api"
});

function getToken() {
  return localStorage.getItem("token");
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function Auth({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");

    try {
      if (mode === "register") {
        await api.post("/auth/register", form);
      }

      const res = await api.post("/auth/login", {
        email: form.email,
        password: form.password
      });

      localStorage.setItem("token", res.data.token);
      onLogin(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  }

  return (
    <div className="auth-card">
      <h1>{mode === "login" ? "Login" : "Create account"}</h1>
      <p className="muted">Track your tasks and habits in one place.</p>

      <form onSubmit={submit}>
        {mode === "register" && (
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        )}

        <input
          placeholder="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && <p className="error">{error}</p>}

        <button type="submit">
          {mode === "login" ? "Login" : "Register"}
        </button>
      </form>

      <button className="link-btn" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Need an account? Register" : "Already have an account? Login"}
      </button>
    </div>
  );
}

function TaskPanel() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");

  async function load() {
    const res = await api.get("/tasks");
    setTasks(res.data);
  }

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;

    await api.post("/tasks", { title, priority: "medium" });
    setTitle("");
    load();
  }

  async function toggleTask(task) {
    await api.put(`/tasks/${task.id}`, {
      status: task.status === "done" ? "pending" : "done"
    });
    load();
  }

  async function deleteTask(id) {
    await api.delete(`/tasks/${id}`);
    load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="card">
      <h2>Tasks</h2>

      <form className="row" onSubmit={addTask}>
        <input
          placeholder="New task..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button>Add</button>
      </form>

      <div className="list">
        {tasks.map((task) => (
          <div className="item" key={task.id}>
            <button className="icon-btn" onClick={() => toggleTask(task)}>
              {task.status === "done" ? <CheckCircle2 /> : <Circle />}
            </button>

            <span className={task.status === "done" ? "done" : ""}>
              {task.title}
            </span>

            <button className="icon-btn danger" onClick={() => deleteTask(task.id)}>
              <Trash2 />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

function HabitPanel({ refreshTimeline }) {
  const [habits, setHabits] = useState([]);
  const [name, setName] = useState("");

  async function load() {
    const res = await api.get("/habits");
    setHabits(res.data);
  }

  async function addHabit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    await api.post("/habits", { name, frequency: "daily", targetCount: 1 });
    setName("");
    load();
    refreshTimeline();
  }

  async function toggleToday(id) {
    await api.post(`/habits/${id}/toggle-today`);
    load();
    refreshTimeline();
  }

  async function deleteHabit(id) {
    await api.delete(`/habits/${id}`);
    load();
    refreshTimeline();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="card">
      <h2>Habits</h2>

      <form className="row" onSubmit={addHabit}>
        <input
          placeholder="New habit..."
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button>Add</button>
      </form>

      <div className="list">
        {habits.map((habit) => {
          const completedToday = habit.HabitLogs?.some((log) => log.completed);

          return (
            <div className="item" key={habit.id}>
              <span>{habit.name}</span>
              {!completedToday && (
                <button onClick={() => toggleToday(habit.id)}>Toggle today</button>
              )}
              <button className="icon-btn danger" onClick={() => deleteHabit(habit.id)}>
                <Trash2 />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Timeline({ refreshKey }) {
  const [data, setData] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);

  function dateRange(from, to) {
    const dates = [];
    const start = new Date(from);
    const end = new Date(to);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(d.toISOString().slice(0, 10));
    }

    return dates.reverse();
  }

  async function load() {
    const res = await api.get("/timeline");
    setData(res.data);
  }

  async function saveNote(e) {
    e.preventDefault();

    await api.put(`/habits/${selectedLog.habit.id}/logs/${selectedLog.date}`, {
      note: selectedLog.note
    });

    setSelectedLog(null);
    load();
  }

  useEffect(() => {
    load();
  }, [refreshKey]);

  if (!data) return null;

  const dates = dateRange(data.from, data.to);

  return (
    <section className="card wide">
      <h2>Habit timeline</h2>
      <p className="muted">Last 30 days</p>

      <div className="timeline-scroll">
        <div className="timeline">
          <div className="timeline-header"></div>
          {dates.map((date) => (
            <div className="date-label" key={date}>
              {date.slice(5)}
            </div>
          ))}

          {data.habits.map((habit) => (
            <React.Fragment key={habit.id}>
              <div className="habit-name">{habit.name}</div>
              {dates.map((date) => {
                const log = habit.HabitLogs?.find((item) => item.date === date);

                return (
                  <button
                    key={`${habit.id}-${date}`}
                    title={`${habit.name} - ${date}`}
                    className={`dot ${log?.completed ? "active" : ""} ${log?.note ? "has-note" : ""}`}
                    onClick={() =>
                      setSelectedLog({
                        habit,
                        date,
                        note: log?.note || ""
                      })
                    }
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>

      {selectedLog && (
        <div className="note-editor">
          <div>
            <h3>{selectedLog.habit.name}</h3>
            <p className="muted">{selectedLog.date}</p>
          </div>

          <form onSubmit={saveNote}>
            <textarea
              placeholder="What did you do for this habit today?"
              value={selectedLog.note}
              onChange={(e) =>
                setSelectedLog({ ...selectedLog, note: e.target.value })
              }
            />
            <div className="row actions">
              <button type="submit">Save note</button>
              <button
                className="secondary-btn"
                type="button"
                onClick={() => setSelectedLog(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (getToken()) {
      setUser({ name: "User" });
    }
  }, []);

  function logout() {
    localStorage.removeItem("token");
    setUser(null);
  }

  if (!user) {
    return (
      <main className="page centered">
        <Auth onLogin={setUser} />
      </main>
    );
  }

  return (
    <main className="page">
      <header className="topbar">
        <div>
          <h1>To-Do + Habit Tracker</h1>
          <p className="muted">Simple MVP dashboard</p>
        </div>
        <button onClick={logout}>Logout</button>
      </header>

      <div className="grid">
        <TaskPanel />
        <HabitPanel refreshTimeline={() => setRefreshKey((x) => x + 1)} />
      </div>

      <Timeline refreshKey={refreshKey} />
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
