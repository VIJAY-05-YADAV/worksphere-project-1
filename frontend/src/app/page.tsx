"use client";

import { useEffect, useMemo, useState } from "react";

type Project = {
  id: number;
  name: string;
  description: string;
  status: string;
};

type Task = {
  id: number;
  title: string;
  project: string;
  priority: string;
  done: boolean;
};

type Member = {
  id: number;
  name: string;
  email: string;
  role: string;
};

const initialProjects: Project[] = [
  { id: 1, name: "Website Development", description: "Company website project", status: "In Progress" },
  { id: 2, name: "Mobile App Design", description: "Mobile application UI", status: "Planning" },
  { id: 3, name: "Marketing Campaign", description: "Marketing and promotion", status: "Completed" },
];

const initialTasks: Task[] = [
  { id: 1, title: "Complete project setup", project: "Website Development", priority: "High", done: false },
  { id: 2, title: "Design dashboard", project: "Mobile App Design", priority: "Medium", done: false },
  { id: 3, title: "Review team work", project: "Marketing Campaign", priority: "Low", done: true },
];

const initialMembers: Member[] = [
  { id: 1, name: "Admin", email: "admin@worksphere.com", role: "Administrator" },
  { id: 2, name: "Project Manager", email: "manager@worksphere.com", role: "Manager" },
  { id: 3, name: "Developer", email: "developer@worksphere.com", role: "Developer" },
];

const menu = [
  { name: "Dashboard", icon: "🏠" },
  { name: "Projects", icon: "📁" },
  { name: "Tasks", icon: "✓" },
  { name: "Team Members", icon: "👥" },
  { name: "Settings", icon: "⚙️" },
];

