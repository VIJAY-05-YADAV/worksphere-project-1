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

const starterProjects: Project[] = [
  { id: 1, name: "Website Development", description: "Company website redesign", status: "In Progress" },
  { id: 2, name: "Mobile App Design", description: "Mobile application experience", status: "Planning" },
  { id: 3, name: "Marketing Campaign", description: "Brand growth and promotion", status: "Completed" }
];

const starterTasks: Task[] = [
  { id: 1, title: "Complete project setup", project: "Website Development", priority: "High", done: false },
  { id: 2, title: "Design dashboard screens", project: "Mobile App Design", priority: "Medium", done: false },
  { id: 3, title: "Review marketing strategy", project: "Marketing Campaign", priority: "Low", done: true },
  { id: 4, title: "Prepare weekly progress report", project: "Website Development", priority: "High", done: false }
];

const starterMembers: Member[] = [
  { id: 1, name: "Admin", email: "admin@worksphere.com", role: "Administrator" },
  { id: 2, name: "Project Manager", email: "manager@worksphere.com", role: "Manager" },
  { id: 3, name: "Developer", email: "developer@worksphere.com", role: "Developer" }
];

const navigation = [
  { name: "Overview", icon: "▦" },
  { name: "Projects", icon: "◫" },
  { name: "Tasks", icon: "✓" },
  { name: "Team", icon: "♧" },
  { name: "Settings", icon: "⚙" }
];

