const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2200);
}

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    document.querySelectorAll(".nav-link").forEach((item) => {
      item.classList.remove("is-active");
      item.removeAttribute("aria-current");
    });
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  });
});

document.getElementById("search").addEventListener("input", (event) => {
  const keyword = event.target.value.trim().toLowerCase();
  let visibleCount = 0;
  document.querySelectorAll(".period").forEach((card) => {
    const hidden = !card.textContent.toLowerCase().includes(keyword);
    card.classList.toggle("is-hidden", hidden);
    if (!hidden) visibleCount += 1;
  });
  document.getElementById("emptyState").hidden = visibleCount > 0;
});

document.querySelectorAll(".btn-small").forEach((button) => {
  button.addEventListener("click", () => {
    const period = button.closest(".period");
    const name = period.querySelector("h3").textContent;
    const range = period.querySelector(".period-visual").textContent;
    showToast(`Xem thử thời kỳ: ${name} (${range})`);
  });
});

document.querySelector(".btn-primary").addEventListener("click", () => {
  showToast("Xem thử trục thời gian");
});

document.querySelector(".btn-outline").addEventListener("click", () => {
  showToast("Đăng ký học miễn phí");
});
