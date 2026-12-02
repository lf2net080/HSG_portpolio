/* Figma 디자인 시안 4차: 숫자 상승 → 문 열림 → 커튼 전환 → 배너 줌 → 프로필 펼침 */
(function () {
  'use strict';

  var patterns = {
    0:'abcdef', 1:'bc', 2:'abged', 3:'abgcd', 4:'fgbc',
    5:'afgcd', 6:'afgecd', 7:'abc', 8:'abcdefg', 9:'abfgcd'
  };
  var segmentNames = 'abcdefg';
  var $digits = $('#digits');
  var $intro = $('#intro');
  var counter = { value: 0 };
  var timeline;
  var finished = false;

  function buildDigits() {
    for (var i = 0; i < 3; i++) {
      var $digit = $('<span class="digit"></span>');
      for (var j = 0; j < segmentNames.length; j++) {
        $digit.append($('<span></span>').addClass('segment ' + segmentNames[j]));
      }
      $digits.append($digit);
    }
    setDigits(0);
  }

  function setDigits(value) {
    var number = String(Math.min(100, Math.max(0, Math.round(value)))).padStart(3, '0');
    $digits.find('.digit').each(function (index) {
      var active = patterns[number[index]];
      $(this).find('.segment').each(function () {
        $(this).toggleClass('on', active.indexOf(this.classList[1]) !== -1);
      });
    });
    $('.floor-indicator').attr('aria-label', '엘리베이터 ' + number + '층');
  }

  function fitStage() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 950);
    if (window.innerWidth < 700) scale = Math.max(scale, .42);
    var x = (window.innerWidth - 1920 * scale) / 2;
    var y = (window.innerHeight - 950 * scale) / 2;
    $('#elevator-stage').css('transform', 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')');
  }

  function finishIntro() {
    if (finished) return;
    finished = true;
    document.body.classList.remove('is-intro-playing');
    $intro.attr('aria-hidden', 'true').hide();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }

  function playIntro() {
    if (!window.gsap) { finishIntro(); return; }
    finished = false;
    counter.value = 0;
    setDigits(0);
    document.body.classList.add('is-intro-playing');
    $intro.removeAttr('aria-hidden').show();
    gsap.set('.door-left,.door-right', { x:0 });
    gsap.set('.elevator-camera', { scale:1 });
    gsap.set('.portal-preview', { opacity:0 });
    gsap.set('.portal-preview img', { scale:.82 });
    gsap.set('.floor-indicator,.control-panel', { opacity:1 });
    gsap.set('.intro', { opacity:1 });
    gsap.set('.panel-button-up', { filter:'brightness(1)' });
    if (timeline) timeline.kill();
    timeline = gsap.timeline({ onComplete:finishIntro });
    timeline.to(counter, { value:100, duration:2.8, ease:'power1.inOut', onUpdate:function () { setDigits(counter.value); } });
    timeline.to('.panel-button-up', { filter:'brightness(1.55)', duration:.16, yoyo:true, repeat:1 }, '-=.15');
    timeline.to('.door-left', { x:-560, duration:1.35, ease:'power2.inOut' }, 'open');
    timeline.to('.door-right', { x:560, duration:1.35, ease:'power2.inOut' }, 'open');
    timeline.to('.elevator-camera', { scale:1.65, duration:1.5, ease:'power2.inOut' }, 'open');
    timeline.to('.portal-preview', { opacity:1, duration:.55, ease:'power1.out' }, 'open+=.1');
    timeline.to('.portal-preview img', { scale:1, duration:1.5, ease:'power2.out' }, 'open');
    timeline.to('.floor-indicator,.control-panel', { opacity:0, duration:.5, ease:'power1.out' }, 'open+=.15');
    timeline.to('.intro', { opacity:0, duration:.65, ease:'power2.inOut' }, 'open+=1.2');
  }

  function skipIntro() {
    if (timeline) timeline.kill();
    finishIntro();
  }

  buildDigits();
  fitStage();
  $(window).on('resize', fitStage);
  $('#skip-intro,#open-button').on('click', skipIntro);
  $('#replay-button').on('click', function () { playIntro(); });
  $('.skip-link').on('click', skipIntro);

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    finishIntro();
  } else {
    playIntro();
  }

  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    gsap.to('.banner-gradient', {
      scale:1.25, ease:'none',
      scrollTrigger:{ trigger:'.banner', start:'top top', end:'bottom top', scrub:true }
    });
    gsap.to('.banner-art', {
      scale:1.28, ease:'none',
      scrollTrigger:{ trigger:'.banner', start:'top top', end:'bottom top', scrub:true }
    });
    gsap.from('.profile-photo,.profile-name,.profile-role,.profile-rule,.profile-tools', {
      y:45, opacity:0, duration:.9, ease:'power2.out', stagger:.11,
      scrollTrigger:{ trigger:'.profile', start:'top 75%', toggleActions:'play none none reverse' }
    });
    $('.detail-block').each(function () {
      gsap.from($(this).find('.detail-content')[0], {
        height:0, opacity:0, duration:.85, ease:'power2.inOut',
        scrollTrigger:{ trigger:this, start:'top 87%', toggleActions:'play none none reverse' }
      });
    });
  }
})();
