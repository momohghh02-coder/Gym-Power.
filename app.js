// =========================================================================
// 1. GYM LINKS CONFIGURATION (أضف الروابط هنا لتعمل الأزرار مباشرة)
// =========================================================================
const GYM_LINKS = {
  whatsapp: null,      // مثال: "https://wa.me/2010XXXXXXXX"
  facebook: null,      // مثال: "https://facebook.com/..."
  instagram: null,     // مثال: "https://instagram.com/..."
  googleReview: null   // مثال: "https://g.page/r/..."
};

document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".nav-item");
  const linkElements = document.querySelectorAll("[data-gym-link]");
  const modalTriggers = document.querySelectorAll("[data-open-modal]");
  const toastEl = document.getElementById("toast");
  const toastTextEl = document.getElementById("toastText");

  const modals = {
    pricing: document.getElementById("pricingModal"),
    schedule: document.getElementById("scheduleModal"),
    contact: document.getElementById("contactModal")
  };

  let activeModalKey = null;
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl || !toastTextEl) return;
    toastTextEl.textContent = message;
    toastEl.removeAttribute("hidden");
    void toastEl.offsetWidth;
    toastEl.classList.add("is-visible");

    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
      window.setTimeout(() => {
        if (!toastEl.classList.contains("is-visible")) {
          toastEl.setAttribute("hidden", "");
        }
      }, 220);
    }, 3000);
  }

  function openGymLink(key) {
    const url = GYM_LINKS[key];
    if (typeof url === "string" && url.trim() !== "") {
      window.open(url.trim(), "_blank", "noopener,noreferrer");
    } else {
      showToast("سيتم تفعيل الرابط فور إضافته");
    }
  }

  function setActiveNav(tabKey) {
    navItems.forEach((btn) => {
      const isMatch = btn.dataset.tab === tabKey;
      btn.classList.toggle("is-active", isMatch);
      if (isMatch) {
        btn.setAttribute("aria-current", "page");
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  function closeModal(modalEl) {
    if (!modalEl || modalEl.hasAttribute("hidden")) return;
    modalEl.classList.remove("is-open");
    window.setTimeout(() => {
      if (!modalEl.classList.contains("is-open")) {
        modalEl.setAttribute("hidden", "");
      }
    }, 240);
  }

  function closeAllModals(resetToHome = true) {
    Object.values(modals).forEach(closeModal);
    activeModalKey = null;
    document.body.classList.remove("has-modal");
    if (resetToHome) {
      setActiveNav("home");
    }
  }

  function openModal(tabKey, immediate = false) {
    const target = modals[tabKey];
    if (!target) return;

    if (!immediate && activeModalKey === tabKey) {
      closeAllModals(true);
      return;
    }

    Object.entries(modals).forEach(([key, modalEl]) => {
      if (key !== tabKey) closeModal(modalEl);
    });

    activeModalKey = tabKey;
    setActiveNav(tabKey);
    target.removeAttribute("hidden");
    document.body.classList.add("has-modal");
    if (immediate) {
      const card = target.querySelector(".modal-card");
      target.style.transition = "none";
      if (card) card.style.transition = "none";
      target.classList.add("is-open");
      void target.offsetWidth;
      target.style.transition = "";
      if (card) card.style.transition = "";
    } else {
      void target.offsetWidth;
      target.classList.add("is-open");
    }
  }

  // ربط أزرار الشريط السفلي
  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      const tab = item.dataset.tab;
      if (tab === "home") {
        closeAllModals(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      openModal(tab);
    });
  });

  // ربط كروت الواجهة الرئيسية بفتح النوافذ
  modalTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const tab = trigger.dataset.openModal;
      if (tab) openModal(tab);
    });
  });

  // إغلاق النوافذ عبر زر الإغلاق أو الضغط على الخلفية
  Object.values(modals).forEach((modalEl) => {
    if (!modalEl) return;

    modalEl.addEventListener("click", (event) => {
      if (event.target === modalEl) {
        closeAllModals(true);
      }
    });

    const closeBtn = modalEl.querySelector("[data-close-modal]");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => closeAllModals(true));
    }
  });

  // إغلاق بزر Escape
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && activeModalKey) {
      closeAllModals(true);
    }
  });

  // ربط جميع أزرار التواصل والتقييم بكائن GYM_LINKS
  linkElements.forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      openGymLink(el.dataset.gymLink);
    });
  });

  // =========================================================================
  // 2. LIVE REAL-TIME SHIFT CALCULATOR
  //    - السيدات: 10:00 ص إلى 4:00 ع (hour >= 10 && hour < 16)
  //    - الرجال:  4:00 ع إلى 4:00 ف (hour >= 16 || hour < 4)
  //    - مغلق:    4:00 ف إلى 10:00 ص (hour >= 4 && hour < 10)
  // =========================================================================
  function updateLiveSchedule() {
    const now = new Date();
    const hour = now.getHours();
    const isWomenOpen = hour >= 10 && hour < 16;
    const isMenOpen = hour >= 16 || hour < 4;

    const liveTimeText = document.getElementById("liveTimeText");
    if (liveTimeText) {
      liveTimeText.textContent = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      });
    }

    const heroBadge = document.getElementById("heroStatusBadge");
    const statusDot = document.querySelector(".status-pill__dot");
    if (heroBadge) {
      if (isWomenOpen) {
        heroBadge.textContent = "مفتوح الآن • للسيدات";
        statusDot?.classList.remove("is-closed");
      } else if (isMenOpen) {
        heroBadge.textContent = "مفتوح الآن • للرجال";
        statusDot?.classList.remove("is-closed");
      } else {
        heroBadge.textContent = "مغلق حالياً • يفتح 10 ص";
        statusDot?.classList.add("is-closed");
      }
    }

    // كروت المواعيد في الصفحة الرئيسية
    const homeWomenCard = document.getElementById("homeWomenCard");
    const homeWomenStatus = document.getElementById("homeWomenStatus");
    const homeMenCard = document.getElementById("homeMenCard");
    const homeMenStatus = document.getElementById("homeMenStatus");

    if (homeWomenCard && homeWomenStatus) {
      homeWomenCard.classList.toggle("is-women-open", isWomenOpen);
      homeWomenCard.classList.toggle("is-dimmed", !isWomenOpen);
      homeWomenStatus.textContent = isWomenOpen ? "مفتوح الآن" : "مغلق";
    }

    if (homeMenCard && homeMenStatus) {
      homeMenCard.classList.toggle("is-men-open", isMenOpen);
      homeMenCard.classList.toggle("is-dimmed", !isMenOpen);
      homeMenStatus.textContent = isMenOpen ? "مفتوح الآن" : "مغلق";
    }

    // كروت المواعيد داخل النافذة المنبثقة
    const schedWomenCard = document.getElementById("scheduleWomenCard");
    const schedWomenBadge = document.getElementById("scheduleWomenBadge");
    const schedMenCard = document.getElementById("scheduleMenCard");
    const schedMenBadge = document.getElementById("scheduleMenBadge");

    if (schedWomenCard && schedWomenBadge) {
      schedWomenCard.classList.toggle("is-open", isWomenOpen);
      schedWomenCard.classList.toggle("is-dimmed", !isWomenOpen);
      schedWomenBadge.textContent = isWomenOpen ? "مفتوح الآن ●" : "مغلق حالياً";
    }

    if (schedMenCard && schedMenBadge) {
      schedMenCard.classList.toggle("is-open", isMenOpen);
      schedMenCard.classList.toggle("is-dimmed", !isMenOpen);
      schedMenBadge.textContent = isMenOpen ? "مفتوح الآن ●" : "مغلق حالياً";
    }
  }

  updateLiveSchedule();
  window.setInterval(updateLiveSchedule, 30000);

  // دعم الفتح المباشر عبر رابط القسم أو الـ Hash (?tab=pricing أو #pricing)
  const hashTab = window.location.hash.replace("#", "").trim();
  const queryTab = new URLSearchParams(window.location.search).get("tab");
  const initialTab = queryTab || hashTab;
  if (initialTab && modals[initialTab]) {
    openModal(initialTab, true);
  }
});
