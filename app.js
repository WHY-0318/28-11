/**
 * Portfolio & GitHub Repository Connector Configuration.
 * Edit SITE_CONFIG to customize your bio, featured repository, or social handle.
 */
const SITE_CONFIG = {
  username: "WHY-0318",
  featuredRepo: "28-11",
  displayName: "Haoyi",
  tagline:
    "Welcome to Haoyi's developer space—connected directly to WHY-0318/28-11 and live-synced with public GitHub repositories, languages, and recent activity.",
  fallbackProfile: {
    login: "WHY-0318",
    name: "Haoyi",
    bio: null,
    html_url: "https://github.com/WHY-0318",
    avatar_url: "https://avatars.githubusercontent.com/u/276535852?v=4",
    public_repos: 1,
    followers: 0,
    following: 0,
    created_at: "2026-04-16T08:11:26Z",
  },
  fallbackRepos: [
    {
      name: "28-11",
      description:
        "Personal portfolio and live GitHub repository showcase built with zero-dependency HTML, CSS, and JavaScript.",
      html_url: "https://github.com/WHY-0318/28-11",
      homepage: "",
      language: "HTML",
      stargazers_count: 0,
      forks_count: 0,
      default_branch: "main",
      updated_at: "2026-11-28T03:40:00Z",
      fork: false,
      topics: ["portfolio", "github-pages", "static-site"],
    },
  ],
};

const LANGUAGE_COLORS = {
  HTML: "#e34c26",
  CSS: "#563d7c",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  Go: "#00ADD8",
  Rust: "#dea584",
  Java: "#b07219",
  Shell: "#89e051",
  Other: "#8b949e",
};

const state = {
  profile: SITE_CONFIG.fallbackProfile,
  repos: [...SITE_CONFIG.fallbackRepos],
  events: [],
  activeLanguage: "All",
  search: "",
  sort: "updated",
  includeForks: true,
  isLive: false,
};

const el = (id) => document.getElementById(id);

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatRelative(iso) {
  if (!iso) return "recently";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}

function getLangColor(lang) {
  return LANGUAGE_COLORS[lang] || LANGUAGE_COLORS.Other;
}

function getRepoLanguage(repo) {
  return repo.language || (repo.name === SITE_CONFIG.featuredRepo ? "HTML" : "Other");
}

function initTheme() {
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  applyTheme(theme);

  el("themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  el("themeIconSun").classList.toggle("hidden", theme !== "dark");
  el("themeIconMoon").classList.toggle("hidden", theme === "dark");
}

function renderProfile() {
  const p = state.profile;
  const totalStars = state.repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);

  el("profileName").textContent = p.name || SITE_CONFIG.displayName || p.login;
  el("profileLogin").textContent = `@${p.login}`;
  el("profileAvatar").src = p.avatar_url || SITE_CONFIG.fallbackProfile.avatar_url;
  el("githubProfileLink").href = p.html_url;
  el("profileBio").textContent = p.bio || SITE_CONFIG.tagline;

  const joinedYear = p.created_at ? new Date(p.created_at).getFullYear() : "2026";
  const parts = [`GitHub member since ${joinedYear}`];
  if (p.location) parts.unshift(p.location);
  el("profileMeta").textContent = parts.join(" · ");

  el("statRepos").textContent = String(p.public_repos ?? state.repos.length);
  el("statStars").textContent = String(totalStars);
  el("statFollowers").textContent = String(p.followers ?? 0);
  el("statFollowing").textContent = String(p.following ?? 0);
}

function renderFeatured() {
  const repo =
    state.repos.find((r) => r.name.toLowerCase() === SITE_CONFIG.featuredRepo.toLowerCase()) ||
    state.repos[0] ||
    SITE_CONFIG.fallbackRepos[0];

  el("featuredTitle").textContent = `${SITE_CONFIG.username} / ${repo.name}`;
  el("featuredDesc").textContent =
    repo.description ||
    "Personal portfolio and live GitHub repository showcase built with zero-dependency HTML, CSS, and JavaScript.";
  el("featuredBranch").textContent = repo.default_branch || "main";
  el("featuredLang").textContent = repo.language || "HTML / CSS / JS";
  el("featuredStars").textContent = String(repo.stargazers_count ?? 0);
  el("featuredForks").textContent = String(repo.forks_count ?? 0);
  el("featuredUpdated").textContent = formatRelative(repo.pushed_at || repo.updated_at);
  el("featuredRepoLink").href = repo.html_url;
  el("featuredInspectBtn").onclick = () => openRepoModal(repo);
}

