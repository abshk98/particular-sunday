const yearPicker = document.querySelector("[data-wrapped-year-picker]");

if (yearPicker) {
  const yearButtons = [...yearPicker.querySelectorAll("[data-wrapped-year-button]")];
  const yearStage = document.querySelector("[data-wrapped-year-stage]");
  const yearPanels = [...yearStage.querySelectorAll("[data-wrapped-year-panel]")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let heightAnimation;
  let selectionRequest = 0;

  yearButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const selectedYear = button.dataset.wrappedYearButton;
      const nextPanel = yearPanels.find(
        (panel) => panel.dataset.wrappedYearPanel === selectedYear
      );

      if (!nextPanel) return;

      const request = ++selectionRequest;
      const image = nextPanel.querySelector("img");
      if (image && image.naturalWidth === 0) {
        try {
          await image.decode();
        } catch (error) {
          console.error(`Unable to load the ${selectedYear} Wrapped image.`, error);
          return;
        }
      }
      if (request !== selectionRequest) return;

      const currentPanel = yearPanels.find((panel) => !panel.hidden);
      if (nextPanel === currentPanel) return;

      const startHeight = yearStage.getBoundingClientRect().height;
      heightAnimation?.cancel();
      yearStage.style.height = `${startHeight}px`;
      yearStage.style.overflow = "hidden";

      yearPanels.forEach((panel) => panel.classList.remove("is-entering"));
      nextPanel.hidden = false;
      nextPanel.classList.add("is-entering");
      const targetHeight = nextPanel.getBoundingClientRect().height;
      currentPanel.hidden = true;

      yearButtons.forEach((item) => {
        item.setAttribute(
          "aria-pressed",
          String(item.dataset.wrappedYearButton === selectedYear)
        );
      });

      if (reduceMotion) {
        nextPanel.classList.remove("is-entering");
        yearStage.style.height = "";
        yearStage.style.overflow = "";
        return;
      }

      const animation = yearStage.animate(
        [{ height: `${startHeight}px` }, { height: `${targetHeight}px` }],
        { duration: 240, easing: "ease-in-out" }
      );
      heightAnimation = animation;
      animation.onfinish = () => {
        if (heightAnimation !== animation) return;
        yearStage.style.height = "";
        yearStage.style.overflow = "";
        heightAnimation = undefined;
      };

      requestAnimationFrame(() => nextPanel.classList.remove("is-entering"));
    });
  });
}
