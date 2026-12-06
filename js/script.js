/* =========================================================
   A DROP of TIME — 김창열 회고전 인터랙티브 웹 포스터
   script.js

   ※ 이 파일을 통째로 다시 쓴 이유 (Figma "완성2" 반영)
      - (그 뒤 요청으로) 물결 라이브러리(jquery.ripples)를 다시 넣음 — 회색 + 한자 격자 배경 그림(assets/bg-hanja.png)이 굴절됨 (17번)
      - 화면은 브라우저 가로 · 세로 100% (창 크기에 맞춤)
      - 배경 한자 격자는 그림(assets/bg-hanja.png)으로 넣음
      - 방울이 "색깔별 4층"으로 바뀌어서, 방울 하나 = 색 조각 4~5개를 같이 움직이도록 바꿈
      그대로 살린 것 : 잡고 끌기 · 놓은 뒤 관성 · 드래그로 모으기 / 놓아서 퍼뜨리기 · 더블클릭 분리 · 개수 상한

   ※ Figma Group 16 · 17 반영
      - 방울 기본 모양 = Group 16 (첫 화면 · 떨어진 뒤)
      - 두 방울이 닿으면 (참고 영상처럼) — 14번
          모양을 다른 그림으로 바꾸지 않고, 색 층마다 같은 색끼리만 끈적하게 이어짐
          (파랑-파랑, 남색-남색, 시안-시안 : 그 색 층 안에서 두 방울 사이에 목이 생기고 goo 필터로 매끈하게 녹아 붙음)
          참고 영상에서 읽은 합쳐짐 규칙 (그대로 따름)
            ① 색마다 따로 한 층 — 같은 색끼리만 녹아 이어지고, 다른 색끼리는 번지거나 섞인 중간색이 생기지 않음
            ② 층의 위아래 순서는 모든 방울이 같음 (navy → blue → cyan) — 겹치면 위 색이 아래 색을 덮을 뿐 → 겹친 자리가 새 무늬
            ③ (테두리는 요청에 따라 없앰 — 붙은 덩어리를 감싸는 선 없음)
            ④ 안쪽 색은 방울 가운데에 있지 않고 치우쳐 있어서, 가까이 온 같은 색끼리만 다리가 생기고 먼 것은 따로 남음
            ⑤ 다른 그림으로 바꿔 끼우지 않음 — 합쳐진 모양 = 원래 방울들을 합친 것 + 그 사이 목
          끌어서 벌리면 목이 길고 가늘어지다가 끊어짐
      - 방울이 이웃 쪽으로 길쭉해지거나 찌그러지는 변형은 넣지 않음 — 부딪친 순간 젤리처럼 꿀렁이는 것(19번)만 예외

   - 방울 32개 (떠다니는 22개 + 화면 가장자리에 반쯤 걸쳐 고정된 10개) : 평소엔 거의 멈춘 듯 떠다님
   - 물 위를 드래그 → 커서 주변 방울이 커서 쪽으로 모임 / 놓으면 사방으로 퍼짐
   - 방울을 잡고 드래그 → 방울이 마우스를 부드럽게 따라옴, 놓으면 관성으로 미끄러짐
   - 방울끼리 부딪치면 → 합쳐지지 않고 공처럼 서로 튕겨 나감 (가장자리에 고정된 방울은 꿈쩍 않고 부딪친 쪽만 튕김 — 19번)
     ※ 아래 "합쳐짐 규칙"은 이제 더블클릭으로 나뉜 조각이 다시 붙을 때만 쓰임
   - 방울을 더블클릭하면 → 0.75배 둘로 나뉨
                         (둘 다 목이 늘어나다 끊어지며 갈라짐)

   ※ 좌표 단위 : Figma 프레임 기준 px (가로 1512)
      화면 너비를 1512 로 보고(U = 화면 px / Figma px), 세로는 화면 비율만큼 (FH = 화면 높이 / U)
      방울 SVG 의 viewBox 를 "0 0 1512 FH" 로 맞춰 둬서 방울은 Figma px 그대로 그림
      방울 자리는 화면 가로 · 세로 비율(%)로 벌어지고, 방울 크기는 화면 너비에 맞춰 커지고 작아짐

   ※ 수업 외 기능 (파일 전체에서 반복해서 쓰는 것들 — 한 번에 모아 적음)
      - Math.sqrt : 두 점 사이 거리 (피타고라스), Math.min / Math.max : 값의 상한 · 하한
      - Math.cos / Math.sin / Math.PI / Math.acos / Math.atan2 / Math.abs : 떠다님 · 합쳐진 모양 방향 · 목 모양(각도) 계산
      - 문자열 .split() · .charAt() · Number() : data-cores 에서 숫자 꺼내기, 한자 줄에서 글자 하나 꺼내기
      - 배열 .push() .indexOf() .splice() : 방울 · 연결 목록 관리
      - 객체 { } : 방울마다 위치 · 속도 · 크기, 색깔별 조각을 기억해 두려고 씀
      - jQuery .data() .clone() .appendTo() .attr() .first() : 방울 자리 읽기 · 복제 · 필터 칸 옮기기 · SVG 이동
      그 밖의 수업 외 기능은 쓴 줄에 따로 주석을 달아 둠
   ========================================================= */