function renderLanguageFilters() {
  const counts = new Map();
  state.repos.forEach((r) => {
    const lang = getRepoLanguage(r);
    counts.set(lang, (counts.get(lang) || 0) + 1);
  });

  const filters = ["All", ...Array.from(counts.keys())];
  const container = el("languageFilters");
  container.innerHTML = filters
    .map((lang) => {
      const count = lang === "All" ? state.repos.length : counts.get(lang);
      const active = state.activeLanguage === lang ? "active" : "";
      return `<button class="filter-pill ${active}" type="button" data-lang="${escapeHtml(lang)}">${escapeHtml(lang)} (${count})</button>`;
    })
    .join("");

  container.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeLanguage = btn.dataset.lang;
      renderLanguageFilters();
      renderRepos();
    });
  });
}

function getFilteredRepos() {
  const q = state.search.trim().toLowerCase();
  return state.repos
    .filter((repo) => {
      if (!state.includeForks && repo.fork) return false;
      const lang = getRepoLanguage(repo);
      if (state.activeLanguage !== "All" && lang !== state.activeLanguage) return false;
      if (!q) return true;
      const hay = [repo.name, repo.description, ...(repo.topics || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => {
      if (state.sort === "stars") return (b.stargazers_count || 0) - (a.stargazers_count || 0);
      if (state.sort === "name") return a.name.localeCompare(b.name);
      return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
    });
}

function renderRepos() {
  const list = getFilteredRepos();
  const grid = el("repoGrid");

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">No repositories match your current filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map((repo) => {
      const lang = getRepoLanguage(repo);
      const desc =
        repo.description ||
        (repo.name === SITE_CONFIG.featuredRepo
          ? SITE_CONFIG.fallbackRepos[0].description
          : "No description provided yet.");
      const topics = (repo.topics || []).slice(0, 4);
      return `
        <article class="repo-card">
          <div>
            <div class="repo-card-top">
              <h3 class="repo-title">
                <a href="${escapeHtml(repo.html_url)}" target="_blank" rel="noreferrer">${escapeHtml(repo.name)}</a>
              </h3>
              ${repo.fork ? '<span class="badge mono">fork</span>' : ""}
            </div>
            <p class="repo-desc">${escapeHtml(desc)}</p>
            ${
              topics.length
                ? `<div class="topic-list">${topics
                    .map((t) => `<span class="topic-tag">${escapeHtml(t)}</span>`)
                    .join("")}</div>`
                : ""
            }
          </div>

          <div class="repo-card-footer">
            <div class="repo-meta-left">
              <span><span class="lang-dot" style="background:${getLangColor(lang)}"></span>${escapeHtml(lang)}</span>
              <span>★ ${repo.stargazers_count ?? 0}</span>
              <span>Updated ${escapeHtml(formatRelative(repo.pushed_at || repo.updated_at))}</span>
            </div>
            <div class="repo-card-actions">
              <button class="link-btn inspect-repo-btn" type="button" data-repo="${escapeHtml(repo.name)}">
                Inspect
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll(".inspect-repo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = state.repos.find((r) => r.name === btn.dataset.repo);
      if (target) openRepoModal(target);
    });
  });
}

function renderLanguages() {
  const counts = new Map();
  state.repos.forEach((r) => {
    const lang = getRepoLanguage(r);
    counts.set(lang, (counts.get(lang) || 0) + 1);
  });

  const total = state.repos.length || 1;
  const entries = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

  el("langBar").innerHTML = entries
    .map(([lang, count]) => {
      const pct = ((count / total) * 100).toFixed(1);
      return `<span class="lang-segment" style="width:${pct}%;background:${getLangColor(lang)}" title="${escapeHtml(lang)}: ${pct}%"></span>`;
    })
    .join("");

  el("langLegend").innerHTML = entries
    .map(([lang, count]) => {
      const pct = Math.round((count / total) * 100);
      return `<li><span class="lang-dot" style="background:${getLangColor(lang)}"></span><span>${escapeHtml(lang)}</span><span class="mono">${pct}%</span></li>`;
    })
    .join("");
}

function describeEvent(ev) {
  const repoName = ev.repo?.name || `${SITE_CONFIG.username}/${SITE_CONFIG.featuredRepo}`;
  switch (ev.type) {
    case "PushEvent":
      return `Pushed commits to ${repoName}`;
    case "CreateEvent":
      return `Created ${ev.payload?.ref_type || "repository"} in ${repoName}`;
    case "WatchEvent":
      return `Starred ${repoName}`;
    case "ForkEvent":
      return `Forked ${repoName}`;
    case "IssuesEvent":
      return `${ev.payload?.action || "Updated"} issue in ${repoName}`;
    case "PullRequestEvent":
      return `${ev.payload?.action || "Updated"} pull request in ${repoName}`;
    default:
      return `${ev.type.replace("Event", "")} on ${repoName}`;
  }
}

function renderActivity() {
  const list = el("activityList");
  if (!state.events.length) {
    list.innerHTML = `
      <li class="activity-item">
        <span>Connected <code>${escapeHtml(SITE_CONFIG.username)}/${escapeHtml(SITE_CONFIG.featuredRepo)}</code> with GitHub Pages workflow.</span>
        <span class="activity-time mono">ready</span>
      </li>
    `;
    return;
  }

  list.innerHTML = state.events
    .slice(0, 6)
    .map(
      (ev) => `
      <li class="activity-item">
        <span>${escapeHtml(describeEvent(ev))}</span>
        <span class="activity-time mono">${escapeHtml(formatRelative(ev.created_at))}</span>
      </li>
    `
    )
    .join("");
}

async function openRepoModal(repo) {
  const modal = el("repoModal");
  el("modalTitle").textContent = `${SITE_CONFIG.username} / ${repo.name}`;
  el("modalSubtitle").textContent = repo.language ? `${repo.language} Repository` : "Repository";
  el("modalGithubLink").href = repo.html_url;

  const homepageBtn = el("modalHomepageLink");
  if (repo.homepage) {
    homepageBtn.href = repo.homepage;
    homepageBtn.classList.remove("hidden");
  } else {
    homepageBtn.classList.add("hidden");
  }

  el("modalMeta").innerHTML = [
    `Branch: ${repo.default_branch || "main"}`,
    `★ ${repo.stargazers_count ?? 0}`,
    `Forks: ${repo.forks_count ?? 0}`,
    `Updated: ${formatDate(repo.updated_at)}`,
  ]
    .map((item) => `<span class="badge mono">${escapeHtml(item)}</span>`)
    .join("");

  const readmeBox = el("modalReadme");
  readmeBox.textContent = "Fetching README.md from GitHub…";
  modal.showModal();

  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(SITE_CONFIG.username)}/${encodeURIComponent(repo.name)}/readme`,
      { headers: { Accept: "application/vnd.github.raw+json" } }
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    readmeBox.textContent = text || "README.md is empty.";
  } catch {
    readmeBox.textContent =
      repo.name === SITE_CONFIG.featuredRepo
        ? "# 28-11\n\nConnected personal portfolio and GitHub showcase."
        : "Unable to load README.md right now (repository may be private or API rate-limited).";
  }
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  return res.json();
}

async function syncGitHub() {
  const refreshBtn = el("refreshBtn");
  const statusPill = el("syncStatus");
  const statusText = el("syncStatusText");

  refreshBtn.classList.add("spinning");
  statusPill.classList.remove("is-fallback");
  statusText.textContent = `Syncing @${SITE_CONFIG.username} from GitHub…`;

  try {
    const [profile, repos, events] = await Promise.all([
      fetchJson(`https://api.github.com/users/${encodeURIComponent(SITE_CONFIG.username)}`),
      fetchJson(
        `https://api.github.com/users/${encodeURIComponent(SITE_CONFIG.username)}/repos?sort=updated&per_page=100`
      ),
      fetchJson(
        `https://api.github.com/users/${encodeURIComponent(SITE_CONFIG.username)}/events/public?per_page=10`
      ).catch(() => []),
    ]);

    state.profile = profile;
    state.repos = Array.isArray(repos) && repos.length ? repos : [...SITE_CONFIG.fallbackRepos];
    state.events = Array.isArray(events) ? events : [];
    state.isLive = true;

    statusText.textContent = `Live synced with GitHub (@${profile.login}) · ${state.repos.length} public repo${state.repos.length === 1 ? "" : "s"}`;
  } catch {
    state.profile = SITE_CONFIG.fallbackProfile;
    state.repos = [...SITE_CONFIG.fallbackRepos];
    state.events = [];
    state.isLive = false;
    statusPill.classList.add("is-fallback");
    statusText.textContent = `Showing cached snapshot for @${SITE_CONFIG.username} (GitHub API unavailable)`;
  } finally {
    refreshBtn.classList.remove("spinning");
    renderAll();
  }
}

function renderAll() {
  renderProfile();
  renderFeatured();
  renderLanguageFilters();
  renderRepos();
  renderLanguages();
  renderActivity();
}

function bindEvents() {
  el("repoSearch").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderRepos();
  });

  el("repoSort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderRepos();
  });

  el("includeForks").addEventListener("change", (e) => {
    state.includeForks = e.target.checked;
    renderRepos();
  });

  el("refreshBtn").addEventListener("click", syncGitHub);

  const modal = el("repoModal");
  el("modalCloseBtn").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  el("footerYear").textContent = String(new Date().getFullYear());
  initTheme();
  bindEvents();
  renderAll();
  syncGitHub();
});
