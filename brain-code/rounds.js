// 브레인 코드의 다섯 미니게임. 한 판의 타이머와 입력은 같은 수명으로 관리한다.
function playRound(root, key, settings, finish) {
  const level = [0, 1, 2].includes(settings.level) ? settings.level : 0;
  const controller = new AbortController();
  const { signal } = controller;
  let timer;

  function cancel() {
    clearTimeout(timer);
    controller.abort();
  }

  function end(correct, points, message, ms) {
    if (signal.aborted) return;
    cancel();
    const result = { correct, score: correct ? points : 0, message };
    if (ms !== undefined) result.ms = ms;
    finish(result);
  }

  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function button(className, text, onClick) {
    const element = make("button", className, text);
    element.type = "button";
    if (onClick) element.addEventListener("click", onClick, { signal });
    return element;
  }

  function prompt(title, help) {
    const heading = make("h2", "", title);
    heading.tabIndex = -1;
    root.replaceChildren(heading, make("p", "", help));
    heading.focus({ preventScroll: true });
    return heading;
  }

  const random = n => Math.floor(Math.random() * n);
  function shuffle(values) {
    const items = [...values];
    for (let i = items.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function memorize(type, values, duration, next) {
    const isNumber = type === "digits";
    const manual = settings.manual;
    prompt(isNumber ? "숫자를 순서대로 기억해요" : "과일 이름을 기억해요",
      manual ? "다 외우면 ‘준비됐어요’를 눌러요." : `${duration / 1000}초 뒤에 사라져요.`);
    const tiles = make("div", "memory-list " + type);
    values.forEach(value => tiles.append(make("span", "memory-tile", value)));
    root.append(tiles);
    if (manual) {
      const ready = button("primary", "준비됐어요");
      ready.addEventListener("click", next, { signal, once: true });
      root.append(ready);
    } else {
      timer = setTimeout(next, duration);
    }
  }

  function numbers() {
    const length = 4 + level;
    const digits = Array.from({ length }, () => String(random(10)));
    const answer = digits.join("");
    memorize("digits", digits, [2000, 1500, 1200][level], () => {
      prompt("어떤 숫자였나요?", `기억한 숫자 ${length}개를 순서대로 입력해요.`);
      const form = make("form", "number-form");
      const input = make("input");
      input.type = "text"; // 맨 앞자리의 0도 답에 포함된다.
      input.inputMode = "numeric";
      input.autocomplete = "off";
      input.placeholder = "숫자 입력";
      input.setAttribute("aria-label", `기억한 숫자 ${length}개`);
      const submit = button("primary", "확인");
      submit.type = "submit";
      submit.disabled = true;
      input.addEventListener("input", () => {
        const clean = input.value.normalize("NFKC").replace(/\D/g, "").slice(0, length);
        if (input.value !== clean) input.value = clean;
        submit.disabled = clean.length !== length;
      }, { signal });
      form.addEventListener("submit", event => {
        event.preventDefault();
        if (submit.disabled) return;
        const correct = input.value === answer;
        end(correct, 40, correct ? "숫자를 모두 순서대로 기억했어요." : `처음에 본 순서를 확인해요. (${answer})`);
      }, { signal });
      form.append(input, submit);
      root.append(form);
      input.focus();
    });
  }

  const icons = {
    "동그라미": "M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20Z",
    "네모": "M3 3h18v18H3Z",
    "세모": "M12 2 23 21H1Z",
    "마름모": "M12 1 22 12 12 23 2 12Z",
    "별": "M12 1 15.4 8 23 9.1 17.5 14.5 18.8 22 12 18.4 5.2 22 6.5 14.5 1 9.1 8.6 8Z"
  };
  function icon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "1em");
    svg.setAttribute("height", "1em");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", icons[name] || icons["동그라미"]);
    path.setAttribute("fill", name ? "currentColor" : "none");
    if (!name) {
      path.setAttribute("stroke", "currentColor");
      path.setAttribute("stroke-width", "2");
    }
    svg.append(path);
    return svg;
  }

  function grid(className, cols) {
    const board = make("div", className);
    board.style.setProperty("--cols", cols);
    board.addEventListener("keydown", event => {
      const index = Array.from(board.children).indexOf(event.target);
      const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[event.key];
      if (!move || index < 0) return;
      event.preventDefault();
      if (move === -1 && index % cols === 0) return;
      if (move === 1 && index % cols === cols - 1) return;
      board.children[index + move]?.focus();
    }, { signal });
    return board;
  }

  const locationText = (index, cols) => `${Math.floor(index / cols) + 1}행 ${index % cols + 1}열`;
  function position() {
    const size = level === 2 ? 4 : 3;
    const target = random(size * size);
    const answer = locationText(target, size);
    prompt("별이 있는 칸을 눌러요", level === 0 ? `${answer}을 살펴보세요.` : "동그라미 사이에 별 하나가 숨어 있어요.");
    const board = grid("game-grid", size);
    for (let i = 0; i < size * size; i++) {
      const match = i === target;
      const tile = button("game-cell", "", () => {
        end(match, 30, match ? "숨어 있는 별을 찾았어요." : `별은 ${answer}에 있었어요.`);
      });
      tile.dataset.target = String(match);
      tile.setAttribute("aria-label", `${locationText(i, size)} ${match ? "별" : "동그라미"}`);
      tile.append(icon(match ? "별" : null));
      board.append(tile);
    }
    root.append(board);
  }

  function choose(board, matches, success, hint) {
    const selected = new Set();
    const confirm = button("primary", "확인", () => {
      const correct = matches.length === selected.size && matches.every(i => selected.has(i));
      end(correct, 30, correct ? success : hint);
    });
    confirm.disabled = true;
    Array.from(board.children).forEach((choice, i) => {
      choice.setAttribute("aria-pressed", "false");
      choice.addEventListener("click", () => {
        if (!selected.delete(i)) selected.add(i);
        choice.setAttribute("aria-pressed", String(selected.has(i)));
        confirm.disabled = selected.size === 0;
      }, { signal });
    });
    root.append(board, confirm);
  }

  function words() {
    const fruits = shuffle(["사과", "바나나", "포도", "수박", "복숭아", "딸기", "귤", "참외", "레몬", "자두", "배", "키위"]);
    const count = level === 2 ? 4 : 3;
    const answer = fruits.slice(0, count);
    memorize("words", answer, [2500, 2000, 1500][level], () => {
      prompt("어떤 과일이 있었나요?", `처음에 본 과일 ${count}개를 모두 고르고 확인을 눌러요.`);
      const choices = shuffle(fruits.slice(0, count + 5));
      const board = make("div", "word-grid");
      choices.forEach(word => board.append(button("word-choice", word)));
      choose(board, answer.map(word => choices.indexOf(word)),
        "처음에 본 과일을 모두 골랐어요.", `처음에 본 과일을 확인해요. (${answer.join(", ")})`);
    });
  }

  function shapes() {
    const [target, ...others] = shuffle(Object.keys(icons));
    const count = level + 1;
    const board = grid("shape-grid", 3);
    const choices = shuffle([...Array(count).fill(target),
      ...Array.from({ length: 9 - count }, () => others[random(others.length)])]);
    const heading = prompt(`${target} 모양을 모두 찾아요`, "같은 모양을 고르고 확인을 눌러요.");
    const sample = make("span", "inline-shape");
    sample.append(icon(target));
    heading.prepend(sample, " ");
    const matches = [];
    choices.forEach((name, i) => {
      if (name === target) matches.push(i);
      const tile = button("shape-choice");
      tile.setAttribute("aria-label", `${locationText(i, 3)} ${name}`);
      tile.append(icon(name));
      board.append(tile);
    });
    choose(board, matches, `${target} 모양을 모두 찾았어요.`,
      `${target} 모양은 ${matches.map(i => locationText(i, 3)).join(", ")}에 있었어요.`);
  }

  function reaction() {
    prompt("신호를 기다려요", "버튼이 파란색으로 바뀌면 클릭하거나 스페이스 바를 눌러요.");
    let started;
    const pad = button("reaction-pad", "기다려요", () => {
      if (started === undefined) {
        end(false, 0, "조금 빨랐어요. ‘지금 눌러요!’가 나올 때까지 기다려요.");
        return;
      }
      const ms = Math.max(1, Math.round(performance.now() - started));
      const points = ms <= 300 ? 30 : ms <= 500 ? 20 : ms <= 800 ? 10 : 5;
      end(true, points, `신호가 나온 뒤 ${ms}밀리초 만에 눌렀어요.`, ms);
    });
    pad.dataset.ready = "false";
    pad.setAttribute("aria-live", "assertive");
    root.append(pad);
    pad.focus({ preventScroll: true });
    const delay = [1200, 800, 500][level] + random([1500, 1200, 1000][level]);
    timer = setTimeout(() => {
      pad.dataset.ready = "true";
      pad.textContent = "지금 눌러요!";
      started = performance.now();
    }, delay);
  }

  const games = { frontal: numbers, parietal: position, temporal: words, occipital: shapes, cerebellum: reaction };
  if (!Object.hasOwn(games, key)) throw new RangeError("알 수 없는 게임입니다.");
  games[key]();
  return cancel;
}
