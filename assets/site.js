// MyTrainer website: things coming into view, and the waitlist form.
window.MYTRAINER_READY = true; // each page shows everything plainly if this never runs

// ── Coming into view ──
// Anything marked "reveal" rises into place as it is reached. Children of a "data-stagger" parent follow one another.
(function () {
  var items = document.querySelectorAll(".reveal");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("seen"); });
    return;
  }
  document.querySelectorAll("[data-stagger]").forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (child, i) {
      child.style.setProperty("--wait", Math.min(i, 8) * 0.07 + "s");
    });
  });
  var watch = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("seen");
      watch.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach(function (el) { watch.observe(el); });
})();

// ── The waitlist ──
// An address goes straight into the "waitlist" table of the app's Supabase project. The table lets anyone add a row
// and lets nobody read one, so the key in config.js opens nothing else.
(function () {
  var config = window.MYTRAINER || {};
  var MAIL = "mytrainer.privacy@gmail.com";

  document.querySelectorAll(".join").forEach(function (box) {
    var form = box.querySelector("form");
    var note = box.querySelector(".note");
    var button = form.querySelector("button");
    var waiting = note.textContent;

    function say(text) { note.textContent = text; }

    function done() {
      var line = document.createElement("p");
      line.className = "done";
      line.textContent = "You're on the list.";
      form.replaceWith(line);
      say("One email, on the day it opens.");
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = form.elements.email.value.trim().toLowerCase();
      // A field no person can see was filled in: a robot. It is told what a person would be told.
      if (form.elements.company.value) { done(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email) || email.length > 254) {
        say("Enter your email address.");
        form.elements.email.focus();
        return;
      }
      if (!config.url || !config.key) { say("The list isn't open yet. Write to " + MAIL + "."); return; }

      button.disabled = true;
      button.textContent = "Joining";
      say(waiting);
      fetch(config.url + "/rest/v1/waitlist", {
        method: "POST",
        headers: { apikey: config.key, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ email: email, source: (location.pathname.split("/").pop() || "index.html").slice(0, 40) }),
      }).then(function (answer) {
        // 409: the address is already on the list, which is all they wanted to know.
        if (answer.ok || answer.status === 409) { done(); return; }
        throw new Error("waitlist " + answer.status);
      }).catch(function () {
        button.disabled = false;
        button.textContent = "Join the waitlist";
        say("That didn't go through. Try again, or write to " + MAIL + ".");
      });
    });
  });
})();
