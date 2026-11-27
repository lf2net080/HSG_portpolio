/* The design labels specify an expanding entry image and a scroll accordion. */
$(function () {
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $blocks = $(".js-accordion");

  function setOpen($block, open, animated) {
    const content = $block.find(".info-block__content")[0];
    const trigger = $block.find(".info-block__trigger")[0];
    gsap.killTweensOf(content);
    trigger.setAttribute("aria-expanded", String(open));
    $block.toggleClass("is-open", open);

    if (!animated || reduceMotion) {
      gsap.set(content, { height: open ? "auto" : 0, autoAlpha: open ? 1 : 0 });
      return;
    }
    gsap.to(content, {
      height: open ? "auto" : 0,
      autoAlpha: open ? 1 : 0,
      duration: 0.7,
      ease: "power2.inOut",
      onComplete: () => ScrollTrigger.refresh(),
    });
  }

  $blocks.each(function () {
    const $block = $(this);
    $block.find(".info-block__trigger").on("click", function () {
      setOpen($block, this.getAttribute("aria-expanded") !== "true", true);
    });
  });

  if (reduceMotion) return;

  gsap.fromTo(
    ".hero__visual",
    { clipPath: "inset(20% 24% round 20px)" },
    { clipPath: "inset(0% 0% round 0px)", duration: 1.45, ease: "power3.inOut", clearProps: "clipPath" }
  );

  gsap.from(".profile__identity", {
    y: 42,
    autoAlpha: 0,
    duration: 1,
    ease: "power2.out",
    scrollTrigger: { trigger: ".profile", start: "top 72%", once: true },
  });

  $blocks.each(function (index) {
    const $block = $(this);
    setOpen($block, false, false);
    ScrollTrigger.create({
      trigger: $block[0],
      start: "top 82%",
      once: true,
      onEnter: () => gsap.delayedCall(index * 0.12, () => setOpen($block, true, true)),
    });
  });
  ScrollTrigger.refresh();
});