export default function Home() {
  const [page, setPage] = useState("Overview");
  const [projects, setProjects] = useState(starterProjects);
  const [tasks, setTasks] = useState(starterTasks);
  const [members, setMembers] = useState(starterMembers);
  const [workspace, setWorkspace] = useState("WorkSphere Workspace");
  const [profile, setProfile] = useState("Admin");
  const [search, setSearch] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [taskName, setTaskName] = useState("");
  const [taskProject, setTaskProject] = useState("Website Development");
  const [taskPriority, setTaskPriority] = useState("Medium");
  const [memberName, setMemberName] = useState("");
  const [memberEmail, setMemberEmail] = useState("");
  const [memberRole, setMemberRole] = useState("Developer");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("worksphere-data");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data.projects)) setProjects(data.projects);
        if (Array.isArray(data.tasks)) setTasks(data.tasks);
        if (Array.isArray(data.members)) setMembers(data.members);
        if (data.workspace) setWorkspace(data.workspace);
        if (data.profile) setProfile(data.profile);
      }
    } catch {
      console.warn("Saved workspace data could not be loaded.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("worksphere-data", JSON.stringify({
        projects, tasks, members, workspace, profile
      }));
    }
  }, [loaded, projects, tasks, members, workspace, profile]);

  const completed = tasks.filter(t => t.done).length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
  const activeProjects = projects.filter(p => p.status !== "Completed").length;
  const pendingTasks = tasks.filter(t => !t.done).length;

  const filteredTasks = useMemo(
    () => tasks.filter(t =>
      (t.title + " " + t.project).toLowerCase().includes(search.toLowerCase())
    ), [tasks, search]
  );

  const filteredProjects = useMemo(
    () => projects.filter(p =>
      (p.name + " " + p.description).toLowerCase().includes(search.toLowerCase())
    ), [projects, search]
  );

  function addProject() {
    if (!projectName.trim()) return;
    setProjects(old => [...old, {
      id: Date.now(),
      name: projectName.trim(),
      description: projectDescription.trim() || "New workspace project",
      status: "Planning"
    }]);
    setProjectName("");
    setProjectDescription("");
  }

  function addTask() {
    if (!taskName.trim()) return;
    setTasks(old => [...old, {
      id: Date.now(),
      title: taskName.trim(),
      project: taskProject || "General",
      priority: taskPriority,
      done: false
    }]);
    setTaskName("");
  }

  function addMember() {
    if (!memberName.trim() || !memberEmail.trim()) return;
    setMembers(old => [...old, {
      id: Date.now(),
      name: memberName.trim(),
      email: memberEmail.trim(),
      role: memberRole
    }]);
    setMemberName("");
    setMemberEmail("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-symbol">W</div>
          <div><strong>WorkSphere</strong><small>WORKSPACE PLATFORM</small></div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-switch">
          <span className="workspace-icon">W</span>
          <span>{workspace}</span>
          <span className="switch-arrow">⌄</span>
        </div>

        <div className="nav-label">MENU</div>
        <nav className="sidebar-nav">
          {navigation.map(item => (
            <button key={item.name}
              className={page === item.name ? "nav-item active" : "nav-item"}
              onClick={() => { setPage(item.name); setSearch(""); }}>
              <span className="nav-icon">{item.icon}</span>
              {item.name}
              {item.name === "Tasks" && <span className="nav-count">{pendingTasks}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <strong>Make work flow.</strong>
            <p>Keep your projects and team moving forward.</p>
          </div>
          <div className="profile-card">
            <div className="avatar">A</div>
            <div className="profile-info"><strong>{profile}</strong><small>Workspace Admin</small></div>
            <span>•••</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
          <div className="top-actions">
            <div className="search-box">
              <span>⌕</span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search anything..." />
              <kbd>⌘ K</kbd>
            </div>
            <button className="icon-button" title="Notifications">♧</button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        <div className="content">
          {page === "Overview" && <>
            <section className="welcome-row">
              <div>
                <div className="eyebrow">YOUR WORKSPACE AT A GLANCE</div>
                <h1>Good to see you, {profile} <span>✦</span></h1>
                <p className="subtitle">Here&apos;s what&apos;s happening across your workspace today.</p>
              </div>
              <button className="primary-button" onClick={() => setPage("Projects")}>＋ New project</button>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-top"><span>Total projects</span><span className="stat-icon purple">◫</span></div>
                <div className="stat-number">{projects.length}</div>
                <div className="stat-foot"><span className="positive">↗ {activeProjects} active</span><span>Across workspace</span></div>
              </div>
              <div className="stat-card">
                <div className="stat-top"><span>Tasks completed</span><span className="stat-icon green">✓</span></div>
                <div className="stat-number">{completed}<small> / {tasks.length}</small></div>
                <div className="stat-foot"><span className="positive">{progress}% complete</span><span>Overall progress</span></div>
              </div>
              <div className="stat-card">
                <div className="stat-top"><span>Pending tasks</span><span className="stat-icon orange">◷</span></div>
                <div className="stat-number">{pendingTasks}</div>
                <div className="stat-foot"><span className="warning-text">Needs attention</span><span>Open tasks</span></div>
              </div>
              <div className="stat-card">
                <div className="stat-top"><span>Team members</span><span className="stat-icon blue">♧</span></div>
                <div className="stat-number">{members.length}</div>
                <div className="stat-foot"><span className="positive">Team workspace</span><span>People</span></div>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="panel projects-panel">
                <div className="panel-heading">
                  <div><h2>Projects overview</h2><p>Track your team&apos;s active work</p></div>
                  <button className="text-button" onClick={() => setPage("Projects")}>View all ↗</button>
                </div>
                {projects.slice(0, 4).map((p, i) => {
                  const projectTasks = tasks.filter(t => t.project === p.name);
                  const done = projectTasks.filter(t => t.done).length;
                  const percent = projectTasks.length ? Math.round(done / projectTasks.length * 100) : (p.status === "Completed" ? 100 : 0);
                  return <div className="project-row" key={p.id}>
                    <div className={"project-mark mark-" + (i % 4)}>{p.name.charAt(0).toUpperCase()}</div>
                    <div className="project-detail">
                      <div className="project-title-row"><strong>{p.name}</strong><span className={"status " + p.status.toLowerCase().replace(" ", "-")}>{p.status}</span></div>
                      <p>{p.description}</p>
                      <div className="progress-track"><div className="progress-fill" style={{width: percent + "%"}} /></div>
                      <small>{percent}% completed · {projectTasks.length} tasks</small>
                    </div>
                  </div>;
                })}
                {projects.length === 0 && <div className="empty-state">No projects yet. Create your first project.</div>}
              </div>

              <div className="panel tasks-panel">
                <div className="panel-heading">
                  <div><h2>My tasks</h2><p>Your latest assignments</p></div>
                  <button className="text-button" onClick={() => setPage("Tasks")}>View all ↗</button>
                </div>
                {tasks.slice(0, 5).map(t => <div className="task-row" key={t.id}>
                  <button className={t.done ? "task-check checked" : "task-check"}
                    onClick={() => setTasks(old => old.map(x => x.id === t.id ? {...x, done: !x.done} : x))}>
                    {t.done ? "✓" : ""}
                  </button>
                  <div className="task-detail"><strong className={t.done ? "task-done" : ""}>{t.title}</strong><small>{t.project}</small></div>
                  <span className={"priority " + t.priority.toLowerCase()}>{t.priority}</span>
                </div>)}
                {tasks.length === 0 && <div className="empty-state">No tasks yet.</div>}
              </div>
            </section>

            <section className="panel quick-panel">
              <div><h2>Workspace progress</h2><p>Keep your team focused and moving forward.</p></div>
              <div className="big-progress"><div className="big-progress-fill" style={{width: progress + "%"}} /></div>
              <strong>{progress}%</strong>
              <button className="secondary-button" onClick={() => setPage("Tasks")}>Manage tasks</button>
            </section>
          </>}

          {page === "Projects" && <section className="page-section">
            <div className="page-heading"><div><div className="eyebrow">WORK MANAGEMENT</div><h1>Projects</h1><p className="subtitle">Organize and track all your work in one place.</p></div></div>
            <div className="panel form-panel">
              <h2>Create a project</h2>
              <div className="form-grid">
                <input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Project name" />
                <input value={projectDescription} onChange={e => setProjectDescription(e.target.value)} placeholder="Short description" />
                <button className="primary-button" onClick={addProject}>＋ Add project</button>
              </div>
            </div>
            <div className="project-cards">
              {filteredProjects.map((p, i) => <div className="panel project-card" key={p.id}>
                <div className={"project-mark mark-" + (i % 4)}>{p.name.charAt(0)}</div>
                <span className={"status " + p.status.toLowerCase().replace(" ", "-")}>{p.status}</span>
                <h2>{p.name}</h2><p>{p.description}</p>
                <div className="card-footer"><span>{tasks.filter(t => t.project === p.name).length} tasks</span><button className="delete-button" onClick={() => setProjects(old => old.filter(x => x.id !== p.id))}>Delete</button></div>
              </div>)}
            </div>
          </section>}

          {page === "Tasks" && <section className="page-section">
            <div className="eyebrow">WORK MANAGEMENT</div><h1>Tasks</h1><p className="subtitle">Plan, prioritize and complete your work.</p>
            <div className="panel form-panel"><h2>Create a task</h2>
              <div className="form-grid">
                <input value={taskName} onChange={e => setTaskName(e.target.value)} placeholder="What needs to be done?" />
                <select value={taskProject} onChange={e => setTaskProject(e.target.value)}><option value="">General</option>{projects.map(p => <option key={p.id}>{p.name}</option>)}</select>
                <select value={taskPriority} onChange={e => setTaskPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select>
                <button className="primary-button" onClick={addTask}>＋ Add task</button>
              </div>
            </div>
            <div className="panel table-panel">
              <div className="panel-heading"><div><h2>All tasks</h2><p>{filteredTasks.length} tasks in your workspace</p></div></div>
              {filteredTasks.map(t => <div className="task-row task-row-large" key={t.id}>
                <button className={t.done ? "task-check checked" : "task-check"} onClick={() => setTasks(old => old.map(x => x.id === t.id ? {...x, done: !x.done} : x))}>{t.done ? "✓" : ""}</button>
                <div className="task-detail"><strong className={t.done ? "task-done" : ""}>{t.title}</strong><small>{t.project}</small></div>
                <span className={"priority " + t.priority.toLowerCase()}>{t.priority}</span>
                <button className="delete-button" onClick={() => setTasks(old => old.filter(x => x.id !== t.id))}>Delete</button>
              </div>)}
            </div>
          </section>}

          {page === "Team" && <section className="page-section">
            <div className="eyebrow">PEOPLE & COLLABORATION</div><h1>Team members</h1><p className="subtitle">Manage the people in your workspace.</p>
            <div className="panel form-panel"><h2>Invite a team member</h2>
              <div className="form-grid">
                <input value={memberName} onChange={e => setMemberName(e.target.value)} placeholder="Full name" />
                <input value={memberEmail} onChange={e => setMemberEmail(e.target.value)} placeholder="Email address" />
                <select value={memberRole} onChange={e => setMemberRole(e.target.value)}><option>Developer</option><option>Manager</option><option>Designer</option><option>Administrator</option></select>
                <button className="primary-button" onClick={addMember}>＋ Add member</button>
              </div>
            </div>
            <div className="project-cards">
              {members.map(m => <div className="panel member-card" key={m.id}>
                <div className="member-avatar">{m.name.charAt(0).toUpperCase()}</div>
                <h2>{m.name}</h2><p>{m.email}</p><span className="status planning">{m.role}</span>
                <button className="delete-button" onClick={() => setMembers(old => old.filter(x => x.id !== m.id))}>Remove member</button>
              </div>)}
            </div>
          </section>}

          {page === "Settings" && <section className="page-section">
            <div className="eyebrow">PREFERENCES</div><h1>Settings</h1><p className="subtitle">Customize your workspace.</p>
            <div className="panel settings-panel">
              <h2>Workspace settings</h2><label>Workspace name</label>
              <input value={workspace} onChange={e => setWorkspace(e.target.value)} />
              <label>Your display name</label><input value={profile} onChange={e => setProfile(e.target.value)} />
              <p className="settings-note">Changes are saved automatically in this browser.</p>
            </div>
          </section>}
          <footer className="footer">© 2026 WorkSphere <span>Built for better teamwork.</span></footer>
        </div>
      </main>
    </div>
  );
}
