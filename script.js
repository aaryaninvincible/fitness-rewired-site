document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  document.querySelectorAll("[data-scroll-to]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-scroll-to");
      if (!target) return;
      const el = document.querySelector(target);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const offset =
        window.scrollY + rect.top - (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 76) + 4;
      window.scrollTo({ top: offset, behavior: "smooth" });
    });
  });

  const stripeLinks = window.STRIPE_PAYMENT_LINKS || {};
  const paymentLinks = {
    basic: stripeLinks.basic || "payment.html?plan=basic",
    pro: stripeLinks.pro || "payment.html?plan=pro",
    elite: stripeLinks.elite || "payment.html?plan=elite",
  };

  document.querySelectorAll("[data-payment-plan]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const plan = btn.getAttribute("data-payment-plan");
      if (!plan) return;
      const paymentUrl =
        paymentLinks[plan] || `payment.html?plan=${encodeURIComponent(plan)}`;
      window.location.href = paymentUrl;
    });
  });

  const navToggle = document.querySelector(".nav-toggle");
  const navMobile = document.querySelector(".nav-mobile");

  if (navToggle && navMobile) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.classList.toggle("is-open");
      navMobile.classList.toggle("is-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMobile.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.classList.remove("is-open");
        navMobile.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const revealEls = document.querySelectorAll("[data-reveal]");
  revealEls.forEach((el) => {
    const delay = Number(el.getAttribute("data-reveal-delay") || 0);
    if (delay > 0) {
      el.style.transitionDelay = `${delay}ms`;
    }
  });

  if ("IntersectionObserver" in window && revealEls.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  const comparisonWrapper = document.querySelector(".comparison-wrapper");
  const overlay = document.querySelector(".comparison-overlay");
  const range = document.querySelector(".comparison-range");

  if (comparisonWrapper && overlay && range) {
    const updateClip = (value) => {
      const percent = Math.min(100, Math.max(0, Number(value) || 50));
      overlay.style.width = percent + "%";
    };

    updateClip((range).value);

    const handlePointer = (clientX) => {
      const rect = comparisonWrapper.getBoundingClientRect();
      const percent = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(100, Math.max(0, percent));
      range.value = String(clamped);
      updateClip(clamped);
    };

    range.addEventListener("input", () => updateClip((range).value));

    ["mousedown", "touchstart"].forEach((evtName) => {
      comparisonWrapper.addEventListener(
        evtName,
        (event) => {
          event.preventDefault();
          const moveEvent = evtName === "mousedown" ? "mousemove" : "touchmove";
          const endEvent = evtName === "mousedown" ? "mouseup" : "touchend";

          const moveHandler = (e) => {
            const clientX =
              e.type === "touchmove"
                ? e.touches[0].clientX
                : e.clientX;
            handlePointer(clientX);
          };

          const endHandler = () => {
            document.removeEventListener(moveEvent, moveHandler);
            document.removeEventListener(endEvent, endHandler);
          };

          document.addEventListener(moveEvent, moveHandler);
          document.addEventListener(endEvent, endHandler);
        },
        { passive: false }
      );
    });
  }

  const testimonialCards = Array.from(
    document.querySelectorAll(".testimonial-card")
  );
  const track = document.querySelector(".testimonial-track");
  const prevBtn = document.querySelector("[data-carousel-prev]");
  const nextBtn = document.querySelector("[data-carousel-next]");

  let currentIndex = 0;

  const setActiveTestimonial = (index) => {
    if (!testimonialCards.length) return;
    currentIndex = (index + testimonialCards.length) % testimonialCards.length;
    testimonialCards.forEach((card, i) => {
      if (i === currentIndex) {
        card.classList.add("is-active");
      } else {
        card.classList.remove("is-active");
      }
    });
  };

  if (testimonialCards.length) {
    setActiveTestimonial(0);

    if (prevBtn) {
      prevBtn.addEventListener("click", () =>
        setActiveTestimonial(currentIndex - 1)
      );
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", () =>
        setActiveTestimonial(currentIndex + 1)
      );
    }

    let autoAdvance = setInterval(
      () => setActiveTestimonial(currentIndex + 1),
      9000
    );

    if (track) {
      track.addEventListener("mouseenter", () => {
        clearInterval(autoAdvance);
      });
      track.addEventListener("mouseleave", () => {
        autoAdvance = setInterval(
          () => setActiveTestimonial(currentIndex + 1),
          9000
        );
      });
    }
  }

  const bmiForm = document.querySelector(".bmi-form");
  const bmiValueEl = document.querySelector(".bmi-value");
  const bmiCategoryEl = document.querySelector(".bmi-category");

  if (bmiForm && bmiValueEl && bmiCategoryEl) {
    bmiForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(bmiForm);
      const height = Number(formData.get("height") || 0);
      const weight = Number(formData.get("weight") || 0);

      if (!height || !weight) {
        bmiValueEl.textContent = "BMI —";
        bmiCategoryEl.textContent = "Please enter a valid height and weight.";
        return;
      }

      const heightM = height / 100;
      const bmi = weight / (heightM * heightM);
      const rounded = Math.round(bmi * 10) / 10;
      bmiValueEl.textContent = `BMI ${rounded}`;

      let category = "Classification unavailable.";
      if (bmi < 18.5) category = "Underweight";
      else if (bmi < 25) category = "Normal range";
      else if (bmi < 30) category = "Overweight";
      else category = "Obese range";

      bmiCategoryEl.textContent = `${category} – Our team will look beyond BMI and assess strength, performance, and body composition.`;
    });
  }

  const contactForm = document.querySelector(".contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      alert(
        "Thanks for reaching out! This demo form doesn’t send data yet, but your layout and flow are ready for integration."
      );
    });
  }

  const newsletterForm = document.querySelector(".newsletter-form");
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", (event) => {
      event.preventDefault();
      alert(
        "Subscribed! In production, this will connect to your email platform."
      );
    });
  }
});

