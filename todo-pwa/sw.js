self.addEventListener("install", (e) => {
  console.log("Service Worker installed");
});

self.addEventListener("activate", (e) => {
  console.log("Service Worker activated");
});

self.addEventListener("message", (event) => {
  const task = event.data;
  console.log(task, "Task data");

  self.registration.showNotification("Task Reminder", {
    body: `${task.title} is due now (${task.time})`,
    icon: "/icons/icon-512.png",
    badge: "/icons/icon-512.png",
  });
});
