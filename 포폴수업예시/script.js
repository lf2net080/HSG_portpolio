/* Scroll motion follows the annotations on the portfolio design. */
$(function () {
  $(".project-card__button").on("click", function () {
    const $notice = $(this).closest(".project-card").find(".project-card__notice");
    $notice
      .stop(true, true)
      .text(`${this.dataset.projectAction} 자료는 아직 연결되지 않았습니다.`)
      .removeAttr("hidden")
      .hide()
      .fadeIn(180)
      .delay(2200)
      .fadeOut(220, () => $notice.attr("hidden", true));
  });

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

  gsap.timeline()
    .fromTo(
      ".hero__visual",
      { clipPath: "inset(20% 24% round 20px)" },
      { clipPath: "inset(0% 0% round 0px)", duration: 1.45, ease: "power3.inOut", clearProps: "clipPath" }
    )
    .from(".hero__intro", { y: 32, autoAlpha: 0, duration: 0.8, ease: "power2.out" }, "-=0.5")
    .from(
      ".hero__intro-name, .hero__intro-title, .hero__intro-footer p",
      { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.1, ease: "power2.out" },
      "-=0.45"
    );

  gsap.from(".profile__identity", {
    y: 42,
    autoAlpha: 0,
    duration: 1,
    ease: "power2.out",
    scrollTrigger: {
      trigger: ".profile",
      start: "top 72%",
      toggleActions: "play none none reverse",
    },
  });

  $blocks.each(function () {
    const $block = $(this);
    setOpen($block, false, false);
    ScrollTrigger.create({
      trigger: $block[0],
      start: "top 82%",
      onEnter: () => setOpen($block, true, true),
      onLeaveBack: () => setOpen($block, false, true),
    });
  });

  gsap.matchMedia().add("(min-width: 1025px)", () => {
    const track = document.querySelector(".projects__track");
    const cards = Array.from(track.querySelectorAll(".project-card"));
    const distance = () => cards[cards.length - 1].offsetLeft - cards[0].offsetLeft;

    gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: ".projects",
        start: "top top",
        end: () => `+=${distance()}`,
        scrub: true,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
  });

  const $closingText = $(".closing__text");
  const sentence = $closingText.text().trim();
  $closingText.empty();
  sentence.split(/\s+/).forEach((word, wordIndex, words) => {
    const $word = $("<span>", { class: "closing__word" });
    Array.from(word).forEach((character) => {
      $word.append($("<span>", { class: "closing__char", text: character }));
    });
    $closingText.append($word);
    if (wordIndex < words.length - 1) $closingText.append(document.createTextNode(" "));
  });

  const letters = $closingText.find(".closing__char").toArray();
  const letterMotion = gsap.timeline({ paused: true })
    .to(letters, {
      x: (index) => (index % 2 ? 1 : -1) * (28 + (index % 5) * 12),
      y: (index) => (index % 3 - 1) * 45,
      rotation: (index) => (index % 2 ? 1 : -1) * (12 + (index % 4) * 7),
      scale: 0.7,
      autoAlpha: 0.25,
      duration: 0.55,
      stagger: { each: 0.018, from: "center" },
      ease: "power2.in",
    })
    .to(letters, {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1,
      autoAlpha: 1,
      duration: 0.85,
      stagger: { each: 0.02, from: "edges" },
      ease: "power3.out",
    });

  ScrollTrigger.create({
    trigger: ".closing",
    start: "top 60%",
    onEnter: () => letterMotion.play(),
    onLeaveBack: () => letterMotion.reverse(),
  });

  ScrollTrigger.refresh();
});
