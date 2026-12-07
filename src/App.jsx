import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  Settings,
  Plus,
  Search,
  Bell,
  Clock,
  CheckCircle2,
  Circle,
  Pencil,
  Trash2,
  X,
  ListTodo,
  Menu,
  Flag,
} from "lucide-react";

import "./App.css";

const initialTasks = [
  {
    id: 1,
    title: "Complete React project",
    description: "Finish the TaskFlow dashboard.",
    priority: "High",
    dueDate: "2026-12-05",
    completed: false,
  },
  {
    id: 2,
    title: "Learn Tailwind CSS",
    description: "Practice responsive layouts.",
    priority: "Medium",
    dueDate: "2026-12-06",
    completed: false,
  },
  {
    id: 3,
    title: "Update portfolio",
    description: "Add recent projects to my portfolio.",
    priority: "Low",
    dueDate: "2026-12-08",
    completed: true,
  },
];

function AppContent() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem("taskflow-tasks");
      return saved ? JSON.parse(saved) : initialTasks;
    } catch {
      return initialTasks;
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Completed" && task.completed) ||
      (filter === "Pending" && !task.completed);

    return matchesSearch && matchesFilter;
  });

  function saveTask(taskData) {
    if (editingTask) {
      setTasks(current =>
        current.map(task =>
          task.id === editingTask.id
            ? { ...taskData, id: task.id, completed: task.completed }
            : task
        )
      );
    } else {
      setTasks(current => [
        { ...taskData, id: Date.now(), completed: false },
        ...current,
      ]);
    }

    setShowForm(false);
    setEditingTask(null);
  }

  function deleteTask(id) {
    if (window.confirm("Are you sure you want to delete this task?")) {
      setTasks(current => current.filter(task => task.id !== id));
    }
  }

  function toggleTask(id) {
    setTasks(current =>
      current.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  const location = useLocation();

  const pageName =
    location.pathname === "/tasks" ? "My Tasks" :
    location.pathname === "/calendar" ? "Calendar" :
    location.pathname === "/settings" ? "Settings" :
    "Dashboard";

  return (
    <div className="app-layout">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><CheckSquare /></div>
          <div>
            <h1>TaskFlow</h1>
            <span>SMART PRODUCTIVITY</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X />
          </button>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        <nav className="navigation">
          {[
            { to: "/", label: "Dashboard", icon: LayoutDashboard },
            { to: "/tasks", label: "My Tasks", icon: ListTodo },
            { to: "/calendar", label: "Calendar", icon: CalendarDays },
            { to: "/settings", label: "Settings", icon: Settings },
          ].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              onClick={() => setMobileMenu(false)}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <Flag size={20} />
          <h3>Stay productive!</h3>
          <p>Small steps every day lead to big achievements.</p>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${total ? completed / total * 100 : 0}%` }}
            />
          </div>
          <span>{completed} of {total} tasks completed</span>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            <button
              className="menu-button"
              onClick={() => setMobileMenu(true)}
            >
              <Menu />
            </button>
            <div>
              <h2>{pageName}</h2>
              <p>Welcome back! Here's your productivity overview.</p>
            </div>
          </div>

          <div className="profile">
            <button className="notification"><Bell /></button>
            <div className="avatar">A</div>
            <div className="profile-info">
              <strong>My Workspace</strong>
              <span>Personal account</span>
            </div>
          </div>
        </header>

        <div className="page-content">
          <Routes>
            <Route path="/" element={
              <Dashboard {...{
                total, completed, pending, filter, setFilter,
                search, setSearch, filteredTasks, toggleTask,
                deleteTask, setEditingTask, setShowForm
              }} />
            } />

            <Route path="/tasks" element={
              <Dashboard {...{
                total, completed, pending, filter, setFilter,
                search, setSearch, filteredTasks, toggleTask,
                deleteTask, setEditingTask, setShowForm
              }} />
            } />

            <Route path="/calendar" element={
              <section className="simple-page">
                <h2>Task Calendar</h2>
                <p>Your upcoming task deadlines.</p>
                {tasks.filter(t => t.dueDate).map(task => (
                  <div className="calendar-task" key={task.id}>
                    <strong>{task.title}</strong>
                    <span>{task.dueDate}</span>
                  </div>
                ))}
              </section>
            } />

            <Route path="/settings" element={
              <section className="simple-page">
                <h2>Settings</h2>
                <p>Your tasks are stored in this browser.</p>
                <button className="delete-all" onClick={() => {
                  if (window.confirm("Delete all tasks?")) setTasks([]);
                }}>
                  Clear all tasks
                </button>
              </section>
            } />
          </Routes>
        </div>
      </main>

      {showForm && (
        <TaskForm
          onSave={saveTask}
          onClose={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
          editingTask={editingTask}
        />
      )}
    </div>
  );
}
function Dashboard({
  total,
  completed,
  pending,
  filter,
  setFilter,
  search,
  setSearch,
  filteredTasks,
  toggleTask,
  deleteTask,
  setEditingTask,
  setShowForm,
}) {
  const stats = [
    { label: "Total Tasks", value: total, icon: ListTodo, color: "purple" },
    { label: "Completed", value: completed, icon: CheckCircle2, color: "green" },
    { label: "Pending", value: pending, icon: Clock, color: "orange" },
  ];

  return (
    <div className="dashboard">
      <div className="welcome-section">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Your productivity dashboard</h1>
          <p>Organize your day, focus on priorities and get things done.</p>
        </div>

        <button className="primary-button" onClick={() => setShowForm(true)}>
          <Plus size={19} /> Add New Task
        </button>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>
              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <section className="tasks-section">
        <div className="section-heading">
          <div>
            <h2>My Tasks</h2>
            <p>Manage and track your daily activities.</p>
          </div>
          <span className="task-count">{total} tasks</span>
        </div>

        <div className="toolbar">
          <div className="search-box">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-buttons">
            {["All", "Pending", "Completed"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={filter === item ? "filter-active" : ""}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="task-list">
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              <ListTodo size={42} />
              <h3>No tasks found</h3>
              <p>Add a new task or change your search and filters.</p>
              <button onClick={() => setShowForm(true)}>
                <Plus size={17} /> Create a task
              </button>
            </div>
          ) : (
            filteredTasks.map((task) => (
              <article className="task-card" key={task.id}>
                <button
                  className={`complete-button ${task.completed ? "is-completed" : ""}`}
                  onClick={() => toggleTask(task.id)}
                  title="Toggle completion"
                >
                  {task.completed ? (
                    <CheckCircle2 size={23} />
                  ) : (
                    <Circle size={23} />
                  )}
                </button>

                <div className="task-details">
                  <h3 className={task.completed ? "task-done" : ""}>
                    {task.title}
                  </h3>
                  <p>{task.description}</p>

                  <div className="task-meta">
                    <span className={`priority ${task.priority.toLowerCase()}`}>
                      {task.priority} priority
                    </span>
                    {task.dueDate && (
                      <span className="due-date">
                        <CalendarDays size={14} />
                        {task.dueDate}
                      </span>
                    )}
                    <span className={task.completed ? "status-done" : "status-pending"}>
                      {task.completed ? "Completed" : "Pending"}
                    </span>
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    title="Edit task"
                    onClick={() => {
                      setEditingTask(task);
                      setShowForm(true);
                    }}
                  >
                    <Pencil size={17} />
                  </button>
                  <button
                    title="Delete task"
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function TaskForm({ onSave, onClose, editingTask }) {
  const [title, setTitle] = useState(editingTask?.title || "");
  const [description, setDescription] = useState(editingTask?.description || "");
  const [priority, setPriority] = useState(editingTask?.priority || "Medium");
  const [dueDate, setDueDate] = useState(editingTask?.dueDate || "");

  function handleSubmit(e) {
    e.preventDefault();

    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate,
    });
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-heading">
          <div>
            <h2>{editingTask ? "Edit Task" : "Create New Task"}</h2>
            <p>Fill in the details of your task below.</p>
          </div>
          <button onClick={onClose}><X /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Task Title *</label>
          <input
            required
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Complete React project"
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your task..."
            rows={4}
          />

          <label>Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>

          <label>Due Date</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <div className="modal-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-button">
              {editingTask ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}