$(document).ready(function () {
  /* ===== 0. 닿았을 때 같은 색끼리 잇기 설정 ===== */

  // 방울 안에서 색마다 차지하는 자리 [오른쪽으로, 아래로, 크기] — 모두 "기준 원 반지름"에 곱하는 비율
  // 두 방울에 같은 색이 있으면 이 자리끼리 그 색 목으로 이어짐 (a 모양 둘이 닿으면 파랑끼리 · 아래 남색끼리 둘 다)
  // Group 16 모양 3가지를 32개로 늘려 화면을 채움 (자리 · 크기는 index.html 의 data-x · y · w · h)
  //   drop12 ~ 16 · drop28 ~ 32 는 화면 가장자리에 반쯤 걸쳐 고정됨 (data-edge) — 잡을 수 없고 움직이지 않음, 다른 방울이 부딪치면 튕겨 나감
  //   a 모양(파랑 + 아래 남색) : drop1 · 4 · 8 · 11 · 14 · 16 · 19 · 22 · 25 · 30 · 32
  //   b 모양(시안 원) : drop2 · 5 · 7 · 10 · 12 · 17 · 21 · 24 · 26 · 28 · 31
  //   c 모양(파랑 물방울) : drop3 · 6 · 9 · 13 · 15 · 18 · 20 · 23 · 27 · 29
  var SPOT_A = { blue: [0, 0, 0.95], navy: [0.06, 0.78, 0.42] };
  var SPOT_B = { cyan: [0, 0, 1] };
  var SPOT_C = { blue: [-0.03, 0, 0.95] };
  var COLOR_SPOT = {
    drop1: SPOT_A,
    drop2: SPOT_B,
    drop3: SPOT_C,
    drop4: SPOT_A,
    drop5: SPOT_B,
    drop6: SPOT_C,
    drop7: SPOT_B,
    drop8: SPOT_A,
    drop9: SPOT_C,
    drop10: SPOT_B,
    drop11: SPOT_A,
    drop12: SPOT_B,
    drop13: SPOT_C,
    drop14: SPOT_A,
    drop15: SPOT_C,
    drop16: SPOT_A,
    drop17: SPOT_B,
    drop18: SPOT_C,
    drop19: SPOT_A,
    drop20: SPOT_C,
    drop21: SPOT_B,
    drop22: SPOT_A,
    drop23: SPOT_C,
    drop24: SPOT_B,
    drop25: SPOT_A,
    drop26: SPOT_B,
    drop27: SPOT_C,
    drop28: SPOT_B,
    drop29: SPOT_C,
    drop30: SPOT_A,
    drop31: SPOT_B,
    drop32: SPOT_A,
  };

  var CHANGE_TIME = 0.6; // 닿은 뒤 같은 색 목이 다 굵어지기까지 걸리는 시간(초)
  var MERGE_HOLD = 1.15; // 붙은 두 방울 거리가 "붙어 있을 때 거리 × 이 값"까지는 목이 다 굵은 채로 유지
  var MERGE_LET_GO = 0.35; //  그보다 (× 이 값만큼) 더 벌어지면 목이 가장 가늘어짐 (NECK_STRETCH 에서 끊어짐)
  var FLOW_START = 0.35; // 가장 가늘 때 목의 굵기 (색 자리 크기의 비율) → 다 이어지면 1

  // 배경 물결 (jquery.ripples — 17번) : 마우스를 움직이면 지나간 자리에 물결이 퍼지며 한자 격자가 굴절됨
  var RIPPLE_RESOLUTION = 400; // 물결 계산 해상도 (클수록 매끄럽지만 무거움)
  var RIPPLE_DROP_RADIUS = 0.5; // 기본 물결 크기
  var RIPPLE_PERTURBANCE = 0.02; // 배경이 굴절되는 정도 (클수록 물 흐름이 잘 보임)
  var HOVER_RADIUS = 5; // 마우스를 움직일 때 생기는 물결 크기 (Figma px)
  var HOVER_STRENGTH = 0.05; // 그 세기 (클수록 진함)
  var RIPPLE_GAP = 50; // 마우스가 이만큼(Figma px) 움직여야 다음 물결 하나 (연달아 쏟아지지 않게)
  var RIPPLE_WAIT = 0.35; // 물결 하나 뒤 최소 이 시간(초)은 쉼
  var CLICK_RADIUS = 5; // 누르는 순간 생기는 물결 크기
  var CLICK_STRENGTH = 0.08; // 그 세기

  /* ===== 1. 직접 조정하기 좋은 값 ===== */


  // goo 필터 (같은 색끼리 녹아 붙는 효과) — 값이 클수록 멀리서도 이어지지만 무거워짐
  var RIM_BLUR = 8; // 흰 테두리 흐림 (8 ~ 12)
  var INNER_BLUR = 9; // 안쪽 색 흐림 — 클수록 같은 색끼리 넓게 녹아 하나가 됨 (6 ~ 12)
  var GOO_MATRIX = "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"; // 마지막 두 수 : 가장자리 또렷함 · 두께 (-10 이면 원래 테두리 자리 그대로)
  var GOO_AREA = 1.3; // 흐리게 할 범위 : 가까이 있거나 붙은 방울 둘레 (기준 원 반지름 × 이 값) — 방울 전체가 녹아 붙도록 넉넉히

  // 방울 개수
  var MAX_DROPS = 48; // 분리해도 이 개수를 넘지 않음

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
  var FLOAT_MOVE = 12; // 떠다니는 거리 (Figma px)
  var FLOAT_TURN = 2; // 기우는 각도 (도)
  var FLOAT_SIZE = 0.02; // 커졌다 작아지는 비율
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
  var LAYERS = ["rim", "navy", "blue", "cyan"]; // goo 색 층 (아래 → 위)

  /* ===== 2. 요소 · 화면 배율 ===== */
  var $stage = $(".stage");
  var $water = $(".water"); // 물결이 생기는 배경 (jquery.ripples 적용 — 17번)
  var U = 1; // 화면 px / Figma px (= 화면 너비 / 1512)
  var FW = FRAME_W; // 화면 전체 크기를 Figma px 로 잰 값 (가로는 항상 1512)
  var FH = FRAME_H; // 세로는 화면 비율에 따라 달라짐

  // goo 필터 값을 위 상수로 맞춤
  $("#goo-rim feGaussianBlur").attr("stdDeviation", RIM_BLUR);
  $("#goo-inner feGaussianBlur").attr("stdDeviation", INNER_BLUR);
  $(".drops feColorMatrix").attr("values", GOO_MATRIX);

  // 창 크기가 바뀔 때마다 배율 · 방울 SVG 크기를 다시 맞춤 (화면 가로 · 세로 100% — 물결 배경은 jquery.ripples 가 스스로 맞춤)
  // (Safari는 CSS 의 100vw 값을 글자 크기에서 제대로 다시 계산하지 않아 글자가 작게 나오는 일이 있어서,
  //  JS 가 정확한 px 숫자로 다시 넣음)
  function updateScale() {
    U = $(window).width() / FRAME_W;
    FH = $(window).height() / U;
    $stage.css("--u", U + "px"); // 수업 외 기능: CSS 변수를 jQuery .css로 바꾸기 — 위 Safari 문제 때문
    $stage.css("--vw", $(window).width() / 100 + "px"); // 수업 외 기능: CSS 변수를 jQuery .css로 바꾸기 — 글자 조절판의 vw 도 같은 Safari 문제 때문
    $(".drops").attr("viewBox", "0 0 " + FW + " " + FH);
  }
  updateScale();
  $(window).on("resize", updateScale);

  /* ===== 3. 방울 상태 만들기 =====
     parts  : 이 방울의 색 조각 { rim, navy, blue, cyan, eye } (전부 같이 움직임)
     x, y   : 원래 자리에서 옮겨 간 거리 (Figma px)
     homeX, homeY : Figma 에서의 원래 자리 중심 (화면 비율에 맞춰 centerX · centerY 가 벌려서 씀)
     scale  : 지금 배율, targetScale : 천천히 맞춰 갈 배율 (갑자기 커지거나 작아지지 않게)
     parent : 분리로 생긴 조각이면 → 원래 방울 (다시 만나면 녹아 하나로 돌아감)
     spots  : 색마다 차지하는 자리 (0번 COLOR_SPOT) — 같은 색끼리 이어지는 목의 양 끝
     active : 지금 goo 필터 칸에 들어가 있는가 */
  var drops = [];
  var links = []; // 붙어 있는 방울 쌍 { a, b, phase, age, show } (한 번 닿은 뒤 끊어질 때까지, age : 붙어 있던 시간, show : 같은 색 목이 굵어진 정도 — 14번)

  var $active = {}; // 색 층마다 goo 필터 칸
  for (var n = 0; n < LAYERS.length; n++) {
    $active[LAYERS[n]] = $(".goo-" + LAYERS[n] + " .active");
  }

  // 방울 이름이 같은 조각을 색 층마다 하나씩 모음
  function partsOf(name) {
    var parts = {};
    for (var k = 0; k < LAYERS.length; k++) {
      parts[LAYERS[k]] = $(".goo-" + LAYERS[k] + " .part[data-drop='" + name + "']");
    }
    parts.eye = $(".eye .part[data-drop='" + name + "']"); // 눈동자가 없는 방울은 빈 묶음
    return parts;
  }

  // 색 층마다 : 원래 조각(.idle, 필터 없음, 항상 보임) + goo 칸(.active)에 넣을 복사본(평소엔 숨김)
  // 두 개를 한 묶음으로 두어서 drawDrop 이 같은 transform 을 한 번에 줌
  function withCopies(parts) {
    for (var k = 0; k < LAYERS.length; k++) {
      var $copy = parts[LAYERS[k]].clone();
      $copy.attr("display", "none");
      $active[LAYERS[k]].append($copy);
      parts[LAYERS[k]] = parts[LAYERS[k]].add($copy);
    }
    return parts;
  }

  // 흰 테두리 층에는 모든 방울이 하나씩 있으므로 여기서 방울 이름과 자리(data-x · y · w · h)를 읽음
  $(".goo-rim .part").each(function () {
    var $el = $(this);
    var w = $el.data("w");
    var h = $el.data("h");
    // data-cores "x,y,r x,y,r" → [{x, y, r}, ...] : 기준 원 (테두리 안에 꼭 들어가는 원)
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
      dying: false, // 원래 방울 속으로 녹아 사라지는 중인가?
      phase: drops.length * 1.7, // 떠다님 시작점 (방울마다 다르게)
      fx: 0, // 지금 떠다님으로 옮겨 간 거리
      fy: 0,
      pulse: 0, // 남은 "꿀꺽" 시간
      jiggle: 0, // 남은 꿀렁임 시간 (19번 부딪침)
      jiggleSize: 0, // 이번 꿀렁임 크기 (부딪친 빠르기만큼)
      jiggleTurn: 0, // 부딪친 방향 (도) — 이 방향으로 눌렸다 늘어났다 함
      merged: 0, // 다른 방울과 붙어 있는 정도 (0 → 1 로 천천히 바뀜, 원래 자리로 돌아가는 힘을 줄임)
      active: false,
      fixed: $el.data("edge") === 1, // 가장자리에 고정된 방울인가 (잡을 수 없고 움직이지 않음)
    });
  });

  // 방울의 지금 중심 (Figma 좌표) — 원래 자리는 화면 가로 · 세로 비율로 벌어짐
  function centerX(d) {
    return (d.homeX * FW) / FRAME_W + d.x;
  }
  function centerY(d) {
    return (d.homeY * FH) / FRAME_H + d.y;
  }

  // 방울 d 의 기준 원 c 를 지금 위치 · 크기로 바꿈
  function coreNow(d, c) {
    return {
      x: centerX(d) + d.fx + (c.x - d.homeX) * d.scale,
      y: centerY(d) + d.fy + (c.y - d.homeY) * d.scale,
      r: c.r * d.scale,
    };
  }

  // (px, py)를 누르고 있는 방울 찾기 — 기준 원으로 계산 (투명한 모서리를 눌러도 잡히지 않게)
  // 겹치면 배열 뒤쪽 방울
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
  var held = null; // 잡고 있는 방울
  var grabDX = 0; // 잡은 지점과 방울 중심의 차이 (잡은 자리 그대로 따라오게)
  var grabDY = 0;

  // 마우스 위치 → Figma 좌표
  function framePoint(e) {
    var offset = $stage.offset();
    return { x: (e.pageX - offset.left) / U, y: (e.pageY - offset.top) / U };
  }

  $stage.on("mousedown", function (e) {
    e.preventDefault(); // 이미지 끌기 같은 브라우저 기본 동작 막기
    var p = framePoint(e);
    mouse.down = true;
    mouse.moved = 0;
    mouse.x = p.x;
    mouse.y = p.y;
    held = findDrop(p.x, p.y);
    waterDrop(p.x, p.y, CLICK_RADIUS, CLICK_STRENGTH); // 누르는 순간 조금 큰 물결 (17번)
    if (held) {
      grabDX = p.x - centerX(held);
      grabDY = p.y - centerY(held);
      $stage.addClass("grabbing");
    }
  });

  // 화면 밖까지 드래그해도 이어지도록 document에 걸음
  $(document).on("mousemove", function (e) {
    var p = framePoint(e);
    var dx = p.x - mouse.x;
    var dy = p.y - mouse.y;
    var dist = Math.sqrt(dx * dx + dy * dy);

    // 배경 물결 : 마우스가 RIPPLE_GAP 만큼 움직이고 RIPPLE_WAIT 초가 지났을 때만 하나 (17번 — 드문드문, 정신없지 않게)
    var rx = p.x - lastRipple.x;
    var ry = p.y - lastRipple.y;
    if (rippleRest <= 0 && Math.sqrt(rx * rx + ry * ry) > RIPPLE_GAP) {
      waterDrop(p.x, p.y, HOVER_RADIUS, HOVER_STRENGTH);
      lastRipple = { x: p.x, y: p.y };
      rippleRest = RIPPLE_WAIT;
    }

    if (mouse.down) {
      mouse.moved = mouse.moved + dist;
      // 드래그 빠르기 (갑자기 튀지 않게 부드럽게 섞음)
      mouse.speed = mouse.speed * 0.7 + dist * 0.3;
    } else if (findDrop(p.x, p.y)) {
      // 방울 위면 잡을 수 있다는 손 모양
      $stage.addClass("can-grab");
    } else {
      $stage.removeClass("can-grab");
    }

    mouse.x = p.x;
    mouse.y = p.y;
  });

  // 놓기 : 화면 밖에서 놓아도 끝나도록 document에 걸음
  $(document).on("mouseup", function () {
    if (mouse.down) {
      mouse.down = false;
      // 물 위를 드래그했다가 놓았을 때만 퍼지기 (그냥 클릭 · 방울을 잡았다 놓은 경우는 제외 → 붙은 방울은 붙은 채로)
      if (mouse.moved > CLICK_SLOP && !held) {
        spread(mouse.x, mouse.y);
      }
      held = null;
      $stage.removeClass("grabbing");
    }
  });

  // 더블클릭 : 붙어 있던 덩어리면 원래 방울들로 가르고, 혼자인 방울이면 둘로 나눔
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

  /* ===== 5. 퍼지기 (놓는 순간) =====
     커서 주변 방울을 커서 반대쪽으로 밀어냄 (가까울수록 세게)
     → 붙어 있던 덩어리도 방울마다 다른 방향으로 밀려서, 목이 늘어났다 끊어지며 조각으로 갈라짐 */
  function spread(px, py) {
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      if (!d.dying && d !== held && !d.fixed) {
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

  /* ===== 6. 붙은 방울 목록 다루기 ===== */

  // a, b 가 붙어 있으면 그 연결, 아니면 null
  function linkOf(a, b) {
    for (var i = 0; i < links.length; i++) {
      if ((links[i].a === a && links[i].b === b) || (links[i].a === b && links[i].b === a)) {
        return links[i];
      }
    }
    return null;
  }

  // d 와 이어진 방울을 모두 모음 (연결을 따라가며 = 한 덩어리)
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

  // 부모와 조각 사이인가? (분리로 생긴 관계)
  function family(a, b) {
    return a.parent === b || b.parent === a;
  }

  // 두 방울 a, b 에서 가장 가까운 기준 원 한 쌍 (지금 위치 · 크기)
  // 원래 방울과 나뉜 조각은 모양이 같으므로 "같은 자리의 원"끼리만 비교 (목이 두 조각 사이에 곧게 늘어나게)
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
        var gap = dist - ca.r - cb.r; // 두 원 사이의 틈 (겹치면 음수)
        if (best === null || gap < best.gap) {
          best = { a: ca, b: cb, dx: dx, dy: dy, dist: dist, gap: gap };
        }
      }
    }
    return best;
  }

  /* ===== 7. 녹아 붙기 (합체) =====
     방울 둘을 "기준 원"(data-cores)끼리 비교함. 겹친 모양은 goo 필터가 같은 색끼리 이어 주고, 목은 11번이 그림.
     ① 가까워지면 : 서로 쏙 끌려감
     ② 기준 원끼리 닿으면 : 붙음 (links) — 그 순간 "꿀꺽"
     ③ 붙어 있는 동안 : 고무줄처럼 FUSE_REST 거리를 지키려 함 (숨 쉬듯 조금씩 출렁)
        → 하나를 끌면 다른 하나가 같이 흘러옴
     ④ 빠르게 끌어 NECK_STRETCH 거리보다 멀어지면 : 목이 가늘어지다 끊어지고 떨어짐
     분리 직후(cooldown)에는 ①②③을 쉬어서, 목만 늘어나다 끊어짐 */

  // 두 방울 a, b 를 서로 끌어당기는 힘 (power가 음수면 밀어냄, 잡고 있는 방울은 마우스가 움직이므로 제외)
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

  /* ===== 19. 공처럼 튕기기 =====
     서로 다른 두 방울의 기준 원이 겹치면 → 조금씩 떼어 놓고(말랑하게), 다가오던 빠르기를 살짝만 반대로 돌려 가볍게 튕김
     빠르게 부딪치면 둘 다 부딪친 방향으로 눌렸다 늘어났다 젤리처럼 꿀렁 — 물방울처럼, 세게 부딪칠수록 크게
     가장자리에 고정된 방울 · 잡고 있는 방울은 벽처럼 꿈쩍 않고, 부딪친 쪽만 튕겨 나감
     (nx, ny : a → b 방향, overlap : 겹친 거리) */
  function bounce(a, b, nx, ny, overlap) {
    var aFree = a !== held && !a.fixed;
    var bFree = b !== held && !b.fixed;
    var share = aFree && bFree ? 0.5 : 1; // 둘 다 움직이면 반씩, 하나만 움직이면 그쪽이 다
    var push = 0; // 다가오던 빠르기를 되돌릴 양
    var closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; // 음수면 서로 다가오는 중
    if (closing < 0) {
      push = -(1 + BOUNCE) * closing * share;
      if (closing < -BUMP_SPEED) {
        // 부딪친 순간 둘 다 부딪친 방향으로 눌렸다 늘어났다 꿀렁 — 세게 부딪칠수록 크게
        a.jiggle = JIGGLE_TIME;
        b.jiggle = JIGGLE_TIME;
        a.jiggleSize = JIGGLE_SIZE * Math.min(BUMP_MAX, -closing / BUMP_SPEED);
        b.jiggleSize = a.jiggleSize;
        a.jiggleTurn = (Math.atan2(ny, nx) * 180) / Math.PI; // 라디안 → 도 (SVG rotate 는 도 단위)
        b.jiggleTurn = a.jiggleTurn;
      }
    }
    overlap = overlap * SOFT_PUSH; // 한 번에 다 떼지 않고 조금씩 → 말랑하게 떨어짐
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
          var sum = c.a.r + c.b.r; // 두 기준 원 반지름의 합
          var dist = Math.max(c.dist, 1);
          var nx = c.dx / dist; // a → b 방향
          var ny = c.dy / dist;
          var related = family(a, b);
          var cooling = a.cooldown > 0 || b.cooldown > 0;
          var link = linkOf(a, b);

          if (!link && !related && c.gap < 0) {
            // ① 서로 다른 방울이 닿으면 합쳐지지 않고 공처럼 튕김 (19번)
            bounce(a, b, nx, ny, -c.gap);
          } else if (link && c.dist >= sum * NECK_STRETCH) {
            // ④ 너무 멀어짐 → 목이 끊어지고 떨어짐
            links.splice(links.indexOf(link), 1);
          } else if (link && !cooling) {
            // ③ 붙어 있는 동안 : 정해진 거리로 돌아가려는 고무줄 힘 + 출렁임 줄이기
            //    (원래 방울과 그 조각은 거리 0 = 완전히 겹쳐 하나가 되려 함)
            //    붙어 있던 시간(age)이 길수록 거리가 MERGE_TIGHT 배까지 줄어 → 천천히 하나로 뭉침 (가)
            link.age = link.age + dt;
            var tight = 1 - (1 - MERGE_TIGHT) * Math.min(1, link.age / MERGE_TIME);
            var rest = related ? 0 : sum * FUSE_REST * tight * (1 + LINK_WOBBLE * Math.sin(time * WOBBLE_SPEED + link.phase));
            var power = LINK_POWER * (dist - rest);
            if (a !== held && b !== held) {
              power = power + LINK_DAMP * ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny); // 둘이 멀어지는 빠르기만큼 붙잡음
            }
            pushPair(a, b, nx, ny, power, dt);

            // 나뉜 조각이 원래 방울과 충분히 겹치면 → 조각은 원래 방울 속으로 녹아 사라지고 원래 방울은 다시 커짐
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

  // 붙어 있던 덩어리 → 덩어리 가운데에서 바깥쪽으로 방울마다 밀어냄
  // 연결은 그대로 두고 잠깐 당기지 않게만 함 → 목이 늘어나다 NECK_STRETCH 에서 끊어짐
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
    // 붙어 있던 두 방울끼리도 서로 반대로 밀어냄
    // (3개 이상 덩어리는 가운데에서 같은 쪽으로 밀리는 방울끼리 가까이 남아 금방 다시 붙어 버려서)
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

  // 혼자인 방울 → 복제해서 둘로 만들고, 각각 작아지며 angle 방향 양쪽으로 밀려남
  // 처음엔 같은 자리에 겹쳐 붙어 있다가 벌어지면서 목이 늘어났다 끊어짐
  function split(d, angle) {
    var newScale = d.targetScale * SPLIT_SCALE;
    if (d.dying || drops.length >= MAX_DROPS || newScale < MIN_SPLIT_SCALE * DROP_SIZE) {
      return; // 개수 상한이거나 너무 작으면 나누지 않음
    }

    // 원래 색 조각을 하나씩 복제해서, 각자 원래 있던 칸 맨 위에 붙임 (goo 칸 복사본은 withCopies 가 새로 만듦)
    var copy = {};
    for (var key in d.parts) { // 수업 외 기능: for...in — 객체의 색 이름(rim, navy …)을 하나씩 돌려고 씀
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
      scale: d.scale, // 지금 크기에서 시작해 천천히 작아짐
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
    links.push({ a: d, b: piece, phase: 0, age: 0, show: 1 }); // 처음부터 붙어 있음 → 벌어지며 목이 늘어나다 끊어짐

    d.vx = d.vx - pushX;
    d.vy = d.vy - pushY;
    d.targetScale = newScale;
    d.cooldown = SPLIT_COOLDOWN;
  }

  /* ===== 9. 필터 칸 고르기 =====
     다른 방울과 가까이 있거나 붙은 방울만 goo 필터 칸의 복사본을 보이게 하고, 필터 범위를 그 방울들 둘레로 좁힘
     ※ 예전의 "이웃 쪽으로 길쭉해지기 · 안쪽 색 쏠림 · 일렁임"은 빼고 다시 넣지 않음 */
  function gooDrops(dt) {
    var area = null; // goo 필터로 흐리게 할 범위 (가까이 있거나 붙은 방울 전체 — 아래 gooArea 참고)
    for (var i = 0; i < drops.length; i++) {
      var d = drops[i];
      var near = d.dying;
      var linked = false; // 다른 방울과 붙어 있는가
      for (var j = 0; j < drops.length; j++) {
        var e = drops[j];
        // 붙어 있는 짝(더블클릭으로 나뉜 조각)만 goo 로 녹여 이음 — 서로 다른 방울은 튕기기만 해서 녹지 않음 (19번)
        if (e !== d && !e.dying && !d.dying && linkOf(d, e)) {
          near = true;
          linked = true;
        }
      }
      if (near && !d.dying) {
        area = gooArea(area, coreNow(d, d.cores[0]));
      }
      // 붙어 있는 정도를 천천히 맞춤 (10번에서 원래 자리로 돌아가는 힘을 줄이는 데 씀)
      d.merged = d.merged + ((linked ? 1 : 0) - d.merged) * Math.min(1, MERGE_FADE * dt);

      setActive(d, near);
    }

    // goo 필터는 가까운 방울들 둘레 사각형 안에서만 그림 (밖은 아래의 원래 조각이 그대로 보임) → Safari 에서도 가볍게
    // 닿는 곳이 없으면 크기 0 → 필터 칸은 아무것도 그리지 않음
    if (area === null) {
      area = { x1: 0, y1: 0, x2: 0, y2: 0 };
    }
    $("#goo-rim, #goo-inner").attr({ x: area.x1, y: area.y1, width: area.x2 - area.x1, height: area.y2 - area.y1 });
  }

  // 방울 둘레 사각형을 area 에 더함 (중심 = 기준 원 중심, 반 변 = 반지름 × GOO_AREA)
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

  // 가까이 있거나 붙은 방울만 goo 칸의 복사본을 보이게 함 (묶음의 마지막 = 복사본)
  function setActive(d, on) {
    if (d.active !== on) {
      d.active = on;
      for (var k = 0; k < LAYERS.length; k++) {
        d.parts[LAYERS[k]].last().attr("display", on ? "inline" : "none");
      }
    }
  }

  /* ===== 10. 매 프레임 움직임 ===== */

  // 방울 하나 움직이기 (dt : 지난 프레임부터 흐른 시간, 초)
  function moveDrop(d, dt) {
    // (0) 가장자리에 고정된 방울 : 제자리 (떠다님 · 꿀꺽은 그대로)
    if (d.fixed) {
      d.cooldown = d.cooldown - dt;
      d.pulse = Math.max(0, d.pulse - dt);
      d.jiggle = Math.max(0, d.jiggle - dt);
      return;
    }

    var cx = centerX(d);
    var cy = centerY(d);

    // (1) 원래 방울 속으로 녹는 중 : 그 방울 중심 쪽으로 가며 작아짐 → 다 작아지면 삭제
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
      // 원래 자리로 아주 천천히 (붙어 있는 동안은 거의 안 끌림 → 서로 제자리로 가려다 늘어나지 않고 그 자리에서 뭉침)
      var home = HOME_PULL * (1 - MERGE_STAY * d.merged);
      var ax = -d.x * home;
      var ay = -d.y * home;

      // 물 위를 드래그 중이면 커서 쪽으로 끌려옴
      // (방울을 잡고 끌 때는 주변 방울을 끌어오지 않음 → 붙은 방울만 목으로 이어져 따라옴)
      if (mouse.down && !held && mouse.moved > CLICK_SLOP) {
        var power = GATHER_POWER * (1 + Math.min(1, mouse.speed / DRAG_FAST) * GATHER_SPEED_BONUS);
        var gx = mouse.x - cx;
        var gy = mouse.y - cy;
        var gd = Math.sqrt(gx * gx + gy * gy);
        if (gd > 1 && gd < GATHER_RADIUS) {
          var pull = power * (1 - gd / GATHER_RADIUS); // 가까울수록 셈
          ax = ax + (gx / gd) * pull;
          ay = ay + (gy / gd) * pull;
        }
      }

      // 중심이 화면 밖으로 나가면 안쪽으로
      if (cx < 0) ax = ax - cx * WALL_PULL;
      if (cx > FW) ax = ax - (cx - FW) * WALL_PULL;
      if (cy < 0) ay = ay - cy * WALL_PULL;
      if (cy > FH) ay = ay - (cy - FH) * WALL_PULL;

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

    // 크기는 목표 크기로 천천히, 남은 시간들은 줄여 감
    d.scale = d.scale + (d.targetScale - d.scale) * Math.min(1, 4 * dt);
    d.cooldown = d.cooldown - dt;
    d.pulse = Math.max(0, d.pulse - dt);
    d.jiggle = Math.max(0, d.jiggle - dt);
  }

  /* ===== 11. 목 모양 계산 =====
     두 원 사이를 잇는 목 모양 (14번이 같은 색 자리끼리 이을 때 씀)
     닿아 있을 땐 굵게, 멀어질수록 가늘어지다가 NECK_STRETCH 거리에서 끊어짐
     (두 원 사이를 잇는 곡선 = 메타볼 방식 : 각 원에서 목이 시작되는 점 2개씩 + 그 사이를 곡선으로)
     수업 외 기능: SVG path 의 d 문자열 (M 이동, C 곡선, L 직선, Z 닫기) — 목 모양을 JS로 그리려고 씀 */

  // 점 c 에서 angle 방향으로 r 만큼 간 점
  function polar(c, angle, r) {
    return { x: c.x + Math.cos(angle) * r, y: c.y + Math.sin(angle) * r };
  }

  // 점 → path 에 넣을 "x y" 글자
  function xy(p) {
    return p.x + " " + p.y;
  }

  // 두 원 a, b 를 잇는 목 모양 (path 문자열). 너무 멀거나 한 원이 다른 원 안에 있으면 ""
  function neckShape(a, b) {
    var dx = b.x - a.x;
    var dy = b.y - a.y;
    var dist = Math.sqrt(dx * dx + dy * dy);
    var reach = (a.r + b.r) * NECK_STRETCH;
    if (dist >= reach || dist <= Math.abs(a.r - b.r)) {
      return "";
    }

    // 두 원이 겹쳐 있으면, 겹친 부분의 각도만큼 목 시작점을 벌림
    var ua = 0;
    var ub = 0;
    if (dist < a.r + b.r) {
      ua = Math.acos((a.r * a.r + dist * dist - b.r * b.r) / (2 * a.r * dist));
      ub = Math.acos((b.r * b.r + dist * dist - a.r * a.r) / (2 * b.r * dist));
    }

    // 붙은 정도 (닿아 있으면 1, 끊어지는 거리에서 0) → 멀어질수록 목이 가늘어짐
    var hold = Math.min(1, (reach - dist) / (reach - a.r - b.r));
    var v = NECK_SPREAD * hold;

    var base = Math.atan2(dy, dx); // a → b 방향
    var spread = Math.acos((a.r - b.r) / dist);
    var a1 = base + ua + (spread - ua) * v; // a 원 위의 목 시작점 (양쪽)
    var a2 = base - ua - (spread - ua) * v;
    var b1 = base + Math.PI - ub - (Math.PI - ub - spread) * v; // b 원 위의 목 시작점 (양쪽)
    var b2 = base - Math.PI + ub + (Math.PI - ub - spread) * v;

    // 곡선 손잡이 길이 (가까울수록 짧게 → 목이 자연스럽게 오목해짐)
    var handle = Math.min(v * NECK_HANDLE, dist / (a.r + b.r)) * Math.min(1, (dist * 2) / (a.r + b.r));
    var ha = a.r * handle;
    var hb = b.r * handle;

    var pa1 = polar(a, a1, a.r);
    var pa2 = polar(a, a2, a.r);
    var pb1 = polar(b, b1, b.r);
    var pb2 = polar(b, b2, b.r);

    // a 의 한쪽 → (곡선) → b 의 한쪽 → (직선) → b 의 다른 쪽 → (곡선) → a 의 다른 쪽 → 닫기
    return (
      "M" + xy(pa1) +
      " C" + xy(polar(pa1, a1 - Math.PI / 2, ha)) + " " + xy(polar(pb1, b1 + Math.PI / 2, hb)) + " " + xy(pb1) +
      " L" + xy(pb2) +
      " C" + xy(polar(pb2, b2 - Math.PI / 2, hb)) + " " + xy(polar(pa2, a2 + Math.PI / 2, ha)) + " " + xy(pa2) +
      " Z"
    );
  }

  /* ===== 12. 방울 그리기 =====
     색 조각마다 같은 transform : 지금 자리로 옮김 → 떠다니며 기울기 · 크기 → 원래 자리 기준으로 되돌림
     (모양은 원래 비율 그대로 — 세게 부딪친 순간의 젤리 꿀렁임(19번)만 잠깐 눌렸다 늘어났다 함) */
  function drawDrop(d, time) {
    var t = time * FLOAT_SPEED + d.phase;

    // 평소 떠다님 (예전 CSS 떠다님 애니메이션과 같은 크기)
    d.fx = FLOAT_MOVE * Math.sin(t * 0.9);
    d.fy = FLOAT_MOVE * Math.sin(t * 0.73 + 1.3);
    var turn = FLOAT_TURN * Math.sin(t * 0.6 + 2.1);

    // "꿀꺽" : 붙는 순간 부풀었다가 살짝 줄어든 뒤 제자리로
    var p = 1 - d.pulse / PULSE_TIME;
    var gulp = d.pulse > 0 ? PULSE_SIZE * Math.sin(p * Math.PI * 2) * (1 - p) : 0;
    var size = d.scale * (1 + FLOAT_SIZE * Math.sin(t * 1.1 + 0.4) + gulp);

    // 젤리 꿀렁 (19번) : 부딪친 방향으로 눌리면 그만큼 옆으로 퍼지고, 반대로 늘어났다가 점점 잦아듦
    var q = 1 - d.jiggle / JIGGLE_TIME;
    var squash = d.jiggle > 0 ? d.jiggleSize * Math.sin(q * Math.PI * 2 * JIGGLE_COUNT) * (1 - q) : 0;
    var jelly = " rotate(" + d.jiggleTurn + ") scale(" + (1 - squash) + " " + (1 + squash) + ") rotate(" + -d.jiggleTurn + ")";

    var shape =
      "translate(" + (centerX(d) + d.fx) + " " + (centerY(d) + d.fy) + ")" + jelly +
      " rotate(" + turn + ") scale(" + size + ")" +
      " translate(" + -d.homeX + " " + -d.homeY + ")";

    for (var key in d.parts) { // 수업 외 기능: for...in — 색 조각(rim, navy …)을 하나씩 돌려고 씀
      d.parts[key].attr("transform", shape);
    }
    d.parts.eye.attr("opacity", 1 - d.merged); // 붙어 있는 동안 흰 빛 반사는 서서히 사라짐 (떨어지면 다시 나타남)
  }

  /* ===== 14. 닿았을 때 같은 색끼리 잇기 =====
     붙은 두 방울(연결 하나)마다, 두 방울에 다 있는 색이면 그 색 자리(0번 COLOR_SPOT)끼리 목(11번 모양)을 그림
     목은 그 색 층의 goo 칸(.active)에 들어 있어서 방울 복사본과 같이 흐려졌다 또렷해지며 매끈하게 녹아 붙음
     - link.show : 목이 굵어진 정도 (0 → 1, CHANGE_TIME 초에 걸쳐 일정하게) — 벌어질수록 다시 가늘어짐
     - 다른 색끼리는 잇지 않고 층 순서대로 겹치기만 함
     - 한 방울이 나뉜 두 조각은 처음부터 굵게(show 1) → 벌어지며 가늘어지다 끊어짐 */
  var $flow = { navy: $(".neck-navy"), blue: $(".neck-blue"), cyan: $(".neck-cyan") };

  // 방울 d 안의 color 자리 (지금 위치 · 크기) — 크기는 size 배
  function spotOf(d, color, size) {
    var c = coreNow(d, d.cores[0]);
    var s = d.spots[color];
    return { x: c.x + s[0] * c.r, y: c.y + s[1] * c.r, r: s[2] * c.r * size };
  }

  // 붙은 두 방울이 얼마나 단단히 붙어 있는가 (1 = 붙어 있을 때 거리 안, 0 = 많이 벌어짐)
  function holdOf(link) {
    var c = closestCores(link.a, link.b);
    var ratio = c.dist / ((c.a.r + c.b.r) * FUSE_REST);
    return Math.min(1, Math.max(0, 1 - (ratio - MERGE_HOLD) / MERGE_LET_GO));
  }

  function drawFlows(dt) {
    var flow = { navy: "", blue: "", cyan: "" };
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
    $flow.navy.attr("d", flow.navy);
    $flow.blue.attr("d", flow.blue);
    $flow.cyan.attr("d", flow.cyan);
  }


  /* ===== 17. 배경 물결 (jquery.ripples) =====
     물(.water)의 배경 이미지(회색 + 한자 격자 그림)를 WebGL 로 굴절시켜 물 흐름이 보이게 함
     방울과 글자가 위에 덮여 있어서 라이브러리의 마우스 감지(interactive)는 끄고, 마우스 이벤트에서 직접 "drop" 을 부름
     WebGL 이 안 되는 환경이면 오류가 날 수 있어서 try / catch → 실패해도 방울과 글자는 그대로 동작 */
  var rippleOn = false;
  var lastRipple = { x: -9999, y: -9999 }; // 마지막 물결 자리
  var rippleRest = 0; // 다음 물결까지 남은 쉬는 시간 (초, 매 프레임 줄어듦)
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

  // Figma 좌표 (x, y) 에 물결 하나 — 크기도 화면 배율에 맞춤
  function waterDrop(x, y, radius, strength) {
    if (rippleOn) {
      $water.ripples("drop", x * U, y * U, radius * U, strength);
    }
  }

  /* ===== 13. 애니메이션 반복 =====
     수업 외 기능: requestAnimationFrame — 화면이 새로 그려질 때마다(1초에 약 60번) 방울을 조금씩 움직이려고 씀 */
  var lastTime = 0;

  function frame(now) {
    // 흐른 시간(초). 탭을 다녀오면 아주 커지므로 MAX_DT로 제한
    var dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > MAX_DT) dt = MAX_DT;
    if (dt < 0) dt = 0;
    var time = now / 1000;

    // 손을 떼고 있으면 드래그 빠르기도 서서히 0으로
    mouse.speed = mouse.speed * (1 - Math.min(1, 3 * dt));

    rippleRest = rippleRest - dt;
    stickDrops(dt, time);

    for (var i = 0; i < drops.length; i++) {
      moveDrop(drops[i], dt);
    }

    // 원래 방울 속으로 다 녹은 조각은 화면과 배열에서 삭제 — 뒤에서부터 봐야 순서가 안 꼬임
    for (var j = drops.length - 1; j >= 0; j--) {
      var gone = drops[j];
      if (gone.dying && gone.scale < 0.1) {
        // 사라지는 조각에서 또 나뉜 조각이 있으면, 그 조각의 "원래 방울"을 한 단계 위로 바꿔 줌
        for (var m = 0; m < drops.length; m++) {
          if (drops[m].parent === gone) {
            drops[m].parent = gone.parent;
          }
        }
        // 이 조각에 걸린 연결도 지움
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
