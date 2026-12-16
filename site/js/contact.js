(function () {
  var form = document.getElementById("contact-form");
  if (!form) return;
  var status = document.getElementById("contact-status");
  var button = form.querySelector('button[type="submit"]');

  function apiBase() {
    var host = location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return location.origin;
    return (window.MINDMETRIC && window.MINDMETRIC.apiBase) || "https://mindmetric.up.railway.app";
  }

  function show(kind, text) {
    status.className = "form-status " + kind;
    status.textContent = text;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = new FormData(form);
    if (String(data.get("website") || "").trim()) {
      show("ok", "Message sent. We'll get back to you within 24 hours.");
      form.reset();
      return;
    }
    button.disabled = true;
    status.className = "form-status";
    status.textContent = "";
    fetch(apiBase() + "/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "contact",
        name: data.get("name"),
        email: data.get("email"),
        message: data.get("message"),
        website: data.get("website") || "",
      }),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, body: body };
        });
      })
      .then(function (result) {
        if (!result.ok) throw new Error((result.body && result.body.error) || "Could not send the message.");
        show("ok", "Message sent. We'll get back to you within 24 hours.");
        form.reset();
      })
      .catch(function (err) {
        show("err", err.message || "Could not send the message.");
      })
      .finally(function () {
        button.disabled = false;
      });
  });
})();
