/* =========================================================
   A DROP of TIME — 김창열 회고전 인터랙티브 웹 포스터
   script.js

   - 배경이 곧 물 : jquery.ripples 로 배경을 물결에 굴절시킴
   - 방울 5개 : 평소엔 거의 멈춘 듯 떠다님 (CSS)
   - 물 위를 드래그 → 물결 + 커서 주변 방울이 커서 쪽으로 모임
   - 방울을 잡고 드래그 → 방울이 마우스를 부드럽게 따라오고, 주변 방울도 약하게 끌려옴
   - 방울끼리 닿으면 → 레퍼런스 영상처럼 같은 색끼리 녹아 붙어 한 덩어리가 됨 (goo, index.html의 슬롯 구조)
                        붙은 동안은 서로 살짝 끌어당겨 같이 흐르고, 멀어지면 목이 늘어났다 끊어짐
   - 놓으면 → 커서 주변 방울이 사방으로 퍼지며 붙어 있던 덩어리가 조각으로 갈라짐
   - 방울을 더블클릭하면 → 둘로 나뉨 (나뉜 조각은 나중에 원래 방울과 다시 만나면 녹아 하나로 돌아감)

   ※ 좌표 단위 : Figma 프레임 기준 px (가로 1512, 세로 982)
      화면에 그릴 때만 U(= 화면 px / Figma px)를 곱해서 바꿈

   ※ 수업 외 기능 (파일 전체에서 반복해서 쓰는 것들 — 한 번에 모아 적음)
      - Math.sqrt : 두 점 사이 거리 (피타고라스), Math.min / Math.max : 값의 상한 · 하한
      - Math.cos / Math.sin / Math.PI : 나뉘는 방향(각도) 계산
      - 문자열 .split() : 클래스 이름에서 방울 이름 꺼내기
      - jQuery .position() .clone() .add() .parent() .first() .attr() : 방울 위치 읽기 · 복제 · 조각 묶기 · goo 세기 바꾸기
      그 밖의 수업 외 기능은 쓴 줄에 따로 주석을 달아 둠
   ========================================================= */

