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
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("is-active"));
    link.classList.add("is-active");
  });
});

document.getElementById("search").addEventListener("input", (event) => {
  const keyword = event.target.value.trim().toLowerCase();
  document.querySelectorAll(".period").forEach((card) => {
    card.classList.toggle("is-hidden", !card.textContent.toLowerCase().includes(keyword));
  });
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
