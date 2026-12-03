const status = document.querySelector("#status");
const body = document.querySelector("#body");
const buttons = [...document.querySelectorAll("button[data-path]")];
for (const button of buttons) {
  button.addEventListener("click", async () => {
    const method = button.dataset.method || "GET";
    const path = button.dataset.path;
    buttons.forEach((item) => {
      item.disabled = true;
    });
    status.textContent = `${method} ${path} — loading…`;
    body.textContent = "";
    try {
      const response = await fetch(path, { method });
      const text = await response.text();
      status.textContent = `${method} ${path} — HTTP ${response.status} ${response.statusText}`;
      // Failed HTTP responses still have useful bodies to display.
      try {
        body.textContent = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        body.textContent = text || "(empty response)";
      }
    } catch (error) {
      status.textContent = "Network request failed";
      body.textContent = error.message;
    } finally {
      buttons.forEach((item) => {
        item.disabled = false;
      });
    }
  });
}
