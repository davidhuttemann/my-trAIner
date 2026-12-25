// The trainers page: the first sign-up question, answered here, shows who would write the plan.
// The areas, the kinds inside them and who each leads to are the app's own (app/utils/onboardingFlow.ts), and each
// trainer's field, what they cover and their opening line are theirs (app/coaching/trainers.ts). Change them there first.
(function () {
  var TRAINERS = {
    marcus: ["Marcus", "Strength", "Barbell strength, powerlifting, Olympic weightlifting.", "We'll add weight a little at a time, and make every rep look the same as the first."],
    elena: ["Elena", "Building muscle", "Muscle and physique, in a gym or with dumbbells.", "I'll give every muscle the work it needs and enough rest to grow from it."],
    melina: ["Melina", "Endurance", "Running, cycling, swimming, rowing, hiking.", "Going further and going faster come from the same place: patient, well-built weeks. I'll write yours."],
    cody: ["Cody", "Triathlon", "Sprint and Olympic distance to 70.3 and Ironman; duathlon.", "Three sports, one week. I'll fit your swim, bike and run around the time you actually have."],
    sam: ["Sam", "Fitness and weight loss", "Getting fitter, losing weight, staying healthy.", "No extremes. I'll set you up with training you can keep doing, and the results follow from that."],
    riley: ["Riley", "Hybrid training", "Strength and endurance together: running or riding plus lifting.", "You don't have to choose between strong and fit. I'll build both into one week without one wrecking the other."],
    jordan: ["Jordan", "Functional fitness", "CrossFit-style training, Hyrox, fitness tests.", "Strength and conditioning in one week. I'll order it so the hard days make you better, not just tired."],
    kai: ["Kai", "Bodyweight and kettlebells", "Calisthenics, kettlebells, training at home.", "You don't need a gym. I'll get you strong with your own body and whatever you have at home."],
    andre: ["Andre", "Sport performance", "Team, racket and combat sports; young athletes.", "I'll make you stronger, quicker and harder to tire, so you're better at your sport for longer."],
    laura: ["Laura", "Flexibility and stretching", "Flexibility, stretching, moving freely.", "I'll build you a stretching routine that fits your body as it is today, and moves it on a little each week."],
    grace: ["Grace", "Gentle starts", "New to exercise, 60 and over, pregnancy and after.", "We'll start where you are and take it one comfortable step at a time. There's no rush."],
  };
  // [area, how its kinds are asked for, [kind, what it takes in, trainer]]
  var AREAS = [
    ["General fitness", "What kind of fitness training?", [["Get fit", "All-round fitness, feeling better", "sam"], ["Lose weight", "Cardio and strength training, built to keep up", "sam"], ["Start gently", "New to exercise, 60 and over, pregnancy and after", "grace"]]],
    ["Strength and muscle", "What kind of strength training?", [["Build muscle", "Size, shape, toning up", "elena"], ["Get stronger", "Barbell strength, powerlifting, weightlifting", "marcus"], ["Bodyweight or kettlebells", "Calisthenics, training at home", "kai"]]],
    ["Endurance", "What kind of endurance training?", [["Run, ride, swim, row or hike", "Any distance, any level", "melina"], ["Triathlon", "Sprint to Ironman, and duathlon", "cody"], ["Strength and endurance together", "Lifting plus running or riding", "riley"]]],
    ["A sport or an event", "What are you preparing for?", [["Train for my sport", "Football, tennis, golf, martial arts, climbing, dance", "andre"], ["CrossFit or Hyrox", "Functional fitness, classes", "jordan"], ["Pass a fitness test", "Police, fire service, military", "jordan"]]],
    ["Flexibility and stretching", "One trainer covers it", [["Flexibility and stretching", "Loosening up, moving freely", "laura"]]],
  ];

  var match = document.getElementById("match");
  if (!match) return;
  var areaButtons = match.querySelectorAll(".areas button");
  var kinds = match.querySelector(".kinds");
  var askKind = document.getElementById("ask-kind");
  var card = match.querySelector(".matched");
  var teamButtons = document.querySelectorAll(".team button");
  var shown = { area: 1, kind: 0 };

  function trainerNow() { return AREAS[shown.area][2][shown.kind][2]; }

  function drawKinds() {
    askKind.textContent = AREAS[shown.area][1];
    kinds.textContent = "";
    AREAS[shown.area][2].forEach(function (kind, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-pressed", String(i === shown.kind));
      var name = document.createElement("b");
      name.textContent = kind[0];
      var hint = document.createElement("span");
      hint.textContent = kind[1];
      button.append(name, hint);
      button.addEventListener("click", function () { choose(shown.area, i); });
      kinds.append(button);
    });
  }

  function drawCard(id) {
    var t = TRAINERS[id];
    // A new picture each time, so the bird flies in again.
    var old = card.querySelector(".perch img");
    var bird = old.cloneNode();
    bird.src = "assets/img/bird-" + id + ".png";
    old.replaceWith(bird);
    var words = card.querySelector(".words");
    var fresh = words.cloneNode(true);
    fresh.querySelector(".name").textContent = t[0];
    fresh.querySelector(".field").textContent = t[1];
    fresh.querySelector(".covers").textContent = t[2];
    fresh.querySelector(".says").textContent = "\u201C" + t[3] + "\u201D";
    words.replaceWith(fresh);
  }

  function choose(area, kind, quiet) {
    var before = trainerNow();
    var areaChanged = area !== shown.area;
    shown = { area: area, kind: kind };
    areaButtons.forEach(function (button, i) { button.setAttribute("aria-pressed", String(i === area)); });
    if (areaChanged) drawKinds();
    else kinds.querySelectorAll("button").forEach(function (button, i) { button.setAttribute("aria-pressed", String(i === kind)); });
    var id = trainerNow();
    teamButtons.forEach(function (button) { button.setAttribute("aria-pressed", String(button.dataset.trainer === id)); });
    if (id !== before || quiet) drawCard(id);
  }

  /** The first kind that leads to this trainer. */
  function whereIs(id) {
    for (var a = 0; a < AREAS.length; a++) for (var k = 0; k < AREAS[a][2].length; k++) if (AREAS[a][2][k][2] === id) return [a, k];
    return null;
  }

  function show(id, scroll) {
    var at = whereIs(id);
    if (!at) return;
    choose(at[0], at[1]);
    if (scroll) match.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }

  areaButtons.forEach(function (button, i) { button.addEventListener("click", function () { choose(i, 0); }); });
  kinds.querySelectorAll("button").forEach(function (button, i) { button.addEventListener("click", function () { choose(shown.area, i); }); });
  teamButtons.forEach(function (button) { button.addEventListener("click", function () { show(button.dataset.trainer, true); }); });

  // trainers.html#cody, as the home page's list links to it, opens on Cody.
  function fromAddress() {
    var id = location.hash.slice(1);
    if (TRAINERS[id]) show(id, true);
  }
  window.addEventListener("hashchange", fromAddress);
  fromAddress();
})();
