/* ==========================================================================
   CLOUD COMPUTING PROJECT — Interactions
   ========================================================================== */

(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  const toTop = document.getElementById("to-top");
  const yearEl = document.getElementById("year");

  /* ---------- Current year ---------- */
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header state + back to top ---------- */
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 12);
    if (toTop) toTop.classList.toggle("visible", y > 720);
    updateActiveLink();
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      window.requestAnimationFrame(onScroll);
      ticking = true;
    }
  }, { passive: true });

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ---------- Mobile navigation ---------- */
  function closeMenu() {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.remove("is-open");
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.classList.toggle("is-open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    navLinks.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeMenu();
    });

    document.addEventListener("click", function (e) {
      if (!navLinks.classList.contains("open")) return;
      if (!e.target.closest(".nav-wrap")) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeMenu();
    });
  }

  /* ---------- Scroll spy ---------- */
  const spyLinks = Array.prototype.slice.call(document.querySelectorAll('#nav-links a[href^="#"]'));
  const spySections = spyLinks
    .map(function (link) {
      const target = document.querySelector(link.getAttribute("href"));
      return target ? { link: link, section: target } : null;
    })
    .filter(Boolean);

  function updateActiveLink() {
    if (!spySections.length) return;
    const marker = window.innerHeight * 0.34;
    let current = null;

    spySections.forEach(function (item) {
      const rect = item.section.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom > marker) current = item;
    });

    spyLinks.forEach(function (link) {
      const isActive = !!current && link === current.link;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll(".stat-value[data-count]");
  function runCounter(el) {
    const target = parseInt(el.getAttribute("data-count"), 10) || 0;
    const pad = parseInt(el.getAttribute("data-pad"), 10) || 0;
    const format = function (value) { return String(value).padStart(pad, "0"); };

    if (prefersReduced) {
      el.textContent = format(target);
      return;
    }

    const duration = 1400;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = format(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      const counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
      counters.forEach(runCounter);
    }
  }

  /* ---------- Assignment spotlight ---------- */
  const assignmentCards = document.querySelectorAll(".assignment-card");
  assignmentCards.forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--mx", x + "%");
      card.style.setProperty("--my", y + "%");
    });
    card.addEventListener("pointerleave", function () {
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  });

  /* ---------- Hero parallax ---------- */
  const heroVisual = document.getElementById("hero-visual");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (heroVisual && canHover && !prefersReduced) {
    const layers = heroVisual.querySelectorAll("[data-parallax]");

    heroVisual.addEventListener("pointermove", function (e) {
      const rect = heroVisual.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      layers.forEach(function (layer) {
        const strength = parseFloat(layer.getAttribute("data-parallax")) || 20;
        layer.style.setProperty("--px", (nx * strength).toFixed(1) + "px");
        layer.style.setProperty("--py", (ny * strength).toFixed(1) + "px");
      });
    });

    heroVisual.addEventListener("pointerleave", function () {
      layers.forEach(function (layer) {
        layer.style.setProperty("--px", "0px");
        layer.style.setProperty("--py", "0px");
      });
    });
  }

  /* ---------- Assignment modal ---------- */
  const modal = document.getElementById("assignment-modal");
  const modalClose = document.getElementById("modal-close");
  const modalIcon = document.getElementById("modal-icon");
  const modalEyebrow = document.getElementById("modal-eyebrow");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");

  const assignments = {
    ec2: {
      eyebrow: "Assignment 01 · Compute",
      title: "Amazon EC2 Website Hosting",
      icon: "assets/ec2.svg",
      lead: "Amazon Elastic Compute Cloud provides resizable virtual servers in the cloud. In this assignment a website is hosted on an EC2 instance — giving full control over the operating system, web server and network configuration.",
      steps: [
        "Launch an EC2 instance with a suitable Linux AMI and instance type.",
        "Configure a key pair, security group and inbound rules for web and SSH access.",
        "Install and configure the web server, then deploy the website files.",
        "Test the live site through the instance's public address and refine the setup."
      ],
      stack: ["Amazon EC2", "Linux", "Web Server", "Security Groups", "SSH"],
      outcome: "A fully controlled virtual server hosting a live website — demonstrating foundational compute, networking and server administration skills."
    },
    s3: {
      eyebrow: "Assignment 02 · Storage",
      title: "Amazon S3 Static Website Hosting",
      icon: "assets/s3.svg",
      lead: "Amazon Simple Storage Service stores objects durably in the cloud. With static website hosting enabled, an HTML, CSS and JavaScript site is served directly from a bucket — with no server to manage.",
      steps: [
        "Create a globally unique S3 bucket in a suitable AWS Region.",
        "Enable static website hosting and define the index and error documents.",
        "Configure public access settings and a bucket policy for read access.",
        "Upload the site files, verify the endpoint and optimise caching headers."
      ],
      stack: ["Amazon S3", "Static Hosting", "Bucket Policies", "HTML · CSS · JS"],
      outcome: "A cost-effective, highly durable static website delivered straight from object storage — the foundation of serverless frontend hosting."
    },
    cloudfront: {
      eyebrow: "Assignment 03 · Network",
      title: "Amazon CloudFront Distribution",
      icon: "assets/cloudfront.svg",
      lead: "Amazon CloudFront is a global content delivery network. It caches website assets at edge locations around the world, reducing latency and adding HTTPS for visitors regardless of their location.",
      steps: [
        "Use the S3 website as the origin for a new CloudFront distribution.",
        "Configure HTTPS, a default root object and secure origin access.",
        "Set cache behaviours, TTL values and custom error responses.",
        "Test global delivery and practise cache invalidation for updates."
      ],
      stack: ["Amazon CloudFront", "Edge Caching", "HTTPS", "S3 Origin", "TTL Policies"],
      outcome: "A globally distributed website with faster load times, secure delivery and predictable performance at the edge."
    },
    lambda: {
      eyebrow: "Assignment 04 · Serverless",
      title: "Dynamic Website with AWS Lambda",
      icon: "assets/lambda.svg",
      lead: "A serverless dynamic application removes the need to manage servers. API Gateway receives requests, AWS Lambda executes the application logic on demand, and a managed database persists the data.",
      steps: [
        "Design the API routes and request/response structure for the application.",
        "Create Lambda functions containing the dynamic application logic.",
        "Connect Amazon API Gateway endpoints to the Lambda functions.",
        "Integrate a database for persistence and handle IAM permissions and CORS.",
        "Monitor invocations and errors through Amazon CloudWatch."
      ],
      stack: ["AWS Lambda", "API Gateway", "DynamoDB", "IAM", "CloudWatch"],
      outcome: "A fully serverless dynamic website that scales automatically, runs only when needed and eliminates server maintenance."
    }
  };

  function openAssignment(key) {
    const data = assignments[key];
    if (!data || !modal) return;

    if (modalIcon) modalIcon.src = data.icon;
    if (modalEyebrow) modalEyebrow.textContent = data.eyebrow;
    if (modalTitle) modalTitle.textContent = data.title;

    const steps = data.steps.map(function (step, i) {
      const n = String(i + 1).padStart(2, "0");
      return '<li><span class="step-dot">' + n + "</span><span>" + step + "</span></li>";
    }).join("");

    const stack = data.stack.map(function (item) {
      return "<span>" + item + "</span>";
    }).join("");

    if (modalBody) {
      modalBody.innerHTML =
        '<p class="modal-lead">' + data.lead + "</p>" +
        '<div class="modal-section"><h4>Deployment Overview</h4><ol class="modal-steps">' + steps + "</ol></div>" +
        '<div class="modal-section"><h4>Technologies Used</h4><div class="modal-stack">' + stack + "</div></div>" +
        '<div class="modal-outcome">' +
          '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10.5 8 14.5 16 5.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "<span><strong>Outcome.</strong> " + data.outcome + "</span>" +
        "</div>";
    }

    const card = modal.querySelector(".modal-card");
    if (card) card.scrollTop = 0;

    document.body.classList.add("modal-open");
    if (typeof modal.showModal === "function") {
      modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
  }

  function closeAssignment() {
    if (!modal) return;
    if (typeof modal.close === "function") {
      modal.close();
    } else {
      modal.removeAttribute("open");
      document.body.classList.remove("modal-open");
    }
  }

  document.querySelectorAll(".learn-btn[data-assignment]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openAssignment(btn.getAttribute("data-assignment"));
    });
  });

  if (modal) {
    if (modalClose) modalClose.addEventListener("click", closeAssignment);

    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeAssignment();
    });

    modal.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
    });
  }

  /* ---------- Initial paint ---------- */
  onScroll();
})();
