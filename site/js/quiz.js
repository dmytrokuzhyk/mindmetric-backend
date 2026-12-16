(function () {
  var startButtons = document.querySelectorAll("[data-start]");
  if (!startButtons.length) return;

  var currentTest = [];
  var answers = [];
  var currentQ = 0;
  var tier = "quick";
  var testName = "";
  var timeLeft = 0;
  var totalTime = 0;
  var timerInterval = null;
  var selectedOption = null;
  var lastResult = null;
  var pendingResults = null;
  var stripe = null;
  var elements = null;
  var cardElement = null;
  var pendingTestType = null;
  var stripeLoading = null;

  function apiBase() {
    var host = location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return location.origin;
    return (window.MINDMETRIC && window.MINDMETRIC.apiBase) || "https://mindmetric.up.railway.app";
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function ordinal(n) {
    var mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return n + "th";
    switch (n % 10) {
      case 1: return n + "st";
      case 2: return n + "nd";
      case 3: return n + "rd";
      default: return n + "th";
    }
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + src + '"]')) return resolve();
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = function () { reject(new Error("Could not load payment library.")); };
      document.head.appendChild(script);
    });
  }

  function ensureStripe() {
    if (stripe) return Promise.resolve();
    if (stripeLoading) return stripeLoading;
    var key = window.MINDMETRIC && window.MINDMETRIC.stripePublishableKey;
    if (!key) return Promise.reject(new Error("Stripe publishable key is missing in site/js/config.js."));
    stripeLoading = loadScript("https://js.stripe.com/v3/").then(function () {
      stripe = window.Stripe(key);
      elements = stripe.elements({
        appearance: {
          theme: "stripe",
          variables: {
            colorPrimary: "#3d5af1",
            colorBackground: "#f0efe9",
            colorText: "#1a1a2e",
            colorDanger: "#dc2626",
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            borderRadius: "10px",
            fontSizeBase: "15px",
          },
        },
      });
    });
    return stripeLoading;
  }

  function showQuizError(message) {
    var el = document.getElementById("quiz-error");
    if (!el) return;
    el.hidden = !message;
    el.textContent = message || "";
  }

  function startTier(nextTier) {
    showQuizError("");
    tier = nextTier;
    fetch(apiBase() + "/api/questions?tier=" + encodeURIComponent(nextTier))
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error(body.error || "Could not load the quiz.");
          return body;
        });
      })
      .then(function (data) {
        currentTest = data.questions;
        answers = new Array(data.questions.length).fill(null);
        currentQ = 0;
        selectedOption = null;
        testName = data.name;
        totalTime = data.seconds;
        timeLeft = data.seconds;
        document.getElementById("testModalName").textContent = data.name;
        document.getElementById("testOverlay").classList.add("active");
        renderQuestion();
        startTimer();
      })
      .catch(function (err) {
        showQuizError(err.message || "Could not load the quiz.");
      });
  }

  startButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      startTier(button.getAttribute("data-start"));
    });
  });

  var toggle = document.getElementById("answerToggle");
  var toggleNote = document.querySelector(".toggle-note");
  if (toggle) {
    toggle.addEventListener("change", function () {
      if (toggleNote) toggleNote.textContent = toggle.checked ? "Currently: ON" : "Currently: OFF";
    });
  }

  function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(function () {
      timeLeft -= 1;
      updateTimer();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        finishTest();
      }
    }, 1000);
    updateTimer();
  }

  function updateTimer() {
    var el = document.getElementById("timerDisplay");
    var minutes = Math.floor(Math.max(timeLeft, 0) / 60);
    var seconds = Math.max(timeLeft, 0) % 60;
    if (el) el.textContent = "⏱ " + minutes + ":" + String(seconds).padStart(2, "0");
    var pct = totalTime ? Math.max(0, (timeLeft / totalTime) * 100) : 0;
    var bar = document.getElementById("timerBarFill");
    if (bar) {
      bar.style.width = pct + "%";
      bar.style.background = pct > 40 ? "var(--accent)" : pct > 15 ? "var(--gold2)" : "var(--danger)";
    }
    if (el) el.className = pct <= 15 ? "timer warning" : "timer";
  }

  function renderQuestion() {
    var question = currentTest[currentQ];
    var total = currentTest.length;
    selectedOption = null;
    document.getElementById("testProgressLabel").textContent = "Question " + (currentQ + 1) + " of " + total;
    document.getElementById("progressFill").style.width = ((currentQ + 1) / total) * 100 + "%";
    document.getElementById("nextBtn").classList.remove("active");
    var pattern = "";
    if (question.type === "pattern" && question.grid) {
      pattern = '<div class="pattern-area">';
      question.grid.forEach(function (row) {
        pattern += '<div class="pattern-row">';
        row.forEach(function (cell) {
          if (cell === "?") pattern += '<div class="pattern-cell question-mark">?</div>';
          else pattern += '<div class="pattern-cell">' + esc(cell) + "</div>";
        });
        pattern += "</div>";
      });
      pattern += "</div>";
    }
    var options = question.options
      .map(function (opt, i) {
        return '<button type="button" class="option-btn" data-choice="' + i + '">' + esc(opt) + "</button>";
      })
      .join("");
    document.getElementById("testBody").innerHTML =
      '<div class="question-num">Question ' + (currentQ + 1) + " of " + total + "</div>" +
      '<div class="question-text">' + esc(question.prompt) + "</div>" +
      pattern +
      '<div class="options">' + options + "</div>";
    document.querySelectorAll(".option-btn").forEach(function (button) {
      button.addEventListener("click", function () {
        selectOption(Number(button.getAttribute("data-choice")));
      });
    });
  }

  function selectOption(index) {
    if (selectedOption !== null) return;
    selectedOption = index;
    answers[currentQ] = index;
    var buttons = document.querySelectorAll(".option-btn");
    var reveal = toggle && toggle.checked;
    buttons.forEach(function (button, i) {
      button.disabled = true;
      if (i === index) button.classList.add("selected");
    });
    document.getElementById("nextBtn").classList.add("active");
    if (!reveal) return;
    fetch(apiBase() + "/api/check-answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: currentTest[currentQ].id, choice: index }),
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data || typeof data.correctIndex !== "number") return;
        buttons.forEach(function (button, i) {
          button.classList.remove("selected");
          if (i === index) button.classList.add(data.correct ? "correct" : "wrong");
          if (!data.correct && i === data.correctIndex) button.classList.add("revealed");
        });
      })
      .catch(function () {});
  }

  document.getElementById("nextBtn").addEventListener("click", function () {
    if (selectedOption === null) return;
    if (currentQ < currentTest.length - 1) {
      currentQ += 1;
      renderQuestion();
    } else {
      clearInterval(timerInterval);
      finishTest();
    }
  });

  function finishTest() {
    clearInterval(timerInterval);
    document.getElementById("testOverlay").classList.remove("active");
    var payload = {
      tier: tier,
      answers: currentTest.map(function (question, i) {
        return { id: question.id, choice: answers[i] };
      }),
    };
    fetch(apiBase() + "/api/score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error(body.error || "Could not score the quiz.");
          return body;
        });
      })
      .then(function (result) {
        lastResult = result;
        showEmailCapture(function () { renderResults(result); });
      })
      .catch(function (err) {
        showQuizError(err.message || "Could not score the quiz.");
      });
  }

  function renderResults(result) {
    document.getElementById("iqScoreDisplay").textContent = result.iq;
    document.getElementById("iqCategory").textContent = result.category;
    document.getElementById("iqDesc").textContent = result.description;
    document.getElementById("resCorrect").textContent = result.correct + "/" + result.total;
    document.getElementById("resPercent").textContent = result.percent + "%";
    document.getElementById("resPercentile").textContent = ordinal(result.percentile);
    document.getElementById("iqBadge").hidden = true;
    document.getElementById("mensaNote").textContent = "Online estimate";
    document.getElementById("scaleLabel").textContent = "Your estimate: " + result.iq;
    var marker = document.getElementById("scaleMarker");
    if (marker) {
      var left = Math.min(100, Math.max(0, ((result.iq - 70) / 75) * 100));
      setTimeout(function () { marker.style.left = left + "%"; }, 50);
    }
    var breakdown = document.getElementById("cogBreakdown");
    breakdown.innerHTML = result.domains.map(function (domain) {
      var color = domain.percent >= 80 ? "var(--success)" : domain.percent >= 55 ? "var(--accent)" : "var(--danger)";
      return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>' +
        esc(domain.label) + '</span><strong style="color:' + color + '">' + domain.percent + "%</strong></div>" +
        '<div style="height:8px;background:var(--surface3);border-radius:50px;overflow:hidden"><div style="height:100%;width:' +
        domain.percent + "%;background:" + color + '"></div></div></div>';
    }).join("");
    var strong = result.domains.filter(function (d) { return d.percent >= 70; });
    var weak = result.domains.filter(function (d) { return d.percent < 70; });
    document.getElementById("strengthsList").innerHTML = strong.length
      ? strong.map(function (d) { return "• " + esc(d.label); }).join("<br>")
      : "• No domain was clearly stronger on this short quiz.";
    document.getElementById("improveList").innerHTML = weak.length
      ? weak.map(function (d) { return "• " + esc(d.label); }).join("<br>")
      : "• No domain was clearly weaker on this short quiz.";
    var used = totalTime - Math.max(timeLeft, 0);
    document.getElementById("timeUsedDisplay").textContent =
      Math.floor(used / 60) + "m " + (used % 60) + "s of " + Math.floor(totalTime / 60) + "m";
    document.getElementById("scoreDisclaimer").textContent = result.disclaimer;
    document.getElementById("percentileNote").textContent = result.percentileNote;
    var list = document.getElementById("explanationsList");
    list.innerHTML = result.review.map(function (item, i) {
      return '<div style="padding:12px 0;border-bottom:1px solid var(--border)"><strong>Q' + (i + 1) + ".</strong> " +
        esc(item.prompt) + "<br><span>" +
        (item.yourAnswer ? "Your answer: " + esc(item.yourAnswer) : "Not answered") +
        (item.correct ? "" : " · Correct: " + esc(item.correctAnswer)) +
        "</span></div>";
    }).join("");
    document.getElementById("explanationsPanel").style.display = "none";
    document.getElementById("resultsOverlay").classList.add("active");
  }

  document.getElementById("explainBtn").addEventListener("click", function () {
    var panel = document.getElementById("explanationsPanel");
    var open = panel.style.display === "block";
    panel.style.display = open ? "none" : "block";
    this.textContent = open ? "Review Answers" : "Hide Answers";
  });

  document.getElementById("closeResults").addEventListener("click", function () {
    document.getElementById("resultsOverlay").classList.remove("active");
    setTimeout(showUpsell, 300);
  });

  document.getElementById("shareBtn").addEventListener("click", function () {
    if (!lastResult) return;
    document.getElementById("shareScore").textContent = lastResult.iq;
    document.getElementById("shareCategory").textContent = lastResult.category;
    document.getElementById("sharePercentile").textContent = ordinal(lastResult.percentile) + " percentile";
    document.getElementById("shareOverlay").classList.add("active");
  });
  document.getElementById("shareClose").addEventListener("click", function () {
    document.getElementById("shareOverlay").classList.remove("active");
  });
  document.getElementById("shareCopy").addEventListener("click", function () {
    var text = "I scored " + document.getElementById("shareScore").textContent +
      " on the MindMetric online IQ estimate (" + document.getElementById("shareCategory").textContent +
      "). It is not a clinical test. mindmetric.app";
    navigator.clipboard.writeText(text).then(function () {
      document.getElementById("shareCopy").textContent = "Copied";
    });
  });
  document.getElementById("shareTwitter").addEventListener("click", function () {
    var text = encodeURIComponent("I scored " + document.getElementById("shareScore").textContent + " on the MindMetric online IQ estimate. Not a clinical test.");
    window.open("https://twitter.com/intent/tweet?text=" + text + "&url=" + encodeURIComponent("https://mindmetric.app"), "_blank", "noopener");
  });

  function showEmailCapture(done) {
    pendingResults = done;
    document.getElementById("email-status").className = "form-status";
    document.getElementById("emailOverlay").classList.add("active");
  }

  document.getElementById("email-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var email = document.getElementById("emailInput").value.trim();
    var consent = document.getElementById("consentCheck").checked;
    var status = document.getElementById("email-status");
    var button = document.getElementById("emailSubmit");
    if (!email) {
      status.className = "form-status err";
      status.textContent = "Enter an email, or skip.";
      return;
    }
    if (!consent) {
      status.className = "form-status err";
      status.textContent = "Tick the consent box, or skip.";
      return;
    }
    button.disabled = true;
    fetch(apiBase() + "/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "results",
        email: email,
        consent: true,
        tier: tier,
        iq: lastResult ? lastResult.iq : null,
        website: document.getElementById("email-website").value,
      }),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error(body.error || "Could not send the report request.");
          return body;
        });
      })
      .then(function () {
        status.className = "form-status ok";
        status.textContent = "Request received. If email delivery is set up, you will hear from us.";
        setTimeout(closeEmail, 700);
      })
      .catch(function (err) {
        status.className = "form-status err";
        status.textContent = err.message;
        button.disabled = false;
      });
  });

  function closeEmail() {
    document.getElementById("emailOverlay").classList.remove("active");
    if (pendingResults) pendingResults();
    pendingResults = null;
  }
  document.getElementById("emailSkip").addEventListener("click", closeEmail);

  function showUpsell() {
    if (!lastResult) return;
    var title = document.getElementById("upsellTitle");
    var desc = document.getElementById("upsellDesc");
    var payRow = document.getElementById("upsellBtns");
    var retakeRow = document.getElementById("upsellRetakeRow");
    var payBtn = document.getElementById("upsellPayBtn");
    if (tier === "quick") {
      title.textContent = "Want a longer quiz?";
      desc.textContent = "You scored " + lastResult.iq + " on the Quick Screen. The Professional quiz is 20 questions and costs $3, charged once. It is still an online estimate.";
      payRow.style.display = "grid";
      retakeRow.style.display = "none";
      payBtn.textContent = "Unlock Professional — $3";
      payBtn.onclick = function () { closeUpsell(); openPayment("professional"); };
    } else if (tier === "professional") {
      title.textContent = "There is a longer quiz";
      desc.textContent = "You scored " + lastResult.iq + " on the Professional quiz. Elite is 25 questions and costs $5, charged once. It is still an online estimate.";
      payRow.style.display = "grid";
      retakeRow.style.display = "none";
      payBtn.textContent = "Unlock Elite — $5";
      payBtn.onclick = function () { closeUpsell(); openPayment("elite"); };
    } else {
      title.textContent = "Take it again?";
      desc.textContent = "Each tier uses a fixed question set, so a retake is the same quiz. The score will match if your answers match.";
      payRow.style.display = "none";
      retakeRow.style.display = "grid";
    }
    document.getElementById("upsellOverlay").classList.add("active");
  }
  function closeUpsell() {
    document.getElementById("upsellOverlay").classList.remove("active");
  }
  document.getElementById("upsellLater").addEventListener("click", closeUpsell);
  document.getElementById("upsellLater2").addEventListener("click", closeUpsell);
  document.getElementById("retakeBtn").addEventListener("click", function () {
    closeUpsell();
    if (tier === "quick") startTier("quick");
    else openPayment(tier === "professional" ? "professional" : "elite");
  });

  function mountCard() {
    if (cardElement) {
      try { cardElement.destroy(); } catch (e) {}
      cardElement = null;
    }
    document.getElementById("card-element").innerHTML = "";
    cardElement = elements.create("card", {
      style: {
        base: {
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontSize: "15px",
          color: "#1a1a2e",
          "::placeholder": { color: "#9ca3af" },
        },
        invalid: { color: "#dc2626" },
      },
    });
    cardElement.mount("#card-element");
  }

  function openPayment(type) {
    pendingTestType = type;
    var title = document.getElementById("payModalTitle");
    var amount = document.getElementById("modalAmountValue");
    var button = document.getElementById("submitPayBtn");
    var errors = document.getElementById("card-errors");
    errors.textContent = "Loading payment form…";
    if (type === "elite") {
      title.textContent = "Unlock Elite quiz";
      amount.textContent = "$5.00";
      button.textContent = "Pay $5 and begin";
    } else {
      title.textContent = "Unlock Professional quiz";
      amount.textContent = "$3.00";
      button.textContent = "Pay $3 and begin";
    }
    button.disabled = true;
    document.getElementById("paymentOverlay").classList.add("active");
    ensureStripe()
      .then(function () {
        errors.textContent = "";
        button.disabled = false;
        mountCard();
      })
      .catch(function (err) {
        errors.textContent = err.message;
      });
  }

  document.querySelectorAll("[data-pay]").forEach(function (button) {
    button.addEventListener("click", function () {
      openPayment(button.getAttribute("data-pay"));
    });
  });
  document.getElementById("closePayment").addEventListener("click", function () {
    document.getElementById("paymentOverlay").classList.remove("active");
  });

  document.getElementById("submitPayBtn").addEventListener("click", function () {
    var button = document.getElementById("submitPayBtn");
    var errors = document.getElementById("card-errors");
    var original = button.textContent;
    button.disabled = true;
    button.textContent = "Processing…";
    errors.textContent = "";
    fetch(apiBase() + "/create-payment-intent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ testType: pendingTestType }),
    })
      .then(function (res) {
        return res.json().then(function (body) {
          if (!res.ok) throw new Error(body.error || "Payment server error.");
          return body;
        });
      })
      .then(function (data) {
        return stripe.confirmCardPayment(data.clientSecret, { payment_method: { card: cardElement } });
      })
      .then(function (result) {
        if (result.error) throw new Error(result.error.message);
        if (result.paymentIntent && result.paymentIntent.status === "succeeded") {
          document.getElementById("paymentOverlay").classList.remove("active");
          startTier(pendingTestType);
          return;
        }
        throw new Error("Payment was not completed.");
      })
      .catch(function (err) {
        errors.textContent = err.message || "Something went wrong.";
        button.disabled = false;
        button.textContent = original;
      });
  });
})();
