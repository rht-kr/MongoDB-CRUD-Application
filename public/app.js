(() => {
  const STORAGE_KEY = "mongodb_crud_studio_docs_v1";

  const SEED_DOCS = [
    { _id: "67a1f0b2c9d4e5001122a001", name: "Tony Stark", email: "tony@stark.dev", age: 38, role: "Backend", city: "Mumbai", status: "Active", createdAt: "2026-12-20T09:15:00.000Z" },
    { _id: "67a1f0b2c9d4e5001122a002", name: "Bruce Banner", email: "bruce@gamma.io", age: 35, role: "Full Stack", city: "Bangalore", status: "Active", createdAt: "2026-12-21T11:30:00.000Z" },
    { _id: "67a1f0b2c9d4e5001122a003", name: "Peter Parker", email: "peter@daily.dev", age: 23, role: "Frontend", city: "Pune", status: "Active", createdAt: "2026-12-22T14:20:00.000Z" },
    { _id: "67a1f0b2c9d4e5001122a004", name: "Aarav Sharma", email: "aarav@cloudlab.in", age: 27, role: "DevOps", city: "Hyderabad", status: "Active", createdAt: "2026-12-24T08:45:00.000Z" },
    { _id: "67a1f0b2c9d4e5001122a005", name: "Priya Nair", email: "priya@studio.in", age: 26, role: "Designer", city: "Kochi", status: "Active", createdAt: "2026-12-25T16:10:00.000Z" },
    { _id: "67a1f0b2c9d4e5001122a006", name: "Kabir Verma", email: "kabir@quality.dev", age: 29, role: "QA", city: "Delhi", status: "Inactive", createdAt: "2026-12-26T10:05:00.000Z" },
  ];

  const modeBadge = document.getElementById("mode-badge");
  const statTotal = document.getElementById("stat-total");
  const statActive = document.getElementById("stat-active");
  const statAge = document.getElementById("stat-age");
  const lastQueryEl = document.getElementById("last-query");
  const searchInput = document.getElementById("search-input");
  const roleFilter = document.getElementById("role-filter");
  const statusFilter = document.getElementById("status-filter");
  const sortSelect = document.getElementById("sort-select");
  const viewTableBtn = document.getElementById("view-table-btn");
  const viewJsonBtn = document.getElementById("view-json-btn");
  const tableView = document.getElementById("table-view");
  const jsonView = document.getElementById("json-view");
  const jsonCode = document.getElementById("json-code");
  const tbody = document.getElementById("users-tbody");
  const emptyState = document.getElementById("empty-state");
  const exportBtn = document.getElementById("export-btn");
  const resetBtn = document.getElementById("reset-btn");
  const newUserBtn = document.getElementById("new-user-btn");
  const modal = document.getElementById("user-modal");
  const modalKicker = document.getElementById("modal-kicker");
  const modalTitle = document.getElementById("modal-title");
  const modalClose = document.getElementById("modal-close");
  const modalCancel = document.getElementById("modal-cancel");
  const form = document.getElementById("user-form");
  const formError = document.getElementById("form-error");
  const fieldId = document.getElementById("field-id");
  const fieldName = document.getElementById("field-name");
  const fieldEmail = document.getElementById("field-email");
  const fieldAge = document.getElementById("field-age");
  const fieldRole = document.getElementById("field-role");
  const fieldCity = document.getElementById("field-city");
  const fieldStatus = document.getElementById("field-status");
  const toastEl = document.getElementById("toast");

  let useLiveApi = false;
  let allDocs = [];
  let toastTimer = null;

  function makeObjectId() {
    const hex = "0123456789abcdef";
    let id = Math.floor(Date.now() / 1000).toString(16);
    while (id.length < 24) id += hex[Math.floor(Math.random() * 16)];
    return id;
  }

  function showToast(msg) {
    window.clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.hidden = false;
    toastTimer = window.setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  function loadLocalDocs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Fallback to seed docs
    }
    saveLocalDocs(SEED_DOCS);
    return [...SEED_DOCS];
  }

  function saveLocalDocs(docs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(docs));
    } catch {
      // Ignore storage errors
    }
  }

  function setQueryText(query) {
    lastQueryEl.textContent = query;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function detectApi() {
    try {
      const res = await fetch("/api/health");
      if (!res.ok) return false;
      const data = await res.json();
      return data.status === "ok" && data.database === "connected";
    } catch {
      return false;
    }
  }

  function buildFilterParams() {
    return {
      search: searchInput.value.trim(),
      role: roleFilter.value,
      status: statusFilter.value,
      sort: sortSelect.value,
    };
  }

  function applyLocalFilters(docs, params) {
    const q = params.search.toLowerCase();
    const list = docs.filter((doc) => {
      if (params.role !== "All" && doc.role !== params.role) return false;
      if (params.status !== "All" && doc.status !== params.status) return false;
      if (!q) return true;
      return `${doc.name} ${doc.email} ${doc.city}`.toLowerCase().includes(q);
    });

    const sorted = [...list];
    if (params.sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (params.sort === "age-asc") sorted.sort((a, b) => a.age - b.age);
    else if (params.sort === "age-desc") sorted.sort((a, b) => b.age - a.age);
    else sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sorted;
  }

  function updateQueryPreview(params) {
    const filter = {};
    if (params.search) filter.$text = params.search;
    if (params.role !== "All") filter.role = params.role;
    if (params.status !== "All") filter.status = params.status;
    const sortMap = {
      newest: "{ createdAt: -1 }",
      name: "{ name: 1 }",
      "age-asc": "{ age: 1 }",
      "age-desc": "{ age: -1 }",
    };
    setQueryText(`await User.find(${JSON.stringify(filter)}).sort(${sortMap[params.sort]});`);
  }

  function render(docs) {
    allDocs = docs;
    statTotal.textContent = String(docs.length);
    statActive.textContent = String(docs.filter((d) => d.status === "Active").length);
    const avg = docs.length
      ? Math.round(docs.reduce((sum, d) => sum + Number(d.age || 0), 0) / docs.length)
      : 0;
    statAge.textContent = String(avg);

    jsonCode.textContent = JSON.stringify(docs, null, 2);

    if (docs.length === 0) {
      tbody.innerHTML = "";
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    tbody.innerHTML = docs
      .map(
        (doc) => `
      <tr>
        <td class="id-cell" title="${escapeHtml(doc._id)}">${escapeHtml(doc._id.slice(0, 10))}…</td>
        <td>
          <div class="user-cell">
            <strong>${escapeHtml(doc.name)}</strong>
            <span>${escapeHtml(doc.email)}</span>
          </div>
        </td>
        <td>${escapeHtml(doc.age)}</td>
        <td>${escapeHtml(doc.role)}</td>
        <td>${escapeHtml(doc.city || "—")}</td>
        <td>
          <span class="status-pill${doc.status === "Inactive" ? " is-inactive" : ""}">
            ${escapeHtml(doc.status)}
          </span>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="act-btn" data-edit="${escapeHtml(doc._id)}">Edit</button>
            <button type="button" class="act-btn act-btn--delete" data-delete="${escapeHtml(doc._id)}">Delete</button>
          </div>
        </td>
      </tr>`
      )
      .join("");
  }

  async function refreshUsers(updatePreview = true) {
    const params = buildFilterParams();
    if (updatePreview) updateQueryPreview(params);

    if (useLiveApi) {
      const qs = new URLSearchParams(params).toString();
      const res = await fetch(`/api/users?${qs}`);
      const body = await res.json();
      render(body.data || []);
    } else {
      render(applyLocalFilters(loadLocalDocs(), params));
    }
  }

  function openModal(doc = null) {
    formError.hidden = true;
    formError.textContent = "";
    if (doc) {
      modalKicker.textContent = "UPDATE DOCUMENT";
      modalTitle.textContent = `Edit ${doc.name}`;
      fieldId.value = doc._id;
      fieldName.value = doc.name;
      fieldEmail.value = doc.email;
      fieldAge.value = doc.age;
      fieldRole.value = doc.role;
      fieldCity.value = doc.city || "";
      fieldStatus.value = doc.status || "Active";
    } else {
      modalKicker.textContent = "INSERT DOCUMENT";
      modalTitle.textContent = "Add New User";
      form.reset();
      fieldId.value = "";
      fieldRole.value = "Full Stack";
      fieldStatus.value = "Active";
    }
    modal.hidden = false;
    fieldName.focus();
  }

  function closeModal() {
    modal.hidden = true;
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    formError.hidden = true;

    const payload = {
      name: fieldName.value.trim(),
      email: fieldEmail.value.trim().toLowerCase(),
      age: Number(fieldAge.value),
      role: fieldRole.value,
      city: fieldCity.value.trim() || "Bangalore",
      status: fieldStatus.value,
    };

    const id = fieldId.value;

    if (useLiveApi) {
      const url = id ? `/api/users/${id}` : "/api/users";
      const method = id ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) {
        formError.textContent = body.message || "Operation failed.";
        formError.hidden = false;
        return;
      }
      setQueryText(
        id
          ? `await User.findByIdAndUpdate("${id}", ${JSON.stringify(payload)}, { new: true });`
          : `await User.create(${JSON.stringify(payload)});`
      );
    } else {
      const docs = loadLocalDocs();
      const duplicate = docs.find((d) => d.email === payload.email && d._id !== id);
      if (duplicate) {
        formError.textContent = "A user with this email already exists.";
        formError.hidden = false;
        return;
      }
      if (id) {
        const idx = docs.findIndex((d) => d._id === id);
        if (idx >= 0) docs[idx] = { ...docs[idx], ...payload };
        setQueryText(`await User.findByIdAndUpdate("${id}", ${JSON.stringify(payload)}, { new: true });`);
      } else {
        docs.unshift({ _id: makeObjectId(), ...payload, createdAt: new Date().toISOString() });
        setQueryText(`await User.create(${JSON.stringify(payload)});`);
      }
      saveLocalDocs(docs);
    }

    closeModal();
    await refreshUsers(false);
    showToast(id ? "Document updated!" : "Document inserted!");
  }

  async function handleDelete(id) {
    if (useLiveApi) {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (!res.ok) {
        showToast("Delete failed");
        return;
      }
    } else {
      const next = loadLocalDocs().filter((d) => d._id !== id);
      saveLocalDocs(next);
    }
    setQueryText(`await User.findByIdAndDelete("${id}");`);
    await refreshUsers(false);
    showToast("Document deleted");
  }

  async function handleReset() {
    if (useLiveApi) {
      showToast("Run `npm run seed` locally to re-seed MongoDB");
      return;
    }
    saveLocalDocs(SEED_DOCS);
    setQueryText(`await User.deleteMany({}); await User.insertMany(SEED_DOCS);`);
    await refreshUsers(false);
    showToast("Sample collection restored");
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(allDocs, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mongodb-users.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported mongodb-users.json");
  }

  // Events
  newUserBtn.addEventListener("click", () => openModal());
  modalClose.addEventListener("click", closeModal);
  modalCancel.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  form.addEventListener("submit", handleFormSubmit);
  exportBtn.addEventListener("click", handleExport);
  resetBtn.addEventListener("click", handleReset);

  [searchInput, roleFilter, statusFilter, sortSelect].forEach((el) => {
    el.addEventListener("input", () => refreshUsers(true));
    el.addEventListener("change", () => refreshUsers(true));
  });

  viewTableBtn.addEventListener("click", () => {
    viewTableBtn.classList.add("is-active");
    viewJsonBtn.classList.remove("is-active");
    tableView.hidden = false;
    jsonView.hidden = true;
  });

  viewJsonBtn.addEventListener("click", () => {
    viewJsonBtn.classList.add("is-active");
    viewTableBtn.classList.remove("is-active");
    jsonView.hidden = false;
    tableView.hidden = true;
  });

  tbody.addEventListener("click", (event) => {
    const editBtn = event.target.closest("[data-edit]");
    if (editBtn) {
      const doc = allDocs.find((d) => d._id === editBtn.dataset.edit);
      if (doc) openModal(doc);
      return;
    }
    const delBtn = event.target.closest("[data-delete]");
    if (delBtn) handleDelete(delBtn.dataset.delete);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });

  (async function init() {
    useLiveApi = await detectApi();
    if (useLiveApi) {
      modeBadge.textContent = "Live MongoDB API";
      modeBadge.classList.add("is-live");
    } else {
      modeBadge.textContent = "Browser Sandbox Demo";
    }
    await refreshUsers(true);
  })();
})();
