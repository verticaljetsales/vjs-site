(function(){
  "use strict";

  var EMAIL = "sales@verticaljetsales.com";
  var SUCCESS = "Thank you. We received your inquiry and will be in touch.";
  var ERROR = "Your inquiry did not go through. Please email " + EMAIL + ".";

  function sourceValue(){
    return (location.pathname || "/") + (location.search || "");
  }

  function setSource(form){
    var field = form.querySelector('[name="source"]');
    if (field) field.value = sourceValue();
  }

  function bindForm(form){
    if (!form || form.dataset.bound === "1") return;
    form.dataset.bound = "1";
    setSource(form);

    form.addEventListener("submit", function(event){
      event.preventDefault();
      var nameEl = form.querySelector('[name="name"]');
      var emailEl = form.querySelector('[name="email"]');
      var needEl = form.querySelector('[name="need"]');
      var status = form.querySelector(".inquiry-status");
      var btn = form.querySelector('button[type="submit"]');
      var name = (nameEl && nameEl.value || "").trim();
      var email = (emailEl && emailEl.value || "").trim();
      var need = (needEl && needEl.value || "").trim();
      var problems = [];

      if (nameEl) nameEl.setAttribute("aria-invalid", name ? "false" : "true");
      if (emailEl) emailEl.setAttribute("aria-invalid", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "false" : "true");
      if (needEl) needEl.setAttribute("aria-invalid", need ? "false" : "true");

      if (!name) problems.push("Enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push("Enter a valid email so we know where to reply.");
      if (!need) problems.push("Tell us what you need.");

      if (problems.length){
        if (status){
          status.hidden = false;
          status.className = "inquiry-status is-error";
          status.textContent = problems.join(" ");
        }
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var bot = form.querySelector('[name="bot-field"]');
      if (bot && bot.value){
        showSuccess(form);
        return;
      }

      setSource(form);
      if (btn){
        btn.disabled = true;
        btn.textContent = "Sending";
      }
      if (status){
        status.hidden = true;
        status.textContent = "";
      }

      var params = new URLSearchParams(new FormData(form));
      if (!params.get("form-name")) params.set("form-name", "inquiry");
      if (!params.has("bot-field")) params.append("bot-field", "");

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params.toString()
      }).then(function(response){
        if (!response.ok) throw new Error("http");
        showSuccess(form);
      }).catch(function(){
        if (btn){
          btn.disabled = false;
          btn.textContent = "Send inquiry";
        }
        if (status){
          status.hidden = false;
          status.className = "inquiry-status is-error";
          status.innerHTML = 'Your inquiry did not go through. Please email <a href="mailto:' + EMAIL + '">' + EMAIL + "</a>.";
        }
      });
    });
  }

  function showSuccess(form){
    var wrap = form.parentNode;
    var done = document.createElement("div");
    done.className = "inquiry inquiry-success";
    done.setAttribute("role", "status");
    done.innerHTML = "<h3>Thank you.</h3><p>" + SUCCESS.replace("Thank you. ", "") + "</p>";
    form.replaceWith(done);
    if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ block: "nearest" });
  }

  function formMarkup(options){
    options = options || {};
    var need = options.need || "";
    var aircraft = options.aircraft || "";
    var source = options.source || sourceValue();
    function selected(value){ return need === value ? " selected" : ""; }
    return (
      '<form class="inquiry" name="inquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field" novalidate>' +
        '<input type="hidden" name="form-name" value="inquiry">' +
        '<input type="hidden" name="source" value="' + escapeAttr(source) + '">' +
        '<p class="inquiry-hp"><label>Leave this field empty <input type="text" name="bot-field" tabindex="-1" autocomplete="off"></label></p>' +
        '<div class="inquiry-grid">' +
          '<div class="inquiry-field"><label for="inq-name">Name</label><input id="inq-name" name="name" type="text" autocomplete="name" required></div>' +
          '<div class="inquiry-field"><label for="inq-email">Email</label><input id="inq-email" name="email" type="email" autocomplete="email" required></div>' +
          '<div class="inquiry-field"><label for="inq-phone">Phone (optional)</label><input id="inq-phone" name="phone" type="tel" autocomplete="tel"></div>' +
          '<div class="inquiry-field"><label for="inq-need">What you need</label>' +
            '<select id="inq-need" name="need" required>' +
              '<option value="">Select one</option>' +
              '<option value="Buying"' + selected("Buying") + ">Buying</option>" +
              '<option value="Selling"' + selected("Selling") + ">Selling</option>" +
              '<option value="Market report"' + selected("Market report") + ">Market report</option>" +
              '<option value="Other"' + selected("Other") + ">Other</option>" +
            "</select></div>" +
          '<div class="inquiry-field full"><label for="inq-aircraft">Aircraft or tail number</label><input id="inq-aircraft" name="aircraft" type="text" value="' + escapeAttr(aircraft) + '"></div>' +
          '<div class="inquiry-field full"><label for="inq-message">Message (optional)</label><textarea id="inq-message" name="message" rows="3"></textarea></div>' +
        "</div>" +
        '<div class="inquiry-actions"><button class="btn btn-gold" type="submit">Send inquiry</button></div>' +
        '<p class="inquiry-status" hidden></p>' +
      "</form>"
    );
  }

  function escapeAttr(value){
    return String(value || "").replace(/[&<>"]/g, function(ch){
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch];
    });
  }

  function mountListingForm(aircraftLabel){
    var slot = document.getElementById("inquiryMount");
    if (!slot) return;
    slot.innerHTML = formMarkup({
      need: "Buying",
      aircraft: aircraftLabel || "",
      source: sourceValue()
    });
    bindForm(slot.querySelector("form.inquiry"));
  }

  document.querySelectorAll("form.inquiry").forEach(bindForm);
  window.VJSInquiry = { mountListingForm: mountListingForm, bindForm: bindForm };
})();
