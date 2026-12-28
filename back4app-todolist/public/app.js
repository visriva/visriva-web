const CONFIG = window.B4A_TODO_CONFIG ?? {};

function $(id) {
  return document.getElementById(id);
}

function show(el) {
  el.hidden = false;
}

function hide(el) {
  el.hidden = true;
}

function setAuthError(msg) {
  const el = $("auth-error");
  if (!msg) {
    hide(el);
    return;
  }
  el.textContent = msg;
  show(el);
}

function parseReady() {
  const { applicationId, javaScriptKey, serverURL } = CONFIG;
  if (!applicationId?.trim() || !javaScriptKey?.trim()) return false;
  Parse.initialize(applicationId.trim(), javaScriptKey.trim());
  Parse.serverURL = serverURL || "https://parseapi.back4app.com/";
  return true;
}

const Todo = Parse.Object.extend("Todo");

async function fetchTodos() {
  const user = Parse.User.current();
  if (!user) return [];
  const q = new Parse.Query(Todo);
  q.equalTo("user", user);
  q.ascending("sortOrder");
  q.limit(200);
  return q.find();
}

function renderTodos(items) {
  const list = $("todo-list");
  list.innerHTML = "";
  const open = items.filter((t) => !t.get("done")).length;
  $("todo-meta").textContent = `${open} open · ${items.length} total`;

  for (const todo of items) {
    const li = document.createElement("li");
    li.className = "todo-item" + (todo.get("done") ? " done" : "");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "todo-check";
    check.checked = !!todo.get("done");
    check.addEventListener("change", async () => {
      todo.set("done", check.checked);
      await todo.save();
      await refresh();
    });

    const title = document.createElement("span");
    title.className = "todo-title";
    title.textContent = todo.get("title") ?? "";

    const del = document.createElement("button");
    del.type = "button";
    del.className = "btn-icon";
    del.setAttribute("aria-label", "Delete");
    del.textContent = "×";
    del.addEventListener("click", async () => {
      await todo.destroy();
      await refresh();
    });

    li.append(check, title, del);
    list.append(li);
  }
}

async function refresh() {
  const items = await fetchTodos();
  renderTodos(items);
}

async function enterApp() {
  const user = Parse.User.current();
  if (!user) {
    hide($("app-panel"));
    show($("auth-panel"));
    $("user-line").textContent = "Sign in to sync your list.";
    return;
  }
  hide($("auth-panel"));
  show($("app-panel"));
  $("user-line").textContent = `Signed in as ${user.get("username")}`;
  await refresh();
}

async function login(username, password) {
  await Parse.User.logIn(username, password);
  await enterApp();
}

async function signup(username, password) {
  const user = new Parse.User();
  user.set("username", username);
  user.set("password", password);
  await user.signUp();
  await enterApp();
}

$("auth-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  setAuthError("");
  const fd = new FormData(e.target);
  try {
    await login(String(fd.get("username")), String(fd.get("password")));
  } catch (err) {
    setAuthError(err?.message ?? "Could not log in.");
  }
});

$("btn-signup").addEventListener("click", async () => {
  setAuthError("");
  const form = $("auth-form");
  const fd = new FormData(form);
  try {
    await signup(String(fd.get("username")), String(fd.get("password")));
  } catch (err) {
    setAuthError(err?.message ?? "Could not sign up.");
  }
});

$("btn-logout").addEventListener("click", async () => {
  await Parse.User.logOut();
  await enterApp();
});

$("todo-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const input = $("todo-input");
  const title = input.value.trim();
  if (!title) return;
  const user = Parse.User.current();
  const items = await fetchTodos();
  const todo = new Todo();
  todo.set("title", title);
  todo.set("done", false);
  todo.set("user", user);
  todo.set("sortOrder", items.length);
  todo.setACL(new Parse.ACL(user));
  await todo.save();
  input.value = "";
  await refresh();
});

if (!parseReady()) {
  show($("config-panel"));
} else {
  enterApp().catch((err) => {
    console.error(err);
    setAuthError(err?.message ?? "Parse error.");
    show($("auth-panel"));
  });
}