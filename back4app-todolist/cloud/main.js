Parse.Cloud.define("todoStats", async (request) => {
  const user = request.user;
  if (!user) throw new Parse.Error(Parse.Error.SESSION_MISSING, "Log in required.");

  const Todo = Parse.Object.extend("Todo");
  const q = new Parse.Query(Todo);
  q.equalTo("user", user);
  const total = await q.count({ useMasterKey: true });

  const openQ = new Parse.Query(Todo);
  openQ.equalTo("user", user);
  openQ.equalTo("done", false);
  const open = await openQ.count({ useMasterKey: true });

  return { total, open, done: total - open };
});

Parse.Cloud.beforeSave("Todo", (request) => {
  const todo = request.object;
  if (!todo.get("title")?.trim()) {
    throw new Parse.Error(Parse.Error.VALIDATION_ERROR, "Title is required.");
  }
  if (!todo.get("user") && request.user) {
    todo.set("user", request.user);
  }
});