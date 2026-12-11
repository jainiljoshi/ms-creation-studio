const menu = document.querySelector(".menu-button");
const navigation = document.querySelector(".site-nav");

if (menu && navigation) {
  document.documentElement.classList.add("has-menu");
  menu.hidden = false;

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("is-open", open);
  }

  menu.addEventListener("click", () => {
    setMenu(menu.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });
}

const filterBar = document.querySelector("[data-directory]");
if (filterBar) {
  const filters = Array.from(filterBar.querySelectorAll("[data-filter]"));
  const cards = Array.from(document.querySelectorAll("[data-category]"));
  const status = filterBar.querySelector("[data-set-count]");
  filterBar.hidden = false;

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const selection = button.dataset.filter;
      filters.forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));

      let visibleCount = 0;
      cards.forEach((card) => {
        const kinds = card.dataset.category.split(" ");
        const visible = selection === "all" || kinds.includes(selection);
        card.hidden = !visible;
        visibleCount += Number(visible);
      });
      status.textContent = visibleCount === 1 ? "1 set" : `${visibleCount} sets`;
    });
  });
}

const form = document.querySelector("[data-brief-form]");
const result = document.querySelector("[data-brief-result]");

if (form && result) {
  const set = form.elements.namedItem("set");
  const type = form.elements.namedItem("type");
  const status = result.querySelector("[data-brief-status]");
  const actions = result.querySelector("[data-brief-actions]");
  const text = result.querySelector("#brief-text");
  const empty = result.querySelector("[data-empty-brief]");
  const requestedSet = new URLSearchParams(location.search).get("set");

  if (requestedSet && Array.from(set.options).some((option) => option.value === requestedSet)) {
    set.value = requestedSet;
  }

  form.hidden = false;
  result.hidden = false;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const details = [
      ["Set", set.selectedOptions[0].textContent],
      ["Shoot type", type.value],
      ["Preferred date", data.get("date")],
      ["Session length", data.get("hours") ? `${data.get("hours")} hours` : ""],
      ["Crew size", data.get("crew")],
      ["Shoot notes", data.get("notes").trim()],
    ];
    text.value = [
      "MS Creation Studio rental brief",
      "Cumming, Georgia",
      "",
      ...details.filter(([, value]) => value).map(([name, value]) => `${name} · ${value}`),
    ].join("\n");
    empty.hidden = true;
    actions.hidden = false;
    result.querySelector("h2").textContent = "Your rental brief.";
    status.textContent = "Brief ready. Copy or download it to keep.";
  });

  result.querySelector("[data-copy]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(text.value);
      status.textContent = "Brief copied.";
    } catch {
      text.focus();
      text.select();
      status.textContent = "The brief is selected. Use your device’s copy command.";
    }
  });

  result.querySelector("[data-download]").addEventListener("click", () => {
    const file = new Blob([text.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "MS-Creation-Studio-Rental-Brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = "Brief downloaded.";
  });
}

const preferredSet = document.querySelector("[data-preferred-set]");
const briefLink = document.querySelector("[data-brief-link]");
const setFromURL = new URLSearchParams(location.search).get("set");
if (preferredSet && [...preferredSet.options].some((option) => option.value === setFromURL)) {
  preferredSet.value = setFromURL;
}
if (briefLink && setFromURL && /^[a-z-]{1,50}$/.test(setFromURL)) {
  const target = new URL(briefLink.href);
  target.searchParams.set("set", setFromURL);
  briefLink.href = target.href;
}

const viewer = document.querySelector("[data-image-viewer]");
if (viewer && typeof viewer.showModal === "function") {
  const viewing = viewer.querySelector("[data-viewer-photo]");
  document.querySelectorAll(".gallery-image").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      viewing.src = link.href;
      viewing.alt = link.querySelector("img").alt;
      viewer.showModal();
    });
  });
  viewer.querySelector("[data-close-viewer]").addEventListener("click", () => viewer.close());
}
