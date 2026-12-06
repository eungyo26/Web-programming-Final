/* A DROP of TIME — 김창열 회고전 인터랙티브 웹 포스터
   좌표 단위 : Figma 프레임 px (가로 1512 기준, U = 화면 px / Figma px)

   수업 외 기능 (파일 전체에서 반복해서 쓰는 것)
   - Math.sqrt · min · max · cos · sin · PI · acos · atan2 · abs : 거리 · 각도 · 상한 계산
   - 문자열 .split() · Number() : data-cores 에서 숫자 꺼내기
   - 배열 .push() .indexOf() .splice() : 방울 · 연결 목록 관리
   - jQuery .data() .clone() .appendTo() .attr() .first() : 방울 정보 읽기 · 복제 · SVG 이동
   그 밖의 수업 외 기능은 쓴 줄에 주석으로 적음 */

$(document).ready(function () {
  /* ===== 0. 닿았을 때 같은 색끼리 잇기 설정 ===== */

  var SPOT_M = { mint: [0, 0, 0.95] };
  var SPOT_S = { sky: [0, 0, 0.95] };
  var SPOT_C = { cyan: [0, 0, 1] };
  var SPOT_B = { blue: [-0.03, 0, 0.95] };
  var COLOR_SPOT = {
    drop1: SPOT_S,
    drop2: SPOT_C,
    drop3: SPOT_M,
    drop4: SPOT_S,
    drop5: SPOT_C,
    drop6: SPOT_B,
    drop7: SPOT_C,
    drop8: SPOT_M,
    drop9: SPOT_B,
    drop10: SPOT_M,
    drop11: SPOT_S,
    drop12: SPOT_C,
    drop13: SPOT_B,
    drop14: SPOT_S,
    drop15: SPOT_B,
    drop16: SPOT_M,
    drop18: SPOT_B,
    drop19: SPOT_S,
    drop23: SPOT_M,
    drop17: SPOT_B,
    drop20: SPOT_C,
    drop21: SPOT_S,
    drop22: SPOT_M,
    drop28: SPOT_C,
    drop29: SPOT_B,
  };

  var CHANGE_TIME = 0.6; // 닿은 뒤 같은 색 목이 다 굵어지기까지 걸리는 시간(초)
  var MERGE_HOLD = 1.15; // 붙은 두 방울 거리가 "붙어 있을 때 거리 × 이 값"까지는 목이 다 굵은 채로 유지
  var MERGE_LET_GO = 0.35; //  그보다 (× 이 값만큼) 더 벌어지면 목이 가장 가늘어짐 (NECK_STRETCH 에서 끊어짐)
  var FLOW_START = 0.35; // 가장 가늘 때 목의 굵기 (색 자리 크기의 비율) → 다 이어지면 1

  // 배경 물결 (jquery.ripples — 17번) : 마우스를 움직이면 지나간 자리에 물결이 퍼지며 한자 격자가 굴절됨
  var RIPPLE_USE = true; // 배경 물 흐름 켜기(true) · 끄기(false)
  var RIPPLE_RESOLUTION = 400; // 물결 계산 해상도 (클수록 매끄럽지만 무거움)
  var RIPPLE_DROP_RADIUS = 0.5; // 기본 물결 크기
  var RIPPLE_PERTURBANCE = 0.0096; // 배경이 굴절되는 정도 (클수록 물 흐름이 잘 보임)
  var HOVER_RADIUS = 5; // 마우스를 움직일 때 생기는 물결 크기 (Figma px)
  var HOVER_STRENGTH = 0.05; // 그 세기 (클수록 진함)
  var RIPPLE_GAP = 20; // 마우스가 이만큼(Figma px) 움직여야 다음 물결 하나 (연달아 쏟아지지 않게)
  var RIPPLE_WAIT = 0.08; // 물결 하나 뒤 최소 이 시간(초)은 쉼
  var CLICK_RADIUS = 5; // 누르는 순간 생기는 물결 크기
  var CLICK_STRENGTH = 0.08; // 그 세기
  var CALM_AFTER = 1.5; // 마지막 물결 뒤 이 시간(초)이 지나면 물 흐름이 잦아들기 시작 (가만히 있을 때 계속 일렁이지 않게)
  var CALM_TIME = 2; // 그때부터 이 시간(초)에 걸쳐 굴절이 0 이 되어 배경이 고요해짐

  /* ===== 1. 직접 조정하기 좋은 값 ===== */

  // goo 필터 (같은 색끼리 녹아 붙는 효과) — 값이 클수록 멀리서도 이어지지만 무거워짐
  var RIM_BLUR = 8; // 흰 테두리 흐림 (8 ~ 12)
  var INNER_BLUR = 9; // 안쪽 색 흐림 — 클수록 같은 색끼리 넓게 녹아 하나가 됨 (6 ~ 12)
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
  var LAYERS = ["rim", "mint", "sky", "cyan", "blue"]; // goo 색 층 (아래 → 위)

  /* ===== 2. 요소 · 화면 배율 ===== */
  var $stage = $(".stage");
  var $water = $(".water");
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
    parts.eye = $(".eye .part[data-drop='" + name + "']");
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
      spots: COLOR_SPOT[$el.data("drop")],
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
      fixed: $el.data("edge") === 1,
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
      for (var k = 0; k < d.cores.length && !d.dying && !d.fixed; k++) {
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
    waterDrop(p.x, p.y, CLICK_RADIUS, CLICK_STRENGTH);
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

    var rx = p.x - lastRipple.x;
    var ry = p.y - lastRipple.y;
    if (rippleRest <= 0 && Math.sqrt(rx * rx + ry * ry) > RIPPLE_GAP) {
      waterDrop(p.x, p.y, HOVER_RADIUS, HOVER_STRENGTH);
      lastRipple = { x: p.x, y: p.y };
      rippleRest = RIPPLE_WAIT;
    }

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
      if (!d.dying && d !== held && !d.fixed) {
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
    if (a !== held && !a.fixed) {
      a.vx = a.vx + nx * power * dt;
      a.vy = a.vy + ny * power * dt;
    }
    if (b !== held && !b.fixed) {
      b.vx = b.vx - nx * power * dt;
      b.vy = b.vy - ny * power * dt;
    }
  }

  /* ===== 19. 공처럼 튕기기 ===== */
  function bounce(a, b, nx, ny, overlap) {
    var aFree = a !== held && !a.fixed;
    var bFree = b !== held && !b.fixed;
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
    for (var key in d.parts) { // 수업 외 기능: for...in — 객체의 색 이름(rim, mint …)을 하나씩 돌려고 씀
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
      fixed: false,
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
    if (d.fixed) {
      d.cooldown = d.cooldown - dt;
      d.pulse = Math.max(0, d.pulse - dt);
      d.jiggle = Math.max(0, d.jiggle - dt);
      return;
    }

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

    for (var key in d.parts) { // 수업 외 기능: for...in — 색 조각(rim, mint …)을 하나씩 돌려고 씀
      d.parts[key].attr("transform", shape);
    }
    d.parts.eye.attr("opacity", 1 - d.merged);
  }

  /* ===== 14. 닿았을 때 같은 색끼리 잇기 ===== */
  var $flow = { mint: $(".neck-mint"), sky: $(".neck-sky"), cyan: $(".neck-cyan"), blue: $(".neck-blue") };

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
    var flow = { mint: "", sky: "", cyan: "", blue: "" };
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
    $flow.mint.attr("d", flow.mint);
    $flow.sky.attr("d", flow.sky);
    $flow.cyan.attr("d", flow.cyan);
    $flow.blue.attr("d", flow.blue);
  }

  /* ===== 17. 배경 물결 (jquery.ripples) ===== */
  var rippleOn = false;
  var lastRipple = { x: -9999, y: -9999 };
  var rippleRest = 0;
  var waveAge = 0;
  if (RIPPLE_USE) {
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

  function waterDrop(x, y, radius, strength) {
    if (rippleOn) {
      $water.ripples("drop", x * U, y * U, radius * U, strength);
      waveAge = 0;
    }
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

    rippleRest = rippleRest - dt;

    waveAge = waveAge + dt;
    if (rippleOn && waveAge < CALM_AFTER + CALM_TIME + 0.5) {
      var calm = Math.min(1, Math.max(0, (waveAge - CALM_AFTER) / CALM_TIME));
      $water.ripples("set", "perturbance", RIPPLE_PERTURBANCE * (1 - calm));
    }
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
});