export default function Home() {
  const [page, setPage] = useState("Dashboard");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [workspace, setWorkspace] = useState("WorkSphere Workspace");
  const [profile, setProfile] = useState("Admin");
  const [notifications, setNotifications] = useState(true);
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [taskName, setTaskName] = useState("");
  const [taskProject, setTaskProject] = useState("");
  const [taskPriority, setTaskPriority] = useState("Medium");
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("Developer");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("worksphere-data");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.projects)) setProjects(data.projects);
        if (Array.isArray(data.tasks)) setTasks(data.tasks);
        if (Array.isArray(data.members)) setMembers(data.members);
        if (typeof data.workspace === "string") setWorkspace(data.workspace);
        if (typeof data.profile === "string") setProfile(data.profile);
        if (typeof data.notifications === "boolean") setNotifications(data.notifications);
      }
    } catch {
      console.log("Could not load saved workspace data.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("worksphere-data", JSON.stringify({
      projects, tasks, members, workspace, profile, notifications
    }));
  }, [loaded, projects, tasks, members, workspace, profile, notifications]);

  const completedTasks = tasks.filter(t => t.done).length;
  const filteredProjects = projects.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  const filteredTasks = tasks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase())
  );
  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  );

  function addProject() {
    if (!projectName.trim()) return alert("Please enter project name");
    setProjects([...projects, {
      id: Date.now(),
      name: projectName.trim(),
      description: projectDescription.trim(),
      status: "Planning"
    }]);
    setProjectName("");
    setProjectDescription("");
  }

  function addTask() {
    if (!taskName.trim()) return alert("Please enter task name");
    setTasks([...tasks, {
      id: Date.now(),
      title: taskName.trim(),
      project: taskProject || "General",
      priority: taskPriority,
      done: false
    }]);
    setTaskName("");
    setTaskProject("");
    setTaskPriority("Medium");
  }

  function addMember() {
    if (!memberName.trim() || !memberEmail.trim()) {
      return alert("Please enter member name and email");
    }
    setMembers([...members, {
      id: Date.now(),
      name: memberName.trim(),
      email: memberEmail.trim(),
      role: memberRole
    }]);
    setMemberName("");
    setMemberEmail("");
    setMemberRole("Developer");
  }

  function editProject(project: Project) {
    const newName = window.prompt("Enter new project name:", project.name);
    if (newName?.trim()) {
      setProjects(projects.map(p =>
        p.id === project.id ? { ...p, name: newName.trim() } : p
      ));
    }
  }

  function exportData() {
    const data = JSON.stringify({
      projects, tasks, members, workspace, profile, notifications
    }, null, 2);
    const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "worksphere-backup.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  const card = "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm";
  const field = "w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500";
  const primary = "bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-3 font-semibold";
  const secondary = "bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl px-4 py-2";
  const heading = "text-2xl font-bold text-slate-900";

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 md:flex">

      <aside className="bg-slate-950 text-white p-5 md:w-64 md:min-h-screen md:fixed md:inset-y-0">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-600 rounded-xl p-3 text-xl">W</div>
          <div>
            <h1 className="text-xl font-bold">WorkSphere</h1>
            <p className="text-xs text-slate-400">Workspace Platform</p>
          </div>
        </div>

        <p className="text-xs uppercase tracking-widest text-slate-500 mb-3">Main Menu</p>
        <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {menu.map(item => (
            <button
              key={item.name}
              onClick={() => { setPage(item.name); setSearch(""); }}
              className={`text-left p-3 rounded-xl flex items-center gap-3 transition ${
                page === item.name ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span>{item.icon}</span>
              <span className="text-sm font-medium">{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="hidden md:block mt-12 bg-slate-900 p-4 rounded-xl">
          <p className="text-sm font-semibold">Your Workspace</p>
          <p className="text-xs text-slate-400 mt-2">{workspace}</p>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-8 md:ml-64">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-sm text-slate-500">{workspace}</p>
            <h2 className="text-3xl font-bold text-slate-900">{page}</h2>
          </div>
          <div className="flex items-center gap-3">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search..."
              className="border rounded-xl px-4 py-3 w-full sm:w-52 bg-white"
            />
            <div className="bg-blue-100 text-blue-700 rounded-full w-11 h-11 flex items-center justify-center font-bold">
              {profile.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {page === "Dashboard" && (
          <div className="space-y-7">
            <div className="bg-gradient-to-r from-blue-700 to-indigo-600 text-white rounded-2xl p-7">
              <p className="text-blue-100 mb-2">Welcome back, {profile}!</p>
              <h3 className="text-3xl font-bold">Manage your work smarter.</h3>
              <p className="mt-3 text-blue-100">All your projects, tasks and team in one place.</p>
              <button onClick={() => setPage("Projects")} className="mt-5 bg-white text-blue-700 px-5 py-3 rounded-xl font-semibold">
                Explore Projects →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                ["Total Projects", projects.length, "📁"],
                ["Total Tasks", tasks.length, "✓"],
                ["Completed Tasks", completedTasks, "🎯"],
                ["Team Members", members.length, "👥"]
              ].map(([label, value, icon]) => (
                <div className={card} key={String(label)}>
                  <div className="flex justify-between">
                    <p className="text-slate-500">{label}</p>
                    <span className="text-2xl">{icon}</span>
                  </div>
                  <p className="text-3xl font-bold mt-4">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <section className={card}>
                <div className="flex justify-between items-center mb-5">
                  <h3 className="font-bold text-lg">Recent Projects</h3>
                  <button onClick={() => setPage("Projects")} className="text-blue-600 text-sm">View all</button>
                </div>
                {projects.slice(0, 4).map(p => (
                  <div key={p.id} className="border-b last:border-0 py-3 flex justify-between gap-3">
                    <div>
                      <p className="font-semibold">{p.name}</p>
                      <p className="text-sm text-slate-500">{p.description}</p>
                    </div>
                    <span className="text-xs bg-blue-50 text-blue-700 rounded-full px-3 py-1 h-fit">{p.status}</span>
                  </div>
                ))}
                {projects.length === 0 && <p className="text-slate-500">No projects yet.</p>}
              </section>

              <section className={card}>
                <div className="flex justify-between items-center mb-5">
                  <h3 className="font-bold text-lg">Task Progress</h3>
                  <button onClick={() => setPage("Tasks")} className="text-blue-600 text-sm">View tasks</button>
                </div>
                <p className="text-4xl font-bold">{tasks.length ? Math.round(completedTasks / tasks.length * 100) : 0}%</p>
                <div className="w-full bg-slate-100 rounded-full h-3 mt-4">
                  <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${tasks.length ? completedTasks / tasks.length * 100 : 0}%` }} />
                </div>
                <p className="text-sm text-slate-500 mt-3">{completedTasks} of {tasks.length} tasks completed</p>
              </section>
            </div>
          </div>
        )}

        {page === "Projects" && (
          <div className="space-y-6">
            <section className={card}>
              <h3 className="font-bold text-lg mb-4">+ Create New Project</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input className={field} placeholder="Project name" value={projectName} onChange={e => setProjectName(e.target.value)} />
                <input className={field} placeholder="Project description" value={projectDescription} onChange={e => setProjectDescription(e.target.value)} />
              </div>
              <button onClick={addProject} className={`${primary} mt-4`}>Add Project</button>
            </section>

            <section className={card}>
              <h3 className="font-bold text-lg mb-4">All Projects ({filteredProjects.length})</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredProjects.map(p => (
                  <div key={p.id} className="border rounded-xl p-5">
                    <div className="flex justify-between gap-2">
                      <h4 className="font-bold text-lg">{p.name}</h4>
                      <span className="text-xs text-blue-700 bg-blue-50 rounded-full px-3 py-1 h-fit">{p.status}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-2">{p.description || "No description"}</p>
                    <div className="flex gap-2 mt-5">
                      <button onClick={() => editProject(p)} className={secondary}>Edit</button>
                      <button onClick={() => setProjects(projects.filter(x => x.id !== p.id))} className="text-red-600 bg-red-50 px-4 py-2 rounded-xl">Delete</button>
                      <select value={p.status} onChange={e => setProjects(projects.map(x => x.id === p.id ? {...x, status: e.target.value} : x))} className="border rounded-xl px-2 text-sm min-w-0">
                        <option>Planning</option>
                        <option>In Progress</option>
                        <option>Completed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
              {filteredProjects.length === 0 && <p className="text-slate-500">No projects found.</p>}
            </section>
          </div>
        )}

        {page === "Tasks" && (
          <div className="space-y-6">
            <section className={card}>
              <h3 className="font-bold text-lg mb-4">+ Create New Task</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input className={field} placeholder="Task name" value={taskName} onChange={e => setTaskName(e.target.value)} />
                <select className={field} value={taskProject} onChange={e => setTaskProject(e.target.value)}>
                  <option value="">Select project</option>
                  {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
                </select>
                <select className={field} value={taskPriority} onChange={e => setTaskPriority(e.target.value)}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </div>
              <button onClick={addTask} className={`${primary} mt-4`}>Add Task</button>
            </section>

            <section className={card}>
              <h3 className="font-bold text-lg mb-4">All Tasks ({filteredTasks.length})</h3>
              <div className="space-y-3">
                {filteredTasks.map(t => (
                  <div key={t.id} className="border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-3 flex-1 min-w-0">
                      <input type="checkbox" checked={t.done} onChange={e => setTasks(tasks.map(x => x.id === t.id ? {...x, done: e.target.checked} : x))} className="w-5 h-5" />
                      <span className={t.done ? "line-through text-slate-400" : "font-medium"}>{t.title}
                        <span className="block text-xs text-slate-500 mt-1">{t.project}</span>
                      </span>
                    </label>
                    <span className={`text-xs px-3 py-1 rounded-full ${t.priority === "High" ? "bg-red-100 text-red-700" : t.priority === "Medium" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>{t.priority}</span>
                    <button onClick={() => setTasks(tasks.filter(x => x.id !== t.id))} className="text-red-600 text-sm">Delete</button>
                  </div>
                ))}
              </div>
              {filteredTasks.length === 0 && <p className="text-slate-500">No tasks found.</p>}
            </section>
          </div>
        )}

        {page === "Team Members" && (
          <div className="space-y-6">
            <section className={card}>
              <h3 className="font-bold text-lg mb-4">+ Add Team Member</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input className={field} placeholder="Full name" value={memberName} onChange={e => setMemberName(e.target.value)} />
                <input className={field} type="email" placeholder="Email address" value={memberEmail} onChange={e => setMemberEmail(e.target.value)} />
                <select className={field} value={memberRole} onChange={e => setMemberRole(e.target.value)}>
                  <option>Developer</option>
                  <option>Administrator</option>
                  <option>Manager</option>
                  <option>Designer</option>
                </select>
              </div>
              <button onClick={addMember} className={`${primary} mt-4`}>Add Member</button>
            </section>

            <section className={card}>
              <h3 className="font-bold text-lg mb-4">Team Members ({filteredMembers.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredMembers.map(m => (
                  <div key={m.id} className="border rounded-xl p-5">
                    <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xl font-bold">{m.name.charAt(0).toUpperCase()}</div>
                    <h4 className="font-bold mt-3">{m.name}</h4>
                    <p className="text-sm text-slate-500 break-all">{m.email}</p>
                    <p className="text-sm text-blue-700 mt-2">{m.role}</p>
                    <button onClick={() => setMembers(members.filter(x => x.id !== m.id))} className="text-red-600 text-sm mt-4">Remove Member</button>
                  </div>
                ))}
              </div>
              {filteredMembers.length === 0 && <p className="text-slate-500">No members found.</p>}
            </section>
          </div>
        )}

        {page === "Settings" && (
          <div className="max-w-3xl space-y-5">
            <section className={card}>
              <h3 className="font-bold text-xl mb-5">Profile Settings</h3>
              <label className="block text-sm font-medium mb-2">Your Name</label>
              <input className={field} value={profile} onChange={e => setProfile(e.target.value)} />
              <p className="text-xs text-slate-500 mt-2">This name appears in your dashboard greeting.</p>
            </section>

            <section className={card}>
              <h3 className="font-bold text-xl mb-5">Workspace Settings</h3>
              <label className="block text-sm font-medium mb-2">Workspace Name</label>
              <input className={field} value={workspace} onChange={e => setWorkspace(e.target.value)} />
            </section>

            <section className={card}>
              <h3 className="font-bold text-xl mb-5">Notifications</h3>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">Enable Notifications</p>
                  <p className="text-sm text-slate-500">Notification preference for this browser</p>
                </div>
                <input type="checkbox" checked={notifications} onChange={e => setNotifications(e.target.checked)} className="w-6 h-6" />
              </div>
            </section>

            <section className={card}>
              <h3 className="font-bold text-xl mb-3">Data Management</h3>
              <p className="text-sm text-slate-500 mb-4">Download a backup of your workspace data.</p>
              <button onClick={exportData} className={primary}>Download Data Backup</button>
              <p className="text-xs text-slate-500 mt-4">Your changes are automatically saved in this browser.</p>
            </section>
          </div>
        )}

        <footer className="text-center text-xs text-slate-400 mt-12 pb-5">
          WorkSphere • Workspace Management Platform
        </footer>
      </main>
    </div>
  );
}