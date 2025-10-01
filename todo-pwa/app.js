if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").then(() => {
    console.log("Service Worker registered");
  });
}

if (Notification.permission !== "granted") {
  Notification.requestPermission();
}

const dbPromise = idb.openDB("TodoDB", 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains("todos")) {
      db.createObjectStore("todos", { keyPath: "id", autoIncrement: true });
    }
  },
});

const form = document.getElementById("todoForm");
const todoList = document.getElementById("todoList");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const task = {
    title: document.getElementById("title").value,
    day: +document.getElementById("day").value,
    month: +document.getElementById("month").value,
    year: +document.getElementById("year").value,
    hours: +document.getElementById("hours").value,
    minutes: +document.getElementById("minutes").value,
    notified: false,
  };
  const db = await dbPromise;
  await db.add("todos", task);
  form.reset();
  loadTodos();
});

async function loadTodos() {
  const db = await dbPromise;
  const allTasks = await db.getAll("todos");
  todoList.innerHTML = "";

  allTasks.forEach((task) => {
    const li = document.createElement("li");
    li.classList.add("todo-item");
    li.dataset.id = task.id;

    const taskText = document.createElement("span");
    taskText.textContent = `${task.title} - ${task.day}/${task.month}/${
      task.year
    } ${task.hours}:${task.minutes.toString().padStart(2, "0")}`;

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "✖";
    deleteBtn.classList.add("delete-btn");

    deleteBtn.addEventListener("click", async () => {
      const db = await dbPromise;
      await db.delete("todos", task.id);
      loadTodos();
    });

    li.appendChild(taskText);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });

  checkDueTasks();
}

async function checkDueTasks() {
  const now = new Date();
  const db = await dbPromise;
  const tasks = await db.getAll("todos");

  document
    .querySelectorAll("#todoList li")
    .forEach((li) => li.classList.remove("due"));

  for (const task of tasks) {
    const taskDate = new Date(
      task.year,
      task.month - 1,
      task.day,
      task.hours,
      task.minutes
    );
    const li = document.querySelector(`#todoList li[data-id="${task.id}"]`);

    if (now >= taskDate) {
      if (li) li.classList.add("due");
      if (!task.notified && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          title: task.title,
          time: `${task.hours}:${task.minutes.toString().padStart(2, "0")}`,
        });
        task.notified = true;
        await db.put("todos", task);
      }
    }
  }
}

setInterval(checkDueTasks, 5000);

loadTodos();