$(document).ready(function () {
  /* ===== 1. 직접 조정하기 좋은 값 ===== */

  // 물결 (jquery.ripples)
  var RIPPLE_RESOLUTION = 512; // 물결 계산 해상도 (클수록 매끄럽지만 무거움)
  var RIPPLE_DROP_RADIUS = 24; // 기본 물결 크기
  var RIPPLE_PERTURBANCE = 0.04; // 배경이 굴절되는 정도

  // 마우스를 그냥 움직일 때 (약한 물결)
  var HOVER_INTERVAL = 50; // 이 시간(ms)마다 한 번만 물결 (너무 자주 안 생기게)
  var HOVER_RADIUS = 16; // 크기 (Figma px)
  var HOVER_STRENGTH = 0.012; // 세기

  // 물 위를 드래그할 때 (빠를수록 크고 강하게)
  var DRAG_MIN_RADIUS = 18;
  var DRAG_MAX_RADIUS = 36;
  var DRAG_MIN_STRENGTH = 0.03;
  var DRAG_MAX_STRENGTH = 0.09;
  var DRAG_FAST = 50; // 한 번에 이만큼(Figma px) 움직이면 "가장 빠름"
  var DRAG_STEP = 12; // 지나간 길을 이 간격마다 채움 → 빠르게 끌어도 끊기지 않음
  var DRAG_MAX_DROPS = 6; // 마우스 한 번 움직일 때 물결 호출 최대 횟수
  var CLICK_RADIUS = 28; // 물을 클릭한 순간 물결 크기
  var CLICK_STRENGTH = 0.08; // 세기
  var CLICK_SLOP = 6; // 누른 뒤 이만큼(Figma px)도 안 움직였으면 "클릭"으로 봄 (퍼지기 없음)

  // 방울 개수
  var MAX_DROPS = 12; // 분리해도 이 개수를 넘지 않음

  // 모이기 (드래그 중)
  var GATHER_RADIUS = 430; // 커서에서 이 거리(Figma px) 안의 방울만 끌려옴
  var GATHER_POWER = 650; // 끌려오는 세기 (가까울수록 셈)
  var GATHER_SPEED_BONUS = 0.6; // 드래그가 빠르면 최대 이 비율만큼 더 세게
  var HELD_PULL = 0.45; // 방울을 잡고 있을 때 주변 방울이 그 방울 쪽으로 끌리는 세기 (위 세기의 비율)
  var FOLLOW = 9; // 잡은 방울이 마우스를 따라가는 빠르기 (클수록 바짝 붙어 따라옴)

  // 퍼지기 (놓는 순간)
  var SPREAD_RADIUS = 460; // 커서에서 이 거리 안의 방울이 밀려남
  var SPREAD_POWER = 520; // 밀려나는 세기 (가까울수록 셈)

  // 움직임의 감속 · 복귀
  var FRICTION = 2.2; // 마찰 (클수록 빨리 멈춤)
  var MAX_SPEED = 700; // 방울 최대 속도 (튀지 않게)
  var HOME_PULL = 0.5; // 원래 자리로 아주 천천히 돌아가려는 힘 (0이면 놓은 자리에 머묾)
  var WALL_PULL = 6; // 방울 중심이 화면 밖으로 나가면 안쪽으로 되돌리는 힘
  var MAX_DT = 0.05; // 한 프레임 시간 상한(초) — 탭을 다녀와도 폭주하지 않게

  // 녹아 붙기 (합체) — 겹쳐 보이는 모양은 goo가 만들고, 여기 값은 "붙어서 같이 흐르는 힘"
  var TOUCH_CORE = 0.45; // 방울 크기 중 이 비율만큼의 "속 원"끼리 닿으면 붙은 것으로 봄
  var STICK_POWER = 260; // 붙은 방울끼리 서로 끌어당기는 힘 (클수록 잘 안 떨어짐)
  var KEEP_APART = 0.3; // 속 원 거리가 이 비율보다 가까우면 살짝 밀어냄 (완전히 포개지지 않게)
  var APART_POWER = 250; // 그때 밀어내는 힘
  var REJOIN_RANGE = 0.35; // 나뉜 조각이 원래 방울과 이만큼 가까워지면 녹아 하나로 돌아감

  // 분리 (더블클릭)
  var SPLIT_SCALE = 0.75; // 분리하면 각각 이 배율로 작아짐
  var MIN_SPLIT_SCALE = 0.45; // 이보다 작아질 방울은 더 이상 나뉘지 않음
  var SPLIT_PUSH = 260; // 분리될 때 서로 반대로 밀려나는 속도
  var SPLIT_COOLDOWN = 1.4; // 분리 직후 이 시간(초) 동안은 두 조각이 서로 끌어당기지 않음

  // 방울이 움직일 때 생기는 물결
  var MOVE_RIPPLE_SPEED = 160; // 이 속도보다 빠르면 물결
  var MOVE_RIPPLE_INTERVAL = 0.12; // 한 방울당 이 시간(초)마다 한 번만
  var MOVE_RIPPLE_RADIUS = 30;
  var MOVE_RIPPLE_STRENGTH = 0.05;
  var TOUCH_RIPPLE_RADIUS = 46; // 방울이 녹아 붙는 순간 · 분리 순간의 강한 물결
  var TOUCH_RIPPLE_STRENGTH = 0.14;

  // 그 밖
  var GOO_BLUR = 6; // goo 세기 (클수록 더 멀리서부터 목이 이어지고 모서리가 둥글어짐, 대신 무거워짐)
  var HIT_RATIO = 0.8; // 방울 클릭 판정 타원 크기 (방울 크기의 비율)
  var FRAME_W = 1512; // Figma 프레임 크기
  var FRAME_H = 982;

  /* ===== 2. 요소와 화면 배율 ===== */
  var $stage = $(".stage");
  var $water = $(".water");
  var U = 1; // 화면 px / Figma px

  function updateScale() {
    U = $stage.width() / FRAME_W;
    // goo 번짐도 화면 크기에 맞게 (작은 화면에서 너무 번지지 않게)
    $("#goo feGaussianBlur").attr("stdDeviation", GOO_BLUR * U);
  }
  updateScale();
  $(window).on("resize", updateScale);

  /* ===== 3. 물결 효과 켜기 =====
     방울과 글자가 위에 덮여 있어서 라이브러리의 마우스 감지(interactive)는 끄고,
     아래 마우스 이벤트에서 직접 ripples("drop")을 부름.
     WebGL이 안 되는 환경이면 오류가 날 수 있어서 try / catch → 실패해도 방울과 글자는 그대로 동작 */
  var rippleOn = false;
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

  // Figma 좌표 (x, y)에 물결 — 크기도 화면 배율에 맞춤
  function ripple(x, y, radius, strength) {
    if (rippleOn) {
      $water.ripples("drop", x * U, y * U, radius * U, strength);
    }
  }

  /* ===== 4. 방울 상태 만들기 =====
     수업 외 기능: 배열과 객체 — 방울마다 위치 · 속도 · 크기를 기억해 두려고 씀
     $parts : 이 방울의 색면 조각들 (슬롯마다 하나씩, 전부 같이 움직임)
     x, y   : 원래 자리에서 옮겨 간 거리 (Figma px)
     homeX, homeY : 원래 자리의 중심
     w, h   : 원래 크기 (Figma px)
     scale  : 지금 배율, targetScale : 천천히 맞춰 갈 배율 (갑자기 커지거나 작아지지 않게)
     parent : 분리로 생긴 조각이면 → 원래 방울 (다시 만나면 녹아 하나로 돌아감)
     touching : 지금 붙어 있는 방울들 (붙는 "순간"에만 물결을 내려고 기억) */
  var drops = [];

  // 첫 번째 슬롯(파란 테두리)에는 모든 방울이 하나씩 있으므로 여기서 방울 이름과 자리를 읽음
  $(".slot")
    .first()
    .children(".drop")
    .each(function () {
      var $el = $(this);
      var name = $el.attr("class").split(" ")[1]; // "drop drop-chain" → "drop-chain"
      var pos = $el.position();
      var w = $el.width() / U;
      var h = $el.height() / U;
      drops.push({
        $parts: $(".drops ." + name), // 모든 슬롯에 있는 이 방울의 조각
        homeX: pos.left / U + w / 2,
        homeY: pos.top / U + h / 2,
        w: w,
        h: h,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        scale: 1,
        targetScale: 1,
        parent: null,
        cooldown: 0, // 남은 "끌어당기지 않음" 시간
        rippleTimer: 0, // 남은 물결 대기 시간
        dying: false, // 원래 방울 속으로 녹아 사라지는 중인가?
        touching: [],
      });
    });

  // 방울의 지금 중심 (Figma 좌표)
  function centerX(d) {
    return d.homeX + d.x;
  }
  function centerY(d) {
    return d.homeY + d.y;
  }

  // 방울의 "속 원" 반지름 — 짧은 쪽 반지름 × 배율 × TOUCH_CORE
  function coreRadius(d) {
    return (Math.min(d.w, d.h) / 2) * d.scale * TOUCH_CORE;
  }

  // (px, py)를 누르고 있는 방울 찾기 — DOM 상자가 아니라 중심과 타원 거리로 계산
  // (투명한 모서리를 눌러도 방울이 잡히지 않게). 겹치면 위에 그려진(배열 뒤쪽) 방울
  function findDrop(px, py) {
    var found = null;
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      if (!d.dying) {
        var nx = (px - centerX(d)) / ((d.w / 2) * d.scale * HIT_RATIO);
        var ny = (py - centerY(d)) / ((d.h / 2) * d.scale * HIT_RATIO);
        if (nx * nx + ny * ny <= 1) {
          found = d;
        }
      }
    }
    return found;
  }

  /* ===== 5. 마우스 ===== */
  var mouse = { x: 0, y: 0, down: false, moved: 0, speed: 0, lastHover: 0 };
  var held = null; // 잡고 있는 방울
  var grabDX = 0; // 잡은 지점과 방울 중심의 차이 (잡은 자리 그대로 따라오게)
  var grabDY = 0;

  // 마우스 위치 → Figma 좌표
  function framePoint(e) {
    var offset = $stage.offset();
    return { x: (e.pageX - offset.left) / U, y: (e.pageY - offset.top) / U };
  }

  // 물 위를 드래그할 때 : 이전 ~ 지금 위치 사이를 일정 간격으로 채워서 물결
  function dragRipple(fromX, fromY, toX, toY, dist) {
    var speed = Math.min(1, dist / DRAG_FAST);
    var radius = DRAG_MIN_RADIUS + (DRAG_MAX_RADIUS - DRAG_MIN_RADIUS) * speed;
    var strength = DRAG_MIN_STRENGTH + (DRAG_MAX_STRENGTH - DRAG_MIN_STRENGTH) * speed;
    var count = Math.max(1, Math.min(DRAG_MAX_DROPS, Math.floor(dist / DRAG_STEP)));
    for (var i = 1; i <= count; i++) {
      ripple(fromX + ((toX - fromX) * i) / count, fromY + ((toY - fromY) * i) / count, radius, strength);
    }
  }

  $stage.on("mousedown", function (e) {
    e.preventDefault(); // 이미지 끌기 같은 브라우저 기본 동작 막기
    var p = framePoint(e);
    mouse.down = true;
    mouse.moved = 0;
    mouse.x = p.x;
    mouse.y = p.y;
    held = findDrop(p.x, p.y);
    if (held) {
      grabDX = p.x - centerX(held);
      grabDY = p.y - centerY(held);
      $stage.addClass("grabbing");
    } else {
      ripple(p.x, p.y, CLICK_RADIUS, CLICK_STRENGTH);
    }
  });

  // 화면 밖까지 드래그해도 이어지도록 document에 걸음
  $(document).on("mousemove", function (e) {
    var p = framePoint(e);
    var dx = p.x - mouse.x;
    var dy = p.y - mouse.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var inside = p.x >= 0 && p.y >= 0 && p.x <= FRAME_W && p.y <= FRAME_H;

    if (mouse.down) {
      mouse.moved = mouse.moved + dist;
      // 드래그 빠르기 (갑자기 튀지 않게 부드럽게 섞음)
      mouse.speed = mouse.speed * 0.7 + dist * 0.3;
      // 방울을 잡지 않은 드래그 → 물결 (방울을 잡았으면 물결은 방울 움직임에서 생김)
      if (!held && dist >= 1 && inside) {
        dragRipple(mouse.x, mouse.y, p.x, p.y, dist);
      }
    } else if (inside) {
      // 그냥 움직일 때 → 약한 물결 (HOVER_INTERVAL마다 한 번)
      if (e.timeStamp - mouse.lastHover > HOVER_INTERVAL) {
        ripple(p.x, p.y, HOVER_RADIUS, HOVER_STRENGTH);
        mouse.lastHover = e.timeStamp;
      }
      // 방울 위면 잡을 수 있다는 손 모양
      if (findDrop(p.x, p.y)) {
        $stage.addClass("can-grab");
      } else {
        $stage.removeClass("can-grab");
      }
    }

    mouse.x = p.x;
    mouse.y = p.y;
  });

  // 놓기 : 화면 밖에서 놓아도 끝나도록 document에 걸음
  $(document).on("mouseup", function () {
    if (mouse.down) {
      mouse.down = false;
      // 드래그했다가 놓았을 때만 퍼지기 (그냥 클릭은 제외)
      if (mouse.moved > CLICK_SLOP) {
        spread(mouse.x, mouse.y);
      }
      held = null;
      $stage.removeClass("grabbing");
    }
  });

  // 더블클릭한 방울을 둘로 나눔
  $stage.on("dblclick", function (e) {
    var p = framePoint(e);
    var d = findDrop(p.x, p.y);
    if (d) {
      split(d, Math.random() * Math.PI * 2);
    }
  });

  /* ===== 6. 퍼지기 (놓는 순간) =====
     커서 주변 방울을 커서 반대쪽으로 밀어냄 (가까울수록 세게)
     → 붙어 있던 덩어리도 방울마다 다른 방향으로 밀려서, 목이 늘어났다 끊어지며 조각으로 갈라짐 */
  function spread(px, py) {
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      if (!d.dying && d !== held) {
        var dx = centerX(d) - px;
        var dy = centerY(d) - py;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < SPREAD_RADIUS) {
          if (dist < 1) {
            // 커서와 겹쳐 있으면 아무 방향으로나
            dx = 1;
            dy = 0;
            dist = 1;
          }
          var power = SPREAD_POWER * (1 - dist / SPREAD_RADIUS);
          d.vx = d.vx + (dx / dist) * power;
          d.vy = d.vy + (dy / dist) * power;
        }
      }
    }
  }

  /* ===== 7. 녹아 붙기 (합체) =====
     모양이 하나로 이어지는 건 goo 필터가 해 줌 (같은 색끼리 번져서 이어짐).
     여기서는 붙은 방울끼리 서로 끌어당겨 한 덩어리처럼 같이 흐르게 하고,
     너무 깊이 포개지지는 않게 살짝 밀어냄. 붙는 순간엔 그 자리에 물결. */

  // 부모와 조각 사이인가? (분리로 생긴 관계)
  function family(a, b) {
    return a.parent === b || b.parent === a;
  }

  // 두 방울 a, b 에 서로 반대 방향으로 힘을 줌 (잡고 있는 방울은 마우스가 움직이므로 제외)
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

  function stickDrops(dt) {
    for (var i = 0; i < drops.length; i++) {
      for (var j = i + 1; j < drops.length; j++) {
        var a = drops[i];
        var b = drops[j];
        if (!a.dying && !b.dying) {
          var dx = centerX(b) - centerX(a);
          var dy = centerY(b) - centerY(a);
          var dist = Math.sqrt(dx * dx + dy * dy);
          var touch = coreRadius(a) + coreRadius(b); // 이 거리보다 가까우면 붙은 것
          var related = family(a, b);
          var cooling = a.cooldown > 0 || b.cooldown > 0;

          if (dist < touch && dist > 1) {
            var nx = dx / dist; // a → b 방향
            var ny = dy / dist;

            // 붙는 "순간" : 그 자리에 강한 물결
            if (a.touching.indexOf(b) === -1) {
              a.touching.push(b);
              ripple(centerX(a) + dx / 2, centerY(a) + dy / 2, TOUCH_RIPPLE_RADIUS, TOUCH_RIPPLE_STRENGTH);
            }

            // 서로 끌어당김 (멀수록 조금 더 세게 → 목이 늘어나도 바로 끊어지지 않음)
            if (!cooling) {
              pushPair(a, b, nx, ny, STICK_POWER * (dist / touch), dt);
            }

            // 너무 깊이 포개지면 살짝 밀어냄 — 단, 원래 방울과 그 조각은 다시 하나가 되도록 밀지 않음
            if (dist < touch * KEEP_APART && !related) {
              pushPair(a, b, -nx, -ny, APART_POWER * (1 - dist / (touch * KEEP_APART)), dt);
            }

            // 나뉜 조각이 원래 방울과 충분히 겹치면 → 조각은 원래 방울 속으로 녹아 사라지고 원래 방울은 다시 커짐
            if (related && !cooling && !mouse.down && dist < touch * REJOIN_RANGE) {
              var child = a.parent === b ? a : b;
              var parent = child.parent;
              child.dying = true;
              parent.targetScale = Math.min(1, Math.sqrt(parent.targetScale * parent.targetScale + child.targetScale * child.targetScale));
            }
          } else {
            // 떨어짐 → 다음에 붙을 때 다시 물결이 나도록 기억에서 뺌
            var k = a.touching.indexOf(b); // 수업 외 기능: 배열에서 위치 찾기
            if (k !== -1) {
              a.touching.splice(k, 1); // 수업 외 기능: 배열에서 k번째 하나 빼기
            }
          }
        }
      }
    }
  }

  /* ===== 8. 방울 분리 (더블클릭) =====
     방울을 복제해서 둘로 만들고, 각각 작아지며 angle 방향 양쪽으로 밀려남
     처음엔 같은 자리에 겹쳐 있다가 벌어지면서 goo 목이 늘어났다 끊어짐 */
  function split(d, angle) {
    var newScale = d.targetScale * SPLIT_SCALE;
    if (d.dying || drops.length >= MAX_DROPS || newScale < MIN_SPLIT_SCALE) {
      return; // 개수 상한이거나 너무 작으면 나누지 않음
    }

    // 모든 슬롯의 조각을 하나씩 복제해서, 각자 원래 있던 슬롯 맨 위에 붙임
    var $copy = $();
    d.$parts.each(function () {
      var $c = $(this).clone();
      $(this).parent().append($c);
      $copy = $copy.add($c);
    });

    var pushX = Math.cos(angle) * SPLIT_PUSH;
    var pushY = Math.sin(angle) * SPLIT_PUSH;

    drops.push({
      $parts: $copy,
      homeX: d.homeX,
      homeY: d.homeY,
      w: d.w,
      h: d.h,
      x: d.x,
      y: d.y,
      vx: d.vx + pushX,
      vy: d.vy + pushY,
      scale: d.scale, // 지금 크기에서 시작해 천천히 작아짐
      targetScale: newScale,
      parent: d,
      cooldown: SPLIT_COOLDOWN,
      rippleTimer: 0,
      dying: false,
      touching: [],
    });

    d.vx = d.vx - pushX;
    d.vy = d.vy - pushY;
    d.targetScale = newScale;
    d.cooldown = SPLIT_COOLDOWN;

    ripple(centerX(d), centerY(d), TOUCH_RIPPLE_RADIUS, TOUCH_RIPPLE_STRENGTH);
  }

  /* ===== 9. 매 프레임 움직임 ===== */

  // 방울 하나 움직이기 (dt : 지난 프레임부터 흐른 시간, 초)
  function moveDrop(d, dt) {
    var cx = centerX(d);
    var cy = centerY(d);

    // (1) 원래 방울 속으로 녹는 중 : 그 방울 중심 쪽으로 가며 작아짐 → 다 작아지면 삭제 (10번)
    if (d.dying) {
      var k = Math.min(1, 6 * dt);
      d.x = d.x + (centerX(d.parent) - cx) * k;
      d.y = d.y + (centerY(d.parent) - cy) * k;
      d.scale = d.scale + (0 - d.scale) * Math.min(1, 3 * dt);
      return;
    }

    // (2) 잡은 방울 : 마우스 쪽으로 부드럽게 다가감 (보간) — 놓은 뒤 관성을 위해 속도도 기억
    if (d === held) {
      var f = Math.min(1, FOLLOW * dt);
      var nx = d.x + (mouse.x - grabDX - cx) * f;
      var ny = d.y + (mouse.y - grabDY - cy) * f;
      if (dt > 0) {
        d.vx = (nx - d.x) / dt;
        d.vy = (ny - d.y) / dt;
      }
      d.x = nx;
      d.y = ny;
    } else {
      // (3) 그 밖의 방울 : 힘 → 속도 → 위치
      var ax = -d.x * HOME_PULL; // 원래 자리로 아주 천천히
      var ay = -d.y * HOME_PULL;

      // 드래그 중이면 커서(또는 잡은 방울) 쪽으로 끌려옴
      if (mouse.down && (held || mouse.moved > CLICK_SLOP)) {
        var tx = mouse.x;
        var ty = mouse.y;
        var power = GATHER_POWER * (1 + Math.min(1, mouse.speed / DRAG_FAST) * GATHER_SPEED_BONUS);
        if (held) {
          tx = centerX(held);
          ty = centerY(held);
          power = GATHER_POWER * HELD_PULL;
        }
        var gx = tx - cx;
        var gy = ty - cy;
        var gd = Math.sqrt(gx * gx + gy * gy);
        if (gd > 1 && gd < GATHER_RADIUS) {
          var pull = power * (1 - gd / GATHER_RADIUS); // 가까울수록 셈
          ax = ax + (gx / gd) * pull;
          ay = ay + (gy / gd) * pull;
        }
      }

      // 중심이 화면 밖으로 나가면 안쪽으로
      if (cx < 0) ax = ax - cx * WALL_PULL;
      if (cx > FRAME_W) ax = ax - (cx - FRAME_W) * WALL_PULL;
      if (cy < 0) ay = ay - cy * WALL_PULL;
      if (cy > FRAME_H) ay = ay - (cy - FRAME_H) * WALL_PULL;

      d.vx = d.vx + ax * dt;
      d.vy = d.vy + ay * dt;

      // 마찰 : 조금씩 느려지다 멈춤
      d.vx = d.vx * (1 - FRICTION * dt);
      d.vy = d.vy * (1 - FRICTION * dt);

      // 최고 속도 제한 (튀지 않게)
      var sp = Math.sqrt(d.vx * d.vx + d.vy * d.vy);
      if (sp > MAX_SPEED) {
        d.vx = (d.vx / sp) * MAX_SPEED;
        d.vy = (d.vy / sp) * MAX_SPEED;
      }

      d.x = d.x + d.vx * dt;
      d.y = d.y + d.vy * dt;
    }

    // 크기는 목표 크기로 천천히
    d.scale = d.scale + (d.targetScale - d.scale) * Math.min(1, 4 * dt);

    // 빠르게 움직이면 그 자리에 물결 (방울마다 MOVE_RIPPLE_INTERVAL에 한 번)
    d.cooldown = d.cooldown - dt;
    d.rippleTimer = d.rippleTimer - dt;
    var speed = Math.sqrt(d.vx * d.vx + d.vy * d.vy);
    if (speed > MOVE_RIPPLE_SPEED && d.rippleTimer <= 0) {
      ripple(centerX(d), centerY(d), MOVE_RIPPLE_RADIUS * d.scale, MOVE_RIPPLE_STRENGTH * Math.min(1, speed / MAX_SPEED));
      d.rippleTimer = MOVE_RIPPLE_INTERVAL;
    }
  }

  // 방울의 모든 색면 조각을 똑같이 옮기고 키움
  function drawDrop(d) {
    d.$parts.css("transform", "translate(" + d.x * U + "px, " + d.y * U + "px) scale(" + d.scale + ")");
  }

  /* ===== 10. 애니메이션 반복 =====
     수업 외 기능: requestAnimationFrame — 화면이 새로 그려질 때마다(1초에 약 60번) 방울을 조금씩 움직이려고 씀 */
  var lastTime = 0;

  function frame(time) {
    // 흐른 시간(초). 탭을 다녀오면 아주 커지므로 MAX_DT로 제한
    var dt = (time - lastTime) / 1000;
    lastTime = time;
    if (dt > MAX_DT) dt = MAX_DT;
    if (dt < 0) dt = 0;

    // 손을 떼고 있으면 드래그 빠르기도 서서히 0으로
    mouse.speed = mouse.speed * (1 - Math.min(1, 3 * dt));

    stickDrops(dt);

    for (var i = 0; i < drops.length; i++) {
      moveDrop(drops[i], dt);
    }

    // 원래 방울 속으로 다 녹은 조각은 화면과 배열에서 삭제 — 뒤에서부터 봐야 순서가 안 꼬임
    for (var j = drops.length - 1; j >= 0; j--) {
      if (drops[j].dying && drops[j].scale < 0.1) {
        // 사라지는 조각에서 또 나뉜 조각이 있으면, 그 조각의 "원래 방울"을 한 단계 위로 바꿔 줌
        for (var m = 0; m < drops.length; m++) {
          if (drops[m].parent === drops[j]) {
            drops[m].parent = drops[j].parent;
          }
        }
        drops[j].$parts.remove();
        drops.splice(j, 1);
      }
    }

    for (var k = 0; k < drops.length; k++) {
      drawDrop(drops[k]);
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(function (time) {
    lastTime = time;
    requestAnimationFrame(frame);
  });
});
