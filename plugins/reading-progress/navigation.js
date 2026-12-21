export function navigation() {
  document.addEventListener("nav", () => {
    const toc = document.querySelector(".left .toc")
    const article = document.querySelector("article")
    if (!toc || !article) return

    const button = toc.querySelector(".toc-header")
    const links = [...toc.querySelectorAll("a[data-for]")]
    const headings = links.map(link => document.getElementById(link.dataset.for))
    const meter = document.createElement("div")
    meter.className = "reading-progress"
    meter.innerHTML = '<span aria-hidden="true"></span><span></span>'
    toc.append(meter)

    const compact = matchMedia("(max-width: 800px)")
    function collapse() {
      if (compact.matches && button.getAttribute("aria-expanded") === "true") button.click()
    }
    queueMicrotask(collapse)
    compact.addEventListener("change", collapse)
    function onLink(event) {
      if (event.target.closest("a")) collapse()
    }
    toc.addEventListener("click", onLink)

    function update() {
      const bounds = article.getBoundingClientRect()
      const distance = bounds.bottom + scrollY - innerHeight
      const percent = distance <= 0 ? 100 : Math.round(100 * Math.min(1, Math.max(0, scrollY / distance)))
      meter.firstElementChild.style.setProperty("--read", percent + "%")
      meter.lastElementChild.textContent = percent + "%"
      const index = percent === 100 && scrollY > 0
        ? links.length - 1
        : headings.findLastIndex(heading => heading && heading.getBoundingClientRect().top <= 100)
      links.forEach((link, i) => {
        if (i === index) link.setAttribute("aria-current", "location")
        else link.removeAttribute("aria-current")
      })
    }
    const observer = new ResizeObserver(update)
    observer.observe(article)
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    update()
    window.addCleanup(() => {
      observer.disconnect()
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
      compact.removeEventListener("change", collapse)
      toc.removeEventListener("click", onLink)
      meter.remove()
    })
  })
}
