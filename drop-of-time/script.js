/* =========================================================
   응결된 시간 (A DROP OF TIME) — 김창열 가상 회고전 웹 포스터 프로토타입
   script.js

   1. 무대 크기 맞추기 (16:9 유지)
   2. 한자 배치 (정적인 CSS 3D 공간)
   3. 물방울 만들기 (SVG 메타볼 몸체 + 굴절 창 + 손잡이)
   4. Hover · 드래그
   5. 연결 · 합체
   6. 렌더 루프 (바뀐 것만 다시 그림, 가만히 있을 때는 아무것도 움직이지 않음)
   ========================================================= */

$(function () {
  "use strict";

  var W = 1920;
  var H = 1080;
  var SVG_NS = "http://www.w3.org/2000/svg";

  /* =======================================================
     1. 무대 크기 맞추기
     ======================================================= */
  var $stage = $("#stage");
  var scale = 1;

  function fitStage() {
    scale = Math.min(window.innerWidth / W, window.innerHeight / H);
    $stage.css("transform", "translate(-50%, -50%) scale(" + scale + ")");
  }
  $(window).on("resize", fitStage);
  fitStage();

  // 화면(브라우저) 좌표 → 무대(1920×1080) 좌표
  function toStage(clientX, clientY) {
    var rect = $stage[0].getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H,
    };
  }

  /* =======================================================
     2. 한자 배치 — 천자문 첫 구절, 움직이지 않음
     x, y : 무대 좌표(글자 중심) / size : 글자 크기 / z : 앞뒤 거리(+ 앞, - 뒤) / ry : 살짝 비튼 각도
     - 크기·밝기·흐림을 깊이에 따라 다르게 → 앞뒤로 떠 있는 공간감
     - 일부는 화면 가장자리에서 잘림, 격자로 정렬되지 않게 손으로 배치
     ======================================================= */
  var HANJA = [
    // 오른쪽 메인 비주얼
    { ch: "天", x: 1110, y: 215, size: 250, z: 120, ry: -6 },
    { ch: "地", x: 1560, y: 150, size: 150, z: -220, ry: 8 },
    { ch: "玄", x: 1850, y: 360, size: 330, z: 70, ry: -10 }, // 오른쪽 가장자리에서 잘림
    { ch: "黃", x: 930, y: 500, size: 125, z: -360, ry: 5 },
    { ch: "宇", x: 1330, y: 530, size: 215, z: 0, ry: -4 },
    { ch: "宙", x: 1700, y: 720, size: 170, z: -130, ry: 7 },
    { ch: "洪", x: 1060, y: 900, size: 290, z: 170, ry: 6 }, // 아래 가장자리에서 잘림
    { ch: "荒", x: 1470, y: 940, size: 135, z: -290, ry: -6 },
    { ch: "日", x: 840, y: 150, size: 95, z: -470, ry: 0 },
    { ch: "月", x: 1890, y: 990, size: 240, z: 40, ry: -8 }, // 오른쪽 아래 모서리에서 잘림
    { ch: "盈", x: 1300, y: 95, size: 75, z: -520, ry: 4 },
    { ch: "昃", x: 1620, y: 450, size: 100, z: -400, ry: -5 },
    { ch: "日", x: 1420, y: 330, size: 62, z: -620, ry: 0 },
    { ch: "月", x: 1190, y: 720, size: 92, z: -440, ry: 3 },
    { ch: "宇", x: 830, y: 760, size: 72, z: -500, ry: -3 },
    // 왼쪽(정보 뒤) : 아주 옅게 배경에 녹아듦
    { ch: "天", x: 610, y: 660, size: 115, z: -540, ry: 4 },
    { ch: "地", x: 300, y: 960, size: 170, z: -420, ry: -5 },
    { ch: "玄", x: 520, y: 105, size: 85, z: -580, ry: 2 },
    { ch: "黃", x: 60, y: 300, size: 200, z: -300, ry: 6 }, // 왼쪽 가장자리에서 잘림
  ];

  // 깊이 → 불투명도 · 흐림
  function depthStyle(z, behindInfo) {
    var op;
    var blur;
    if (z >= 100) {
      op = 0.62; // 가장 앞 : 밝지만 초점 밖처럼 살짝 흐림
      blur = 1.6;
    } else if (z >= -50) {
      op = 0.55; // 초점이 맞는 거리 : 또렷하게
      blur = 0;
    } else if (z >= -300) {
      op = 0.3;
      blur = 0.8;
    } else {
      op = 0.15; // 멀리 : 어둡고 흐리게
      blur = 2.4;
    }
    if (behindInfo) op *= 0.45; // 정보 글자 뒤는 더 옅게 (가독성)
    return { op: op, blur: blur };
  }

  var $field = $("#hanja-field");
  $.each(HANJA, function (i, h) {
    var st = depthStyle(h.z, h.x < 760);
    $("<span class='hanja'></span>")
      .text(h.ch)
      .css({ left: h.x + "px", top: h.y + "px", fontSize: h.size + "px" })
      .attr(
        "style",
        function (_, old) {
          return (
            old +
            "--z:" + h.z + "px;" +
            "--ry:" + h.ry + "deg;" +
            "--blur:" + st.blur + "px;" +
            "--op:" + st.op + ";"
          );
        }
      )
      .appendTo($field);
  });

  /* =======================================================
     3. 물방울 만들기
     물방울 하나 = ① SVG 원(메타볼 몸체) ② 굴절 창(확대된 한자) ③ 투명 손잡이
     ======================================================= */
  var LENS_MAG = 1.35; // 물방울 안 한자 확대 배율
  var LENS_RATIO = 0.94; // 굴절 창 크기 (몸체보다 조금 작게 → 테두리 빛이 보이도록)

  // 처음 위치 : 서로 떨어져 있음 (반지름 r이 제각각, 투명도 op도 제각각)
  var START = [
    { x: 1180, y: 380, r: 64, op: 0.95 },
    { x: 1500, y: 300, r: 40, op: 0.85 },
    { x: 1720, y: 570, r: 78, op: 1.0 },
    { x: 1000, y: 640, r: 34, op: 0.8 },
    { x: 1360, y: 770, r: 52, op: 0.9 },
    { x: 1630, y: 860, r: 30, op: 0.75 },
    { x: 880, y: 300, r: 26, op: 0.7 },
    { x: 1120, y: 940, r: 44, op: 0.85 },
  ];

  var drops = [];
  var $gooGroup = $("#goo-group");
  var $lenses = $("#lenses");
  var $handles = $("#handles");

  function makeDrop(s) {
    var d = {
      x: s.x,
      y: s.y,
      tx: s.x, // 드래그 목표 위치 (부드럽게 따라감)
      ty: s.y,
      r: s.r, // 지금 보이는 반지름
      rTarget: s.r, // 목표 반지름 (합체 시 커짐)
      scale: 1, // hover 확대
      scaleTarget: 1,
      merging: null, // 다른 물방울에 흡수되는 중이면 정보가 들어감
      dirty: true,
    };

    // ① 메타볼 몸체
    d.circle = document.createElementNS(SVG_NS, "circle");
    $gooGroup[0].appendChild(d.circle);

    // ② 굴절 창 : 한자 무대를 복제해 확대
    d.$lens = $("<div class='lens'></div>").css("opacity", s.op).appendTo($lenses);
    d.$lensField = $field.clone().removeAttr("id").addClass("lens-field").appendTo(d.$lens);

    // ③ 손잡이
    d.$handle = $("<div class='handle'></div>").appendTo($handles);
    d.$handle.data("drop", d);

    drops.push(d);
    return d;
  }

  $.each(START, function (i, s) {
    makeDrop(s);
  });

  // 물방울 하나를 화면에 반영
  function renderDrop(d) {
    var R = d.r * d.scale;

    // ① 몸체
    d.circle.setAttribute("cx", d.x.toFixed(1));
    d.circle.setAttribute("cy", d.y.toFixed(1));
    d.circle.setAttribute("r", Math.max(0, R).toFixed(1));

    // ② 굴절 창 : 물방울 중심(d.x, d.y)의 한자가 창 중심에 오도록 확대·이동
    var L = R * LENS_RATIO;
    d.$lens[0].style.width = d.$lens[0].style.height = (L * 2).toFixed(1) + "px";
    d.$lens[0].style.transform = "translate(" + (d.x - L).toFixed(1) + "px," + (d.y - L).toFixed(1) + "px)";
    d.$lensField[0].style.transform =
      "translate(" + (L - LENS_MAG * d.x).toFixed(1) + "px," + (L - LENS_MAG * d.y).toFixed(1) + "px) scale(" + LENS_MAG + ")";

    // ③ 손잡이
    d.$handle[0].style.width = d.$handle[0].style.height = (R * 2).toFixed(1) + "px";
    d.$handle[0].style.transform = "translate(" + (d.x - R).toFixed(1) + "px," + (d.y - R).toFixed(1) + "px)";
  }

  function removeDrop(d) {
    d.circle.remove();
    d.$lens.remove();
    d.$handle.remove();
    drops.splice(drops.indexOf(d), 1);
  }

  /* =======================================================
     4. Hover · 드래그
     ======================================================= */
  var dragging = null; // 지금 잡고 있는 물방울
  var grabOffset = { x: 0, y: 0 }; // 잡은 지점과 물방울 중심의 차이

  // Hover : 살짝 커지고 하이라이트가 밝아짐
  $handles.on("mouseenter", ".handle", function () {
    var d = $(this).data("drop");
    if (!d || d.merging) return;
    d.scaleTarget = 1.06;
    $(this).addClass("hover");
    d.$lens.addClass("hover");
  });
  $handles.on("mouseleave", ".handle", function () {
    var d = $(this).data("drop");
    if (!d || d === dragging) return;
    d.scaleTarget = 1;
    $(this).removeClass("hover");
    d.$lens.removeClass("hover");
  });

  // 잡기
  $handles.on("pointerdown", ".handle", function (e) {
    var d = $(this).data("drop");
    if (!d || d.merging) return;
    e.preventDefault();
    dragging = d;
    var p = toStage(e.clientX, e.clientY);
    grabOffset.x = p.x - d.x;
    grabOffset.y = p.y - d.y;
    d.tx = d.x;
    d.ty = d.y;
    d.scaleTarget = 1.06;
    $(this).addClass("dragging hover");
    d.$lens.addClass("hover");
    // 잡은 물방울의 손잡이를 맨 위로
    $(this).appendTo($handles);
  });

  // 끌기 : 목표 위치만 바꾸고, 실제 이동은 렌더 루프에서 부드럽게
  $(document).on("pointermove", function (e) {
    if (!dragging) return;
    var p = toStage(e.clientX, e.clientY);
    var R = dragging.rTarget;
    dragging.tx = Math.max(R, Math.min(W - R, p.x - grabOffset.x));
    dragging.ty = Math.max(R, Math.min(H - R, p.y - grabOffset.y));
  });

  // 놓기
  $(document).on("pointerup pointercancel", function () {
    if (!dragging) return;
    var d = dragging;
    dragging = null;
    d.$handle.removeClass("dragging");
    // 손잡이 위에 그대로 있으면 hover 유지, 아니면 원래 크기로
    if (!d.$handle.is(":hover")) {
      d.scaleTarget = 1;
      d.$handle.removeClass("hover");
      d.$lens.removeClass("hover");
    }
  });

  /* =======================================================
     5. 연결 · 합체
     - 연결 : SVG 메타볼 필터가 가까운 원 사이에 액체 목을 자동으로 만듦
     - 합체 : 두 물방울이 충분히 겹치면, 흡수되는 쪽이 중심으로 끌려가며 줄어들고
              남는 쪽은 면적을 보존한 크기(√(r₁²+r₂²))까지 서서히 커짐
     - 합쳐진 물방울은 그대로 하나로 유지되고, 다른 물방울과 또 합쳐질 수 있음
     ======================================================= */
  var MERGE_DIST = 0.6; // 중심 거리가 (r₁+r₂)×이 값보다 가까우면 합체
  var MERGE_TIME = 520; // 흡수에 걸리는 시간(ms)

  function checkMerge(d) {
    for (var i = 0; i < drops.length; i++) {
      var o = drops[i];
      if (o === d || o.merging) continue;
      var dist = Math.hypot(d.x - o.x, d.y - o.y);
      if (dist < (d.r + o.r) * MERGE_DIST) mergeInto(d, o);
    }
  }

  function mergeInto(keep, gone) {
    // 남는 물방울 : 두 면적의 합만큼 커짐
    keep.rTarget = Math.sqrt(keep.rTarget * keep.rTarget + gone.rTarget * gone.rTarget);
    // 흡수되는 물방울 : 끌려가며 줄어듦
    gone.merging = { into: keep, t0: performance.now(), x0: gone.x, y0: gone.y, r0: gone.r };
    gone.scaleTarget = 1;
    gone.$handle.css("pointer-events", "none");
    // 합쳐진 물방울은 굴절 창이 더 또렷하게 (두 물방울 중 진한 쪽 투명도)
    keep.$lens.css("opacity", Math.max(+keep.$lens.css("opacity"), +gone.$lens.css("opacity")));
  }

  function easeInOut(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  /* =======================================================
     6. 렌더 루프
     움직이는 값이 있을 때만 다시 그림 → 가만히 있을 때 화면은 완전히 정지
     ======================================================= */
  function step(a, b, k) {
    var v = a + (b - a) * k;
    return Math.abs(b - v) < 0.05 ? b : v;
  }

  function frame() {
    var now = performance.now();

    for (var i = drops.length - 1; i >= 0; i--) {
      var d = drops[i];
      var before = d.x + "," + d.y + "," + d.r + "," + d.scale;

      if (d.merging) {
        // 흡수되는 중 : 남는 물방울 중심으로 끌려가며 줄어듦
        var m = d.merging;
        var p = Math.min(1, (now - m.t0) / MERGE_TIME);
        var e = easeInOut(p);
        d.x = m.x0 + (m.into.x - m.x0) * e;
        d.y = m.y0 + (m.into.y - m.y0) * e;
        d.r = m.r0 * (1 - e);
        if (p >= 1) {
          removeDrop(d);
          continue;
        }
      } else {
        // 드래그 중이면 마우스를 부드럽게 따라감
        if (d === dragging) {
          d.x = step(d.x, d.tx, 0.28);
          d.y = step(d.y, d.ty, 0.28);
        }
        // 합체로 커지는 중이면 서서히
        d.r = step(d.r, d.rTarget, 0.08);
        // hover 확대
        d.scale = step(d.scale, d.scaleTarget, 0.2);
      }

      if (d.dirty || before !== d.x + "," + d.y + "," + d.r + "," + d.scale) {
        renderDrop(d);
        d.dirty = false;
      }
    }

    if (dragging) checkMerge(dragging);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 확인용으로 상태 노출
  window.DROPS = drops;
});
