/* A DROP of TIME — 김창열 회고전 인터랙티브 웹 포스터
   기준 화면 : Figma 3장 1920 × 1080 (새 방울) / 예전 방울은 Figma 1512 기준

   수업 외 기능 (파일 전체에서 반복해서 쓰는 것)
   - Math.sqrt · min · max · cos · sin · PI · acos · atan2 · abs : 거리 · 각도 · 상한 계산
   - 문자열 .split() · Number() : data-cores 에서 숫자 꺼내기
   - 배열 .push() .indexOf() .splice() : 방울 · 연결 목록 관리
   - jQuery .data() .clone() .appendTo() .attr() .first() .closest() : 방울 정보 읽기 · 복제 · SVG 이동 · 누른 방울 찾기
   그 밖의 수업 외 기능은 쓴 줄에 주석으로 적음 */

$(document).ready(function () {
  /* ===== 0. 설정 ===== */
  var ENABLE_MERGE = false; // 예전 방울 (합치기 · 더블클릭 분리 · 모이기/퍼지기 · 뭉치기 · goo) 켜기 — false 면 새 방울 9개 꿀렁 움직임만

  var BASE_W = 1920; // Figma 3장 크기 (px)
  var BASE_H = 1080;
  var BUBBLES_DOWN = 0; // 방울 전체를 아래로 내리는 거리 (px, 1920 × 1080 기준) — 키우면 더 아래, 0 이면 Figma 자리

  // 방울 목록 (Figma 3장 프레임 "MacBook Pro 14" - 6" 의 그룹 60 ~ 159) : x · y = 몸통 동그라미 왼쪽 위(px), w = 몸통 지름(px)
  // 줄을 더하거나 지우면 개수가 바뀜 (3장에서 다 같이 나타남)
  var BUBBLES = [
    { x: 518.08, y: -4.33, w: 16.63 }, // 그룹 159 (Figma 에서 -7.39° — 나머지보다 2.6° 덜 기울어 있음)
    { x: 56.79, y: -4.27, w: 20.46 }, // 그룹 156
    { x: 478.08, y: 6.67, w: 16.63 }, // 그룹 75 (Figma 에서 -7.39° — 나머지보다 2.6° 덜 기울어 있음)
    { x: 1172.29, y: -3.03, w: 37.25 }, // 그룹 77
    { x: 13.53, y: 11.1, w: 23.24 }, // 그룹 155
    { x: 488.88, y: 55.03, w: 30.21 }, // 그룹 74
    { x: 1145.24, y: 82.4, w: 17.98 }, // 그룹 144
    { x: 1184.42, y: 76.92, w: 29.47 }, // 그룹 78
    { x: 1679.35, y: 91.92, w: 29.35 }, // 그룹 83
    { x: 1297.07, y: 111.58, w: 19.32 }, // 그룹 145
    { x: 445.37, y: 110.7, w: 27.79 }, // 그룹 76
    { x: 1908.86, y: 117.3, w: 16.32 }, // 그룹 143
    { x: 1878.93, y: 139.69, w: 12.69 }, // 그룹 143
    { x: 1641.06, y: 150.35, w: 17.69 }, // 그룹 150
    { x: 1307.36, y: 152.49, w: 26.16 }, // 그룹 146
    { x: 443.51, y: 164.68, w: 20.01 }, // 그룹 114
    { x: 1882.77, y: 169.51, w: 18.84 }, // 그룹 142
    { x: 1840.4, y: 178.5, w: 26.24 }, // 그룹 96
    { x: 1641.06, y: 190.35, w: 17.69 }, // 그룹 149
    { x: 1601.06, y: 197.53, w: 17.69 }, // 그룹 148
    { x: 47.34, y: 230.27, w: 24.53 }, // 그룹 158
    { x: 12.39, y: 244.12, w: 21.42 }, // 그룹 157
    { x: 1594.11, y: 246.23, w: 24.18 }, // 그룹 147
    { x: 593.05, y: 243.92, w: 36.89 }, // 그룹 66
    { x: 1541.5, y: 246.01, w: 37.6 }, // 그룹 81
    { x: 540.89, y: 267.46, w: 33.42 }, // 그룹 60
    { x: 977.07, y: 297.58, w: 19.32 }, // 그룹 122
    { x: 1557.57, y: 311.38, w: 32.91 }, // 그룹 82
    { x: 1907.56, y: 317.32, w: 24.9 }, // 그룹 152
    { x: 624.75, y: 324.42, w: 33.21 }, // 그룹 115
    { x: 295.87, y: 336.75, w: 20.58 }, // 그룹 97
    { x: 580.16, y: 339.38, w: 17.85 }, // 그룹 116
    { x: 851.32, y: 339.19, w: 38.9 }, // 그룹 120
    { x: 932.66, y: 347.56, w: 26.67 }, // 그룹 121
    { x: 1895.87, y: 384.53, w: 18.99 }, // 그룹 141
    { x: 670.32, y: 400.19, w: 38.9 }, // 그룹 69
    { x: 606.16, y: 413.38, w: 17.85 }, // 그룹 119
    { x: 1906.14, y: 440.95, w: 14.62 }, // 그룹 151
    { x: 1653.09, y: 442.95, w: 14.55 }, // 그룹 140
    { x: 1507.11, y: 441.23, w: 24.18 }, // 그룹 92
    { x: 1128.19, y: 434.58, w: 41.89 }, // 그룹 86
    { x: 712.06, y: 447.21, w: 24.1 }, // 그룹 68
    { x: 567.16, y: 452.38, w: 17.85 }, // 그룹 117
    { x: 624.16, y: 452.38, w: 17.85 }, // 그룹 118
    { x: 137.79, y: 455.73, w: 20.46 }, // 그룹 85
    { x: 12.13, y: 450.51, w: 33.81 }, // 그룹 72
    { x: 1708.8, y: 461.72, w: 20.47 }, // 그룹 136
    { x: 106.54, y: 487.46, w: 18.46 }, // 그룹 84
    { x: 67.86, y: 484.6, w: 26.98 }, // 그룹 73
    { x: 1388.11, y: 487.23, w: 24.18 }, // 그룹 109
    { x: 1510.49, y: 491.74, w: 27.98 }, // 그룹 133
    { x: 1659.8, y: 507.73, w: 20.47 }, // 그룹 135
    { x: 1146.83, y: 510.74, w: 20.53 }, // 그룹 132
    { x: 29.54, y: 514.46, w: 18.46 }, // 그룹 123
    { x: 1341.11, y: 512.23, w: 24.18 }, // 그룹 90
    { x: 1762.64, y: 519.82, w: 15.43 }, // 그룹 137
    { x: 1693.09, y: 526.95, w: 14.55 }, // 그룹 139
    { x: 1450.04, y: 512.77, w: 43.26 }, // 그룹 89
    { x: 1723.11, y: 540.23, w: 24.18 }, // 그룹 138
    { x: 12.86, y: 561.6, w: 26.98 }, // 그룹 124
    { x: 1654.47, y: 562.01, w: 37.56 }, // 그룹 94
    { x: 334.15, y: 572.38, w: 17.85 }, // 그룹 125
    { x: 623.57, y: 577.32, w: 24.92 }, // 그룹 111
    { x: 1693.11, y: 603.23, w: 24.18 }, // 그룹 95
    { x: 343.15, y: 635.38, w: 17.85 }, // 그룹 127
    { x: 1308.4, y: 639.65, w: 25.35 }, // 그룹 131
    { x: 292.84, y: 653.45, w: 33.35 }, // 그룹 71
    { x: 1244.14, y: 659.94, w: 37.02 }, // 그룹 130
    { x: 671.43, y: 673.15, w: 31.08 }, // 그룹 128
    { x: 725.6, y: 687.47, w: 18.56 }, // 그룹 129
    { x: 1578.5, y: 693.74, w: 27.98 }, // 그룹 134
    { x: 1281.9, y: 697.39, w: 25.44 }, // 그룹 88
    { x: 321.37, y: 698.71, w: 27.79 }, // 그룹 70
    { x: 271.15, y: 731.38, w: 17.85 }, // 그룹 126
    { x: 528.37, y: 735.71, w: 27.79 }, // 그룹 101 (같은 자리에 그룹 112 가 하나 더 겹쳐 있어 하나만 넣음)
    { x: 957.37, y: 735.71, w: 27.79 }, // 그룹 113
    { x: 1232.38, y: 747.77, w: 35.79 }, // 그룹 87
    { x: 638.35, y: 762.14, w: 30.47 }, // 그룹 99
    { x: 587.6, y: 784.47, w: 18.56 }, // 그룹 100
    { x: 1712.81, y: 911.8, w: 28.48 }, // 그룹 153
    { x: 1740.91, y: 947.03, w: 30.25 }, // 그룹 102
    { x: 1705.33, y: 995.78, w: 13.33 }, // 그룹 154
    { x: 86.02, y: 1013.56, w: 19.21 }, // 그룹 105
    { x: 34.68, y: 1016.35, w: 25.08 }, // 그룹 104
    { x: 1678.77, y: 1026.09, w: 15.62 }, // 그룹 110
    { x: 1720.85, y: 1022.89, w: 26.29 }, // 그룹 103
    { x: 621.03, y: 1029.57, w: 19.24 }, // 그룹 106
    { x: 1113.19, y: 1021.96, w: 37.11 }, // 그룹 107
    { x: 1042.37, y: 1029.28, w: 24.58 }, // 그룹 108
  ];

  // 끌 때 늘어나기 — 방울 자리는 그대로, 모양만 마우스 쪽으로 길어짐 (멀리 끌수록 길게)
  var STRETCH_POWER = 0.25; // 끈 거리(방울 가로 몇 배인지)에 곱하는 값 (클수록 잘 늘어남)
  var STRETCH_MAX = 0.3; // 늘어남 상한 (0.3 이면 끄는 쪽으로 1.3배 · 옆으로 0.85배)
  var STRETCH_LEAN = 0.5; // 늘어나며 마우스 쪽으로 기우는 정도 (0 이면 가운데에서 양쪽으로만 늘어남)

  // 물방울 렌즈 — 방울 안에 뒤 배경이 확대 · 굴절되어 보임 (모양은 style.css 의 .glass)
  var LENS_MAG = 1.6; // 방울 가운데 확대 배율
  var LENS_EDGE = 0.75; // 방울 둘레 배율 (1 보다 작으면 눌려서 넓게 보임 = 굴절)

  // 배경 물결 (jquery.ripples) : 마우스를 움직이면 지나간 자리에 물결이 퍼지며 한자 배경이 굴절됨 — 크기는 Figma px (1920 기준)
  var RIPPLE_USE = true; // 배경 물 흐름 켜기(true) · 끄기(false)
  var RIPPLE_RESOLUTION = 400; // 물결 계산 해상도 (클수록 매끄럽지만 무거움)
  var RIPPLE_DROP_RADIUS = 0.5; // 기본 물결 크기
  var RIPPLE_PERTURBANCE = 0.0096; // 배경이 굴절되는 정도 (클수록 물 흐름이 잘 보임)
  var RIPPLE_SHARP = 2; // 물결 배경을 이 배수 크기로 그린 뒤 줄여 보여 줌 — jquery.ripples 는 화면 배율을 몰라서 레티나에서 한자가 뿌옇게 보이므로 (1 = 끄기, 클수록 선명하지만 무거움)
  var HOVER_RADIUS = 20; // 마우스를 움직일 때 생기는 물결 크기 (1 · 2장 글자 뒤 물결과 같게)
  var HOVER_STRENGTH = 0.01; // 그 세기 (클수록 진함 · 1 · 2장 물결과 같게)
  var RIPPLE_GAP = 20; // 마우스가 이만큼 움직여야 다음 물결 하나 (연달아 쏟아지지 않게)
  var RIPPLE_WAIT = 0.08; // 물결 하나 뒤 최소 이 시간(초)은 쉼
  var CLICK_RADIUS = 15; // 누르는 순간 생기는 물결 크기
  var CLICK_STRENGTH = 0.08; // 그 세기
  var CALM_AFTER = 1.5; // 마지막 물결 뒤 이 시간(초)이 지나면 물 흐름이 잦아들기 시작
  var CALM_TIME = 2; // 그때부터 이 시간(초)에 걸쳐 굴절이 0 이 되어 배경이 고요해짐

  // 1 · 2장 글자 뒤 잔잔한 물결 : 글자 둘레 아무 자리에서 물결이 하나씩 천천히 퍼짐 (3장이 시작되면 멈춤)
  var INTRO_RIPPLE_EVERY = 0.7; // 물결 하나가 생기는 간격 (초) — 클수록 드문드문
  var INTRO_RIPPLE_RADIUS = 40; // 물결 크기 (Figma px)
  var INTRO_RIPPLE_STRENGTH = 0.03; // 세기 (작을수록 잔잔함)
  var INTRO_RIPPLE_W = 1100; // 물결이 생기는 범위 — 화면 가운데에서 가로 (Figma px, 글자 너비쯤)
  var INTRO_RIPPLE_H = 260; // 세로


  /* ===== 1. 요소 ===== */
  var $stage = $(".stage");
  var $water = $(".water");
  var $bubbles = $(".bubbles");

  /* ===== 2. 시작 순서 (1장 → 2장 → 3장, 시간은 style.css 맨 위) ===== */
  // 수업 외 기능: animationend — 3장 정보가 다 나타난 순간 마우스 반응을 켜려고 씀
  $(".info").on("animationend", function () {
    $stage.addClass("ready");
  });

  /* ===== 3. 배경 물결 (jquery.ripples) ===== */
  var rippleOn = false;
  var lastRipple = { x: -9999, y: -9999, t: 0 };
  var waveAge = 0; // 마지막 물결 뒤 지난 시간(초)
  var calming = false; // 잦아드는 중인지
  var calmTime = 0;
  if (RIPPLE_USE) {
    // 물결 층을 RIPPLE_SHARP 배 크기로 키우고 그만큼 줄여 제자리에 보여 줌 → 그림판 픽셀이 늘어 선명해짐
    $water.css({
      width: RIPPLE_SHARP * 100 + "%",
      height: RIPPLE_SHARP * 100 + "%",
      transform: "scale(" + 1 / RIPPLE_SHARP + ")",
      transformOrigin: "0 0",
    });
    try {
      $water.ripples({
        resolution: RIPPLE_RESOLUTION,
        dropRadius: RIPPLE_DROP_RADIUS,
        perturbance: RIPPLE_PERTURBANCE,
        interactive: false,
      });
      rippleOn = true;
    } catch (error) {
      console.log("이 브라우저에서는 WebGL 물결 효과를 쓸 수 없어 물결 없이 표시합니다.", error);
    }
  }

  // x · y : 화면 px, radius : Figma px
  function waterDrop(x, y, radius, strength) {
    if (rippleOn) {
      // 물결 층이 RIPPLE_SHARP 배 크기라 자리 · 크기도 그만큼 곱함
      $water.ripples("drop", x * RIPPLE_SHARP, y * RIPPLE_SHARP, ((radius * $stage.width()) / BASE_W) * RIPPLE_SHARP, strength);
      waveAge = 0;
      if (!calming) {
        calming = true;
        requestAnimationFrame(function (now) {
          calmTime = now;
          requestAnimationFrame(calmWater);
        });
      }
    }
  }

  // 수업 외 기능: requestAnimationFrame — 물결이 생긴 뒤 잦아드는 동안만 매 프레임 굴절을 조금씩 줄임
  function calmWater(now) {
    waveAge = waveAge + (now - calmTime) / 1000;
    calmTime = now;
    var calm = Math.min(1, Math.max(0, (waveAge - CALM_AFTER) / CALM_TIME));
    $water.ripples("set", "perturbance", RIPPLE_PERTURBANCE * (1 - calm));
    if (calm < 1) {
      requestAnimationFrame(calmWater);
    } else {
      calming = false;
    }
  }

  $(document).on("mousemove", function (e) {
    var offset = $stage.offset();
    var x = e.pageX - offset.left;
    var y = e.pageY - offset.top;
    var dx = x - lastRipple.x;
    var dy = y - lastRipple.y;
    var gap = (RIPPLE_GAP * $stage.width()) / BASE_W;
    // 수업 외 기능: e.timeStamp — 이벤트가 일어난 시각(ms), 물결 사이 쉬는 시간 계산용
    if ($stage.hasClass("ready") && e.timeStamp - lastRipple.t > RIPPLE_WAIT * 1000 && Math.sqrt(dx * dx + dy * dy) > gap) {
      waterDrop(x, y, HOVER_RADIUS, HOVER_STRENGTH);
      lastRipple = { x: x, y: y, t: e.timeStamp };
    }
  });

  // 1 · 2장 : 글자 뒤 (화면 가운데) 에 잔잔한 물결을 하나씩 떨어뜨림
  var introRipple = setInterval(function () {
    var k = $stage.width() / BASE_W;
    // 수업 외 기능: Math.random — 물결이 생기는 자리를 매번 다르게
    var x = $stage.width() / 2 + (Math.random() - 0.5) * INTRO_RIPPLE_W * k;
    var y = $stage.height() / 2 + (Math.random() - 0.5) * INTRO_RIPPLE_H * k;
    waterDrop(x, y, INTRO_RIPPLE_RADIUS, INTRO_RIPPLE_STRENGTH);
  }, INTRO_RIPPLE_EVERY * 1000);

  // 1 · 2장 덮개가 다 사라지면 (= 3장 시작) 글자 뒤 물결을 멈춤
  $(".ov12").on("animationend", function () {
    clearInterval(introRipple);
  });

  /* ===== 4. 새 방울 (꿀렁 움직임만) ===== */
  var held = null; // 잡고 있는 방울
  var grab = { x: 0, y: 0 }; // 누른 자리 (화면 px)

  // 방울을 x · y (스테이지 %, 왼쪽 위) 에 두고, 렌즈 속 배경도 그 자리에 맞춤
  function placeBubble($b, x, y) {
    var W = $stage.width();
    var H = $stage.height();
    var gw = $b.width();
    var gh = $b.height();
    var cx = (x * W) / 100 + gw / 2; // 방울 가운데 (화면 px)
    var cy = (y * H) / 100 + gh / 2;
    var cover = Math.max(W / BASE_W, H / BASE_H); // 배경 그림(1920 × 1080)이 화면을 꽉 채우는 배율
    var mags = { lens: LENS_MAG, edge: LENS_EDGE };
    var inset = { lens: 0, edge: 0 }; // 3장 방울은 확대 칸이 방울 전체 (style.css 의 .bubble .glass::before)
    var view = {};
    for (var m in mags) { // 수업 외 기능: for...in — 가운데 · 둘레 배율을 하나씩 돌려고 씀
      var k = mags[m];
      view["--" + m + "-size"] = BASE_W * cover * k + "px " + BASE_H * cover * k + "px";
      view["--" + m + "-pos"] =
        gw * (0.5 - inset[m]) + ((W - BASE_W * cover) / 2 - cx) * k + "px " +
        (gh * (0.5 - inset[m]) + ((H - BASE_H * cover) / 2 - cy) * k) + "px";
    }
    $b.find(".glass").css(view); // 수업 외 기능: CSS 변수를 jQuery .css로 바꾸기 — 확대한 배경의 크기 · 위치를 넘겨 줌
    $b.data("x", x).data("y", y).css({ left: x + "%", top: y + "%" });
  }

  // 꿀렁 한 번 (이미 꿀렁이는 중이면 다시 시작하지 않음)
  function wobble($b) {
    $b.find(".jelly").addClass("wobble");
  }

  // 마우스 쪽으로 늘어나기 (dx · dy : 누른 자리에서 마우스까지 px)
  function stretch(dx, dy) {
    var s = Math.min(STRETCH_MAX, (Math.sqrt(dx * dx + dy * dy) / held.width()) * STRETCH_POWER);
    var turn = (Math.atan2(dy, dx) * 180) / Math.PI;
    // 마우스 방향으로 돌려 놓고 → 그쪽으로 조금 밀고 · 1 + s 배 길게 · 옆으로 1 - s × 0.5 배 → 다시 돌려 놓음
    held.find(".stretch").css(
      "transform",
      "rotate(" + turn + "deg) translateX(" + s * STRETCH_LEAN * 100 + "%) scale(" + (1 + s) + ", " + (1 - s * 0.5) + ") rotate(" + -turn + "deg)"
    );
  }

  if (ENABLE_MERGE) {
    $stage.addClass("merge");
    startMerge();
  } else {
    for (var i = 0; i < BUBBLES.length; i++) {
      var b = BUBBLES[i];
      var $b = $(
        "<div class='bubble'>" +
          "<div class='shadow drop-shadow'></div>" + // 그림자는 꿀렁 · 늘어남 밖에 두어 제자리에 그대로
          "<div class='stretch'><div class='jelly'>" +
          "<div class='glass'></div>" +
          "<img class='body' src='./assets/drops/drop1.svg' alt='' />" +
          "<div class='shine'></div>" +
          "</div></div></div>"
      );
      $b.css({
        width: (b.w / BASE_W) * 100 + "vw",
        height: (b.w / BASE_W) * 100 + "vw",
      });
      $bubbles.append($b);
      placeBubble($b, (b.x / BASE_W) * 100, ((b.y + BUBBLES_DOWN) / BASE_H) * 100);
    }

    // 창 크기가 바뀌면 렌즈 속 배경 다시 맞추기
    $(window).on("resize", function () {
      $(".bubble").each(function () {
        placeBubble($(this), $(this).data("x"), $(this).data("y"));
      });
    });

    // 마우스를 올리면 꿀렁 한 번
    $bubbles.on("mouseenter", ".bubble", function () {
      $stage.addClass("can-grab");
      if (!held) {
        wobble($(this));
      }
    });

    $bubbles.on("mouseleave", ".bubble", function () {
      $stage.removeClass("can-grab");
    });

    $bubbles.on("animationend", ".jelly", function () {
      $(this).removeClass("wobble");
    });

    // 누르기 : 물결 + 방울이면 잡기
    $stage.on("mousedown", function (e) {
      e.preventDefault();
      var offset = $stage.offset();
      var x = e.pageX - offset.left;
      var y = e.pageY - offset.top;
      waterDrop(x, y, CLICK_RADIUS, CLICK_STRENGTH);
      var $hit = $(e.target).closest(".bubble");
      if ($hit.length > 0) {
        held = $hit.addClass("held");
        grab = { x: x, y: y };
        $stage.addClass("grabbing");
      }
    });

    // 끌기 : 방울은 그 자리에 있고, 모양만 마우스 쪽으로 살짝 늦게 늘어남 (style.css 의 --t-follow · --ease-follow)
    $(document).on("mousemove", function (e) {
      if (held) {
        var offset = $stage.offset();
        stretch(e.pageX - offset.left - grab.x, e.pageY - offset.top - grab.y);
      }
    });

    // 놓기 : 출렁이며 제 모양으로 (style.css 의 --t-return)
    $(document).on("mouseup", function () {
      if (held) {
        held.removeClass("held");
        held.find(".stretch").css("transform", "");
        wobble(held);
        held = null;
        $stage.removeClass("grabbing");
      }
    });
  }

  /* ===== 5. 예전 방울 (ENABLE_MERGE = true 일 때만) — 합치기 · 분리 · 모이기/퍼지기 · 뭉치기 · goo ===== */
  function startMerge() {
    /* ===== 0. 닿았을 때 서로 잇기 설정 ===== */

    var SPOT = { water: [0, 0, 0.95] }; // 목이 이어지는 자리 (기준 원 중심에서 x · y 비율, 굵기 비율)

    var CHANGE_TIME = 0.6; // 닿은 뒤 목이 다 굵어지기까지 걸리는 시간(초)
    var MERGE_HOLD = 1.15; // 붙은 두 방울 거리가 "붙어 있을 때 거리 × 이 값"까지는 목이 다 굵은 채로 유지
    var MERGE_LET_GO = 0.35; //  그보다 (× 이 값만큼) 더 벌어지면 목이 가장 가늘어짐 (NECK_STRETCH 에서 끊어짐)
    var FLOW_START = 0.35; // 가장 가늘 때 목의 굵기 (색 자리 크기의 비율) → 다 이어지면 1

    // 그림자 그림 (assets/drops/drop1 · drop2-shadow) — 크기는 방울 가로 대비, x · y 는 방울 중심이 놓이는 자리 (그림 가로 · 세로 비율)
    var SHADOW = {
      1: { w: 177 / 198, h: 277 / 198, x: 88.65 / 177, y: 23.1 / 277 },
      2: { w: 177 / 191, h: 258 / 191, x: 88.65 / 177, y: 23.1 / 258 },
    };

    /* ===== 1. 직접 조정하기 좋은 값 ===== */

    // goo 필터 (방울끼리 녹아 붙는 효과) — 값이 클수록 멀리서도 이어지지만 무거워짐
    var RIM_BLUR = 8; // 흰 테두리 흐림 (8 ~ 12)
    var INNER_BLUR = 9; // 안쪽 색 흐림 — 클수록 넓게 녹아 하나가 됨 (6 ~ 12)
    var GOO_MATRIX = "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"; // 마지막 두 수 : 가장자리 또렷함 · 두께 (-10 이면 원래 테두리 자리 그대로)
    var GOO_AREA = 1.3; // 흐리게 할 범위 : 가까이 있거나 붙은 방울 둘레 (기준 원 반지름 × 이 값) — 방울 전체가 녹아 붙도록 넉넉히

    // 방울 개수
    var MAX_DROPS = 48; // 분리해도 이 개수를 넘지 않음

    // 방울 무게 — 클수록 무겁게 (끌려오고 · 밀려나고 · 따라오고 · 떠다니는 움직임이 모두 이 배만큼 느려짐)
    var WEIGHT = 1.3;

    // 모이기 (물 위 드래그 중)
    var GATHER_RADIUS = 450; // 커서에서 이 거리(Figma px) 안의 방울만 끌려옴
    var GATHER_POWER = 650; // 끌려오는 세기 (가까울수록 셈)
    var GATHER_SPEED_BONUS = 0.6; // 드래그가 빠르면 최대 이 비율만큼 더 세게
    var DRAG_FAST = 50; // 한 번에 이만큼(Figma px) 움직이면 "가장 빠른 드래그"
    var FOLLOW = 9; // 잡은 방울이 마우스를 따라가는 빠르기 (클수록 바짝 붙어 따라옴)
    var CLICK_SLOP = 6; // 누른 뒤 이만큼(Figma px)도 안 움직였으면 "클릭"으로 봄 (모이기 · 퍼지기 없음)

    // 퍼지기 (놓는 순간)
    var SPREAD_RADIUS = 460; // 커서에서 이 거리 안의 방울이 밀려남
    var SPREAD_POWER = 520; // 밀려나는 세기 (가까울수록 셈)

    // 움직임의 감속 · 복귀
    var FRICTION = 2.2; // 마찰 (클수록 빨리 멈춤)
    var MAX_SPEED = 700; // 방울 최대 속도 (튀지 않게)
    var HOME_PULL = 0.5; // 원래 자리로 아주 천천히 돌아가려는 힘 (0이면 놓은 자리에 머묾)
    var WALL_PULL = 6; // 방울 중심이 화면 밖으로 나가면 안쪽으로 되돌리는 힘
    var MAX_DT = 0.05; // 한 프레임 시간 상한(초) — 탭을 다녀와도 폭주하지 않게

    // 평소 떠다님 (예전 CSS floatA~C · slideA~D 와 같은 크기)
    var FLOAT_MOVE = 13.2; // 떠다니는 거리 (Figma px)
    var FLOAT_TURN = 2.2; // 기우는 각도 (도)
    var FLOAT_SIZE = 0.022; // 커졌다 작아지는 비율
    var FLOAT_SPEED = 0.5; // 빠르기 (작을수록 느림)

    // 녹아 붙기 (합체) — 방울끼리 고무줄처럼 이어지는 힘 (7번)
    var BOUNCE = 0.7; // 튕기는 정도 (0 = 안 튕기고 멈춤, 1 = 부딪친 빠르기 그대로 튕김) — 19번 · 물방울이라 살짝만
    var SOFT_PUSH = 0.25; // 겹친 거리 중 한 프레임에 떼어 놓는 비율 (작을수록 말랑하게 살짝 눌렸다 떨어짐)
    var BUMP_SPEED = 80; // 이보다 빠르게 부딪치면 둘 다 젤리처럼 꿀렁 (물방울 느낌) — 세게 부딪칠수록 크게 꿀렁 (이 빠르기일 때 JIGGLE_SIZE 만큼)
    var BUMP_MAX = 2.5; // 아주 세게 부딪쳐도 꿀렁임은 JIGGLE_SIZE × 이 값까지만
    var JIGGLE_SIZE = 0.1; // 꿀렁일 때 부딪친 쪽으로 눌리는 비율 (눌린 만큼 옆으로 퍼짐)
    var JIGGLE_TIME = 0.9; // 꿀렁임이 잦아드는 시간(초)
    var JIGGLE_COUNT = 2; // 그동안 눌렸다 늘어났다 하는 횟수
    var FUSE_REST = 0.8; // 붙어 있을 때 기준 원 중심 거리 = 반지름 합 × 이 값 (1보다 작을수록 깊이 겹침)
    var LINK_POWER = 5; // 붙은 방울끼리 그 거리로 돌아가려는 힘 (클수록 같이 흐르고, 작을수록 잘 떨어짐)
    var LINK_DAMP = 3; // 붙은 방울끼리 흔들림을 줄이는 힘 (잡고 끄는 동안은 안 씀)
    var LINK_WOBBLE = 0.12; // 붙은 덩어리가 숨 쉬듯 출렁이는 정도 (붙은 거리의 비율)
    var WOBBLE_SPEED = 2.2; // 출렁이는 빠르기
    var REJOIN_RANGE = 0.35; // 나뉜 조각이 원래 방울과 이만큼 가까워지면 녹아 하나로 돌아감
    var PULSE_TIME = 0.7; // 붙는 순간 "꿀꺽" 출렁이는 시간(초)
    var PULSE_SIZE = 0.08; // 그때 커지는 비율

    // 붙어 있는 동안 (모양은 바꾸지 않고 거리 · 자리만)
    var MERGE_TIME = 4; // 뭉치기 : 붙은 뒤 이 시간(초)에 걸쳐 두 방울이 천천히 가까워짐
    var MERGE_TIGHT = 0.7; //  다 뭉쳤을 때의 거리 = 처음 붙은 거리 × 이 값
    var MERGE_STAY = 0.9; // 붙어 있는 동안 "원래 자리로 돌아가는 힘"을 이 비율만큼 줄임 (덩어리가 그 자리에 머무름)
    var MERGE_FADE = 1.5; // 붙고 떨어질 때 위 머무름이 켜지고 꺼지는 빠르기

    // 방울 사이의 목 (10번)
    var NECK_STRETCH = 1.7; // 기준 원 중심 거리가 반지름 합 × 이 값보다 멀어지면 목이 끊어지고 방울도 떨어짐
    var NECK_SPREAD = 0.55; // 목의 굵기 (0 ~ 1, 클수록 두꺼움)
    var NECK_HANDLE = 2.4; // 목 곡선의 부드러움 (클수록 둥글게 휨)

    // 분리 (더블클릭)
    var DROP_SIZE = 0.55; // 방울 전체 크기 (원래 그림 크기 × 이 값 — 0.5 ~ 0.6 이면 40 ~ 50% 줄어듦)
    var SPLIT_SCALE = 0.75; // 혼자인 방울을 나누면 각각 이 배율로 작아짐
    var MIN_SPLIT_SCALE = 0.45; // 이보다 작아질 방울은 더 이상 나뉘지 않음 (DROP_SIZE 크기를 1 로 보았을 때)
    var SPLIT_PUSH = 420; // 분리될 때 서로 반대로 밀려나는 속도


    var SPLIT_COOLDOWN = 1.4; // 분리 직후 이 시간(초) 동안은 서로 끌어당기지 않음 (목만 늘어나다 끊어짐)

    // 그 밖
    var HIT_RATIO = 1.2; // 방울 클릭 판정 = 기준 원 반지름 × 이 값
    var FRAME_W = 1512; // Figma 프레임 크기
    var FRAME_H = 982;
    var LAYERS = ["rim", "water"]; // goo 층 (아래 → 위)

    /* ===== 2. 요소 · 화면 배율 ===== */
    var $glass = $(".glass-layer");
    var $shadow = $(".shadow-layer");
    var bgSize = { w: 1, h: 1 };
    $("<img>")
      .on("load", function () {
        bgSize = { w: this.naturalWidth, h: this.naturalHeight }; // 수업 외 기능: naturalWidth · naturalHeight — 배경 그림 원래 크기 (확대 위치 계산용)
      })
      .attr("src", "./assets/bg-hanja.png");
    var U = 1; // 화면 px / Figma px (= 화면 너비 / 1512)
    var FW = FRAME_W; // 화면 전체 크기를 Figma px 로 잰 값 (가로는 항상 1512)
    var FH = FRAME_H; // 세로는 화면 비율에 따라 달라짐

    $("#goo-rim feGaussianBlur").attr("stdDeviation", RIM_BLUR);
    $("#goo-inner feGaussianBlur").attr("stdDeviation", INNER_BLUR);
    $(".drops feColorMatrix").attr("values", GOO_MATRIX);

    function updateScale() {
      U = $(window).width() / FRAME_W;
      FH = $(window).height() / U;
      $stage.css("--u", U + "px"); // 수업 외 기능: CSS 변수를 jQuery .css로 바꾸기 — Safari 에서 SVG 안 calc() 크기가 바로 반영되도록
      $stage.css("--vw", $(window).width() / 100 + "px"); // 수업 외 기능: CSS 변수를 jQuery .css로 바꾸기 — 글자 크기용 vw 도 같은 이유
      $(".drops").attr("viewBox", "0 0 " + FW + " " + FH);
    }
    updateScale();
    $(window).on("resize", updateScale);

    /* ===== 3. 방울 상태 만들기 ===== */
    var drops = [];
    var links = [];

    var $active = {};
    for (var n = 0; n < LAYERS.length; n++) {
      $active[LAYERS[n]] = $(".goo-" + LAYERS[n] + " .active");
    }

    function partsOf(name) {
      var parts = {};
      for (var k = 0; k < LAYERS.length; k++) {
        parts[LAYERS[k]] = $(".goo-" + LAYERS[k] + " .part[data-drop='" + name + "']");
      }
      parts.shine = $(".shine .part[data-drop='" + name + "']");
      return parts;
    }

    function withCopies(parts) {
      for (var k = 0; k < LAYERS.length; k++) {
        var $copy = parts[LAYERS[k]].clone();
        $copy.attr("display", "none");
        $active[LAYERS[k]].append($copy);
        parts[LAYERS[k]] = parts[LAYERS[k]].add($copy);
      }
      return parts;
    }

    $(".goo-rim .part").each(function () {
      var $el = $(this);
      var w = $el.data("w");
      var h = $el.data("h");
      var cores = [];
      var list = $el.data("cores").split(" ");
      for (var i = 0; i < list.length; i++) {
        var c = list[i].split(",");
        cores.push({ x: Number(c[0]), y: Number(c[1]), r: Number(c[2]) });
      }
      drops.push({
        parts: withCopies(partsOf($el.data("drop"))),
        spots: SPOT,
        homeX: $el.data("x") + w / 2,
        homeY: $el.data("y") + h / 2,
        cores: cores,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        scale: DROP_SIZE,
        targetScale: DROP_SIZE,
        parent: null,
        cooldown: 0, // 남은 "끌어당기지 않음" 시간
        dying: false,
        phase: drops.length * 1.7,
        fx: 0,
        fy: 0,
        pulse: 0, // 남은 "꿀꺽" 시간
        jiggle: 0,
        jiggleSize: 0,
        jiggleTurn: 0,
        merged: 0,
        active: false,
      });
    });

    function centerX(d) {
      return (d.homeX * FW) / FRAME_W + d.x;
    }
    function centerY(d) {
      return (d.homeY * FH) / FRAME_H + d.y;
    }

    function coreNow(d, c) {
      return {
        x: centerX(d) + d.fx + (c.x - d.homeX) * d.scale,
        y: centerY(d) + d.fy + (c.y - d.homeY) * d.scale,
        r: c.r * d.scale,
      };
    }

    function findDrop(px, py) {
      var found = null;
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        for (var k = 0; k < d.cores.length && !d.dying; k++) {
          var c = coreNow(d, d.cores[k]);
          var dx = px - c.x;
          var dy = py - c.y;
          if (Math.sqrt(dx * dx + dy * dy) <= c.r * HIT_RATIO) {
            found = d;
          }
        }
      }
      return found;
    }

    /* ===== 4. 마우스 ===== */
    var mouse = { x: 0, y: 0, down: false, moved: 0, speed: 0 };
    var held = null;
    var grabDX = 0;
    var grabDY = 0;

    function framePoint(e) {
      var offset = $stage.offset();
      return { x: (e.pageX - offset.left) / U, y: (e.pageY - offset.top) / U };
    }

    $stage.on("mousedown", function (e) {
      e.preventDefault();
      var p = framePoint(e);
      mouse.down = true;
      mouse.moved = 0;
      mouse.x = p.x;
      mouse.y = p.y;
      held = findDrop(p.x, p.y);
      waterDrop(p.x * U, p.y * U, CLICK_RADIUS, CLICK_STRENGTH);
      if (held) {
        grabDX = p.x - centerX(held);
        grabDY = p.y - centerY(held);
        $stage.addClass("grabbing");
      }
    });

    $(document).on("mousemove", function (e) {
      var p = framePoint(e);
      var dx = p.x - mouse.x;
      var dy = p.y - mouse.y;
      var dist = Math.sqrt(dx * dx + dy * dy);

      if (mouse.down) {
        mouse.moved = mouse.moved + dist;
        mouse.speed = mouse.speed * 0.7 + dist * 0.3;
      } else if (findDrop(p.x, p.y)) {
        $stage.addClass("can-grab");
      } else {
        $stage.removeClass("can-grab");
      }

      mouse.x = p.x;
      mouse.y = p.y;
    });

    $(document).on("mouseup", function () {
      if (mouse.down) {
        mouse.down = false;
        if (mouse.moved > CLICK_SLOP && !held) {
          spread(mouse.x, mouse.y);
        }
        held = null;
        $stage.removeClass("grabbing");
      }
    });

    $stage.on("dblclick", function (e) {
      var p = framePoint(e);
      var d = findDrop(p.x, p.y);
      if (d) {
        var group = clusterOf(d);
        if (group.length > 1) {
          splitCluster(group);
        } else {
          split(d, Math.random() * Math.PI * 2); // 수업 외 기능: Math.random — 나뉘는 방향을 매번 다르게
        }
      }
    });

    /* ===== 5. 퍼지기 (놓는 순간) ===== */
    function spread(px, py) {
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        if (!d.dying && d !== held) {
          var dx = centerX(d) - px;
          var dy = centerY(d) - py;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < SPREAD_RADIUS) {
            if (dist < 1) {
              dx = 1;
              dy = 0;
              dist = 1;
            }
            var power = (SPREAD_POWER / WEIGHT) * (1 - dist / SPREAD_RADIUS);
            d.vx = d.vx + (dx / dist) * power;
            d.vy = d.vy + (dy / dist) * power;
          }
        }
      }
    }

    /* ===== 6. 붙은 방울 목록 다루기 ===== */

    function linkOf(a, b) {
      for (var i = 0; i < links.length; i++) {
        if ((links[i].a === a && links[i].b === b) || (links[i].a === b && links[i].b === a)) {
          return links[i];
        }
      }
      return null;
    }

    function clusterOf(d) {
      var group = [d];
      for (var i = 0; i < group.length; i++) {
        for (var k = 0; k < links.length; k++) {
          var other = null;
          if (links[k].a === group[i]) other = links[k].b;
          if (links[k].b === group[i]) other = links[k].a;
          if (other && group.indexOf(other) === -1) {
            group.push(other);
          }
        }
      }
      return group;
    }

    function family(a, b) {
      return a.parent === b || b.parent === a;
    }

    function closestCores(a, b) {
      var best = null;
      var same = family(a, b);
      for (var p = 0; p < a.cores.length; p++) {
        for (var q = 0; q < b.cores.length; q++) {
          if (same && p !== q) continue; // 수업 외 기능: continue — 같은 자리의 원이 아니면 건너뜀
          var ca = coreNow(a, a.cores[p]);
          var cb = coreNow(b, b.cores[q]);
          var dx = cb.x - ca.x;
          var dy = cb.y - ca.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          var gap = dist - ca.r - cb.r;
          if (best === null || gap < best.gap) {
            best = { a: ca, b: cb, dx: dx, dy: dy, dist: dist, gap: gap };
          }
        }
      }
      return best;
    }

    /* ===== 7. 녹아 붙기 (합체) ===== */

    function pushPair(a, b, nx, ny, power, dt) {
      if (a !== held) {
        a.vx = a.vx + nx * power * dt;
        a.vy = a.vy + ny * power * dt;
      }
      if (b !== held) {
        b.vx = b.vx - nx * power * dt;
        b.vy = b.vy - ny * power * dt;
      }
    }

    /* ===== 19. 공처럼 튕기기 ===== */
    function bounce(a, b, nx, ny, overlap) {
      var aFree = a !== held;
      var bFree = b !== held;
      var share = aFree && bFree ? 0.5 : 1;
      var push = 0;
      var closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (closing < 0) {
        push = -(1 + BOUNCE) * closing * share;
        if (closing < -BUMP_SPEED) {
          a.jiggle = JIGGLE_TIME;
          b.jiggle = JIGGLE_TIME;
          a.jiggleSize = JIGGLE_SIZE * Math.min(BUMP_MAX, -closing / BUMP_SPEED);
          b.jiggleSize = a.jiggleSize;
          a.jiggleTurn = (Math.atan2(ny, nx) * 180) / Math.PI;
          b.jiggleTurn = a.jiggleTurn;
        }
      }
      overlap = overlap * SOFT_PUSH;
      if (aFree) {
        a.x = a.x - nx * overlap * share;
        a.y = a.y - ny * overlap * share;
        a.vx = a.vx - nx * push;
        a.vy = a.vy - ny * push;
      }
      if (bFree) {
        b.x = b.x + nx * overlap * share;
        b.y = b.y + ny * overlap * share;
        b.vx = b.vx + nx * push;
        b.vy = b.vy + ny * push;
      }
    }

    function stickDrops(dt, time) {
      for (var i = 0; i < drops.length; i++) {
        for (var j = i + 1; j < drops.length; j++) {
          var a = drops[i];
          var b = drops[j];
          if (!a.dying && !b.dying) {
            var c = closestCores(a, b);
            var sum = c.a.r + c.b.r;
            var dist = Math.max(c.dist, 1);
            var nx = c.dx / dist;
            var ny = c.dy / dist;
            var related = family(a, b);
            var cooling = a.cooldown > 0 || b.cooldown > 0;
            var link = linkOf(a, b);

            if (!link && !related && c.gap < 0) {
              bounce(a, b, nx, ny, -c.gap);
            } else if (link && c.dist >= sum * NECK_STRETCH) {
              links.splice(links.indexOf(link), 1);
            } else if (link && !cooling) {
              link.age = link.age + dt;
              var tight = 1 - (1 - MERGE_TIGHT) * Math.min(1, link.age / MERGE_TIME);
              var rest = related ? 0 : sum * FUSE_REST * tight * (1 + LINK_WOBBLE * Math.sin(time * WOBBLE_SPEED + link.phase));
              var power = LINK_POWER * (dist - rest);
              if (a !== held && b !== held) {
                power = power + LINK_DAMP * ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny);
              }
              pushPair(a, b, nx, ny, power, dt);

              if (related && !mouse.down && dist < sum * REJOIN_RANGE) {
                var child = a.parent === b ? a : b;
                var parent = child.parent;
                child.dying = true;
                parent.targetScale = Math.min(DROP_SIZE, Math.sqrt(parent.targetScale * parent.targetScale + child.targetScale * child.targetScale));
                parent.pulse = PULSE_TIME;
              }
            }
          }
        }
      }
    }

    /* ===== 8. 분리 (더블클릭) ===== */

    function splitCluster(group) {
      var mx = 0;
      var my = 0;
      for (var i = 0; i < group.length; i++) {
        mx = mx + centerX(group[i]) / group.length;
        my = my + centerY(group[i]) / group.length;
      }
      for (var k = 0; k < group.length; k++) {
        var d = group[k];
        var dx = centerX(d) - mx;
        var dy = centerY(d) - my;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 1) {
          dx = Math.cos(k);
          dy = Math.sin(k);
          dist = 1;
        }
        d.vx = d.vx + (dx / dist) * SPLIT_PUSH;
        d.vy = d.vy + (dy / dist) * SPLIT_PUSH;
        d.cooldown = SPLIT_COOLDOWN;
      }
      for (var n = 0; n < links.length; n++) {
        var l = links[n];
        if (group.indexOf(l.a) !== -1 && group.indexOf(l.b) !== -1) {
          var c = closestCores(l.a, l.b);
          var len = Math.max(c.dist, 1);
          l.a.vx = l.a.vx - (c.dx / len) * SPLIT_PUSH * 0.5;
          l.a.vy = l.a.vy - (c.dy / len) * SPLIT_PUSH * 0.5;
          l.b.vx = l.b.vx + (c.dx / len) * SPLIT_PUSH * 0.5;
          l.b.vy = l.b.vy + (c.dy / len) * SPLIT_PUSH * 0.5;
        }
      }
    }

    function split(d, angle) {
      var newScale = d.targetScale * SPLIT_SCALE;
      if (d.dying || drops.length >= MAX_DROPS || newScale < MIN_SPLIT_SCALE * DROP_SIZE) {
        return;
      }

      var copy = {};
      for (var key in d.parts) { // 수업 외 기능: for...in — 조각 이름(rim, water, shine)을 하나씩 돌려고 씀
        copy[key] = d.parts[key].first().clone();
        copy[key].appendTo(d.parts[key].first().parent());
      }

      var pushX = Math.cos(angle) * SPLIT_PUSH;
      var pushY = Math.sin(angle) * SPLIT_PUSH;

      var piece = {
        parts: withCopies(copy),
        spots: d.spots,
        homeX: d.homeX,
        homeY: d.homeY,
        cores: d.cores,
        x: d.x,
        y: d.y,
        vx: d.vx + pushX,
        vy: d.vy + pushY,
        scale: d.scale,
        targetScale: newScale,
        parent: d,
        cooldown: SPLIT_COOLDOWN,
        dying: false,
        phase: d.phase,
        fx: d.fx,
        fy: d.fy,
        pulse: 0,
        jiggle: 0,
        jiggleSize: 0,
        jiggleTurn: 0,
        merged: d.merged,
        active: false,
      };
      drops.push(piece);
      links.push({ a: d, b: piece, phase: 0, age: 0, show: 1 });

      d.vx = d.vx - pushX;
      d.vy = d.vy - pushY;
      d.targetScale = newScale;
      d.cooldown = SPLIT_COOLDOWN;
    }

    /* ===== 9. 필터 칸 고르기 ===== */
    function gooDrops(dt) {
      var area = null;
      for (var i = 0; i < drops.length; i++) {
        var d = drops[i];
        var near = d.dying;
        var linked = false;
        for (var j = 0; j < drops.length; j++) {
          var e = drops[j];
          if (e !== d && !e.dying && !d.dying && linkOf(d, e)) {
            near = true;
            linked = true;
          }
        }
        if (near && !d.dying) {
          area = gooArea(area, coreNow(d, d.cores[0]));
        }
        d.merged = d.merged + ((linked ? 1 : 0) - d.merged) * Math.min(1, MERGE_FADE * dt);

        setActive(d, near);
      }

      if (area === null) {
        area = { x1: 0, y1: 0, x2: 0, y2: 0 };
      }
      $("#goo-rim, #goo-inner").attr({ x: area.x1, y: area.y1, width: area.x2 - area.x1, height: area.y2 - area.y1 });
    }

    function gooArea(area, c) {
      var half = c.r * GOO_AREA;
      if (area === null) {
        return { x1: c.x - half, y1: c.y - half, x2: c.x + half, y2: c.y + half };
      }
      return {
        x1: Math.min(area.x1, c.x - half),
        y1: Math.min(area.y1, c.y - half),
        x2: Math.max(area.x2, c.x + half),
        y2: Math.max(area.y2, c.y + half),
      };
    }

    function setActive(d, on) {
      if (d.active !== on) {
        d.active = on;
        for (var k = 0; k < LAYERS.length; k++) {
          d.parts[LAYERS[k]].last().attr("display", on ? "inline" : "none");
        }
      }
    }

    /* ===== 10. 매 프레임 움직임 ===== */

    function moveDrop(d, dt) {
      var cx = centerX(d);
      var cy = centerY(d);

      if (d.dying) {
        var k = Math.min(1, 6 * dt);
        d.x = d.x + (centerX(d.parent) - cx) * k;
        d.y = d.y + (centerY(d.parent) - cy) * k;
        d.scale = d.scale + (0 - d.scale) * Math.min(1, 3 * dt);
        return;
      }

      if (d === held) {
        var f = Math.min(1, (FOLLOW / WEIGHT) * dt);
        var nx = d.x + (mouse.x - grabDX - cx) * f;
        var ny = d.y + (mouse.y - grabDY - cy) * f;
        if (dt > 0) {
          d.vx = (nx - d.x) / dt;
          d.vy = (ny - d.y) / dt;
        }
        d.x = nx;
        d.y = ny;
      } else {
        var home = HOME_PULL * (1 - MERGE_STAY * d.merged);
        var ax = -d.x * home;
        var ay = -d.y * home;

        if (mouse.down && !held && mouse.moved > CLICK_SLOP) {
          var power = (GATHER_POWER / WEIGHT) * (1 + Math.min(1, mouse.speed / DRAG_FAST) * GATHER_SPEED_BONUS);
          var gx = mouse.x - cx;
          var gy = mouse.y - cy;
          var gd = Math.sqrt(gx * gx + gy * gy);
          if (gd > 1 && gd < GATHER_RADIUS) {
            var pull = power * (1 - gd / GATHER_RADIUS);
            ax = ax + (gx / gd) * pull;
            ay = ay + (gy / gd) * pull;
          }
        }

        if (cx < 0) ax = ax - cx * WALL_PULL;
        if (cx > FW) ax = ax - (cx - FW) * WALL_PULL;
        if (cy < 0) ay = ay - cy * WALL_PULL;
        if (cy > FH) ay = ay - (cy - FH) * WALL_PULL;

        d.vx = d.vx + ax * dt;
        d.vy = d.vy + ay * dt;

        d.vx = d.vx * (1 - FRICTION * dt);
        d.vy = d.vy * (1 - FRICTION * dt);

        var sp = Math.sqrt(d.vx * d.vx + d.vy * d.vy);
        if (sp > MAX_SPEED / WEIGHT) {
          d.vx = (d.vx / sp) * (MAX_SPEED / WEIGHT);
          d.vy = (d.vy / sp) * (MAX_SPEED / WEIGHT);
        }

        d.x = d.x + d.vx * dt;
        d.y = d.y + d.vy * dt;
      }

      d.scale = d.scale + (d.targetScale - d.scale) * Math.min(1, 4 * dt);
      d.cooldown = d.cooldown - dt;
      d.pulse = Math.max(0, d.pulse - dt);
      d.jiggle = Math.max(0, d.jiggle - dt);
    }

    /* ===== 11. 목 모양 계산 ===== */
    // 수업 외 기능: SVG path 의 d 문자열 (M 이동, C 곡선, L 직선, Z 닫기) — 목 모양을 JS로 그리려고 씀

    function polar(c, angle, r) {
      return { x: c.x + Math.cos(angle) * r, y: c.y + Math.sin(angle) * r };
    }

    function xy(p) {
      return p.x + " " + p.y;
    }

    function neckShape(a, b) {
      var dx = b.x - a.x;
      var dy = b.y - a.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var reach = (a.r + b.r) * NECK_STRETCH;
      if (dist >= reach || dist <= Math.abs(a.r - b.r)) {
        return "";
      }

      var ua = 0;
      var ub = 0;
      if (dist < a.r + b.r) {
        ua = Math.acos((a.r * a.r + dist * dist - b.r * b.r) / (2 * a.r * dist));
        ub = Math.acos((b.r * b.r + dist * dist - a.r * a.r) / (2 * b.r * dist));
      }

      var hold = Math.min(1, (reach - dist) / (reach - a.r - b.r));
      var v = NECK_SPREAD * hold;

      var base = Math.atan2(dy, dx);
      var spread = Math.acos((a.r - b.r) / dist);
      var a1 = base + ua + (spread - ua) * v;
      var a2 = base - ua - (spread - ua) * v;
      var b1 = base + Math.PI - ub - (Math.PI - ub - spread) * v;
      var b2 = base - Math.PI + ub + (Math.PI - ub - spread) * v;

      var handle = Math.min(v * NECK_HANDLE, dist / (a.r + b.r)) * Math.min(1, (dist * 2) / (a.r + b.r));
      var ha = a.r * handle;
      var hb = b.r * handle;

      var pa1 = polar(a, a1, a.r);
      var pa2 = polar(a, a2, a.r);
      var pb1 = polar(b, b1, b.r);
      var pb2 = polar(b, b2, b.r);

      return (
        "M" + xy(pa1) +
        " C" + xy(polar(pa1, a1 - Math.PI / 2, ha)) + " " + xy(polar(pb1, b1 + Math.PI / 2, hb)) + " " + xy(pb1) +
        " L" + xy(pb2) +
        " C" + xy(polar(pb2, b2 - Math.PI / 2, hb)) + " " + xy(polar(pa2, a2 + Math.PI / 2, ha)) + " " + xy(pa2) +
        " Z"
      );
    }

    /* ===== 12. 방울 그리기 ===== */
    function drawDrop(d, time) {
      var t = time * (FLOAT_SPEED / WEIGHT) + d.phase;

      d.fx = FLOAT_MOVE * Math.sin(t * 0.9);
      d.fy = FLOAT_MOVE * Math.sin(t * 0.73 + 1.3);
      var turn = FLOAT_TURN * Math.sin(t * 0.6 + 2.1);

      var p = 1 - d.pulse / PULSE_TIME;
      var gulp = d.pulse > 0 ? PULSE_SIZE * Math.sin(p * Math.PI * 2) * (1 - p) : 0;
      var size = d.scale * (1 + FLOAT_SIZE * Math.sin(t * 1.1 + 0.4) + gulp);

      var q = 1 - d.jiggle / JIGGLE_TIME;
      var squash = d.jiggle > 0 ? d.jiggleSize * Math.sin(q * Math.PI * 2 * JIGGLE_COUNT) * (1 - q) : 0;
      var jelly = " rotate(" + d.jiggleTurn + ") scale(" + (1 - squash) + " " + (1 + squash) + ") rotate(" + -d.jiggleTurn + ")";

      var shape =
        "translate(" + (centerX(d) + d.fx) + " " + (centerY(d) + d.fy) + ")" + jelly +
        " rotate(" + turn + ") scale(" + size + ")" +
        " translate(" + -d.homeX + " " + -d.homeY + ")";

      for (var key in d.parts) { // 수업 외 기능: for...in — 조각(rim, water, shine)을 하나씩 돌려고 씀
        d.parts[key].attr("transform", shape);
      }
      var $rim = d.parts.rim.first();
      var kind = $rim.data("shape");
      if (!d.glass) {
        d.shadow = $("<div class='shadow shadow-" + kind + "'></div>").appendTo($shadow);
        d.glass = $("<div class='glass'></div>").appendTo($glass);
      }
      var gw = $rim.data("w") * U;
      var gh = $rim.data("h") * U;
      var cover = Math.max((FW * U) / bgSize.w, (FH * U) / bgSize.h);
      var place =
        "translate(" + (centerX(d) + d.fx) * U + "px, " + (centerY(d) + d.fy) * U + "px)" +
        " rotate(" + d.jiggleTurn + "deg) scale(" + (1 - squash) + ", " + (1 + squash) + ") rotate(" + -d.jiggleTurn + "deg)" +
        " rotate(" + turn + "deg) scale(" + size + ")";
      var fall = SHADOW[kind];
      d.shadow.css({
        width: gw * fall.w + "px",
        height: gw * fall.h + "px",
        transform: place + " translate(" + -fall.x * 100 + "%, " + -fall.y * 100 + "%)",
      });
      var view = {
        width: gw + "px",
        height: gh + "px",
        transform: place + " translate(-50%, -50%)",
      };
      var mags = { lens: LENS_MAG, edge: LENS_EDGE };
      var inset = { lens: 0.13, edge: 0 }; // 가운데 확대 칸은 style.css 의 .glass::before 처럼 13% 안쪽에서 시작
      for (var m in mags) { // 수업 외 기능: for...in — 가운데 · 둘레 배율을 하나씩 돌려고 씀
        var k = mags[m] / d.scale; // 떠다니며 커졌다 작아지는 값(size) 대신 d.scale — 확대 그림 크기가 매 프레임 바뀌지 않아 가벼움
        view["--" + m + "-size"] = bgSize.w * cover * k + "px " + bgSize.h * cover * k + "px";
        view["--" + m + "-pos"] =
          gw * (0.5 - inset[m]) + ((FW * U - bgSize.w * cover) / 2 - (centerX(d) + d.fx) * U) * k + "px " +
          (gh * (0.5 - inset[m]) + ((FH * U - bgSize.h * cover) / 2 - (centerY(d) + d.fy) * U) * k) + "px";
      }
      d.glass.css(view); // 수업 외 기능: CSS 변수를 jQuery .css로 바꾸기 — 확대한 배경의 크기 · 위치를 넘겨 줌
    }

    /* ===== 14. 닿았을 때 서로 잇기 ===== */
    var $flow = { water: $(".neck-water") };

    function spotOf(d, color, size) {
      var c = coreNow(d, d.cores[0]);
      var s = d.spots[color];
      return { x: c.x + s[0] * c.r, y: c.y + s[1] * c.r, r: s[2] * c.r * size };
    }

    function holdOf(link) {
      var c = closestCores(link.a, link.b);
      var ratio = c.dist / ((c.a.r + c.b.r) * FUSE_REST);
      return Math.min(1, Math.max(0, 1 - (ratio - MERGE_HOLD) / MERGE_LET_GO));
    }

    function drawFlows(dt) {
      var flow = { water: "" };
      for (var i = 0; i < links.length; i++) {
        var l = links[i];
        var target = l.a.dying || l.b.dying ? 0 : holdOf(l);
        var step = dt / CHANGE_TIME;
        l.show = l.show < target ? Math.min(target, l.show + step) : Math.max(target, l.show - step);

        var size = FLOW_START + (1 - FLOW_START) * l.show;
        for (var color in l.a.spots) { // 수업 외 기능: for...in — 방울에 들어 있는 색 이름을 하나씩 돌려고 씀
          if (l.b.spots[color]) {
            flow[color] = flow[color] + neckShape(spotOf(l.a, color, size), spotOf(l.b, color, size));
          }
        }
      }
      $flow.water.attr("d", flow.water);
    }

    /* ===== 13. 애니메이션 반복 ===== */
    // 수업 외 기능: requestAnimationFrame — 화면이 새로 그려질 때마다(1초에 약 60번) 방울을 조금씩 움직이려고 씀
    var lastTime = 0;

    function frame(now) {
      var dt = (now - lastTime) / 1000;
      lastTime = now;
      if (dt > MAX_DT) dt = MAX_DT;
      if (dt < 0) dt = 0;
      var time = now / 1000;

      mouse.speed = mouse.speed * (1 - Math.min(1, 3 * dt));

      stickDrops(dt, time);

      for (var i = 0; i < drops.length; i++) {
        moveDrop(drops[i], dt);
      }

      for (var j = drops.length - 1; j >= 0; j--) {
        var gone = drops[j];
        if (gone.dying && gone.scale < 0.1) {
          for (var m = 0; m < drops.length; m++) {
            if (drops[m].parent === gone) {
              drops[m].parent = gone.parent;
            }
          }
          for (var q = links.length - 1; q >= 0; q--) {
            if (links[q].a === gone || links[q].b === gone) {
              links.splice(q, 1);
            }
          }
          for (var key in gone.parts) { // 수업 외 기능: for...in — 색 조각을 하나씩 지우려고 씀
            gone.parts[key].remove();
          }
          gone.glass.remove();
          gone.shadow.remove();
          drops.splice(j, 1);
        }
      }

      gooDrops(dt);

      for (var k = 0; k < drops.length; k++) {
        drawDrop(drops[k], time);
      }
      drawFlows(dt);

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(function (now) {
      lastTime = now;
      requestAnimationFrame(frame);
    });
  }
});
