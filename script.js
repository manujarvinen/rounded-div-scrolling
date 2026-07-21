const tracks = document.querySelectorAll('.track');
const panelLayouts = new WeakMap();
const mobileBreakpoint = 700;
const mobileBottomReserve = 24;
const loremWords = `lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum viverra maecenas accumsan lacus vel facilisis volutpat blandit aliquam etiam erat velit scelerisque dictum non consectetur`.split(' ');

function lockMobileStageHeight() {
  const root = document.documentElement;

  if (window.innerWidth <= mobileBreakpoint) {
    const stageHeight = Math.max(320, window.innerHeight - mobileBottomReserve);
    root.style.setProperty('--stage-height', `${stageHeight}px`);
    return;
  }

  root.style.removeProperty('--stage-height');
}

function randomFor(seed) {
  let value = seed + 1;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function fillPanels() {
  tracks.forEach((track, panelIndex) => {
    const inner = track.querySelector('.rectangle-inner');
    let copy = inner.querySelector('.rectangle-copy');

    if (!copy) {
      copy = document.createElement('div');
      copy.className = 'rectangle-copy';
      copy.setAttribute('aria-label', 'Lorem ipsum placeholder text');
      inner.append(copy);
    }

    copy.replaceChildren();

    const random = randomFor(panelIndex * 97 + 23);
    const title = document.createElement('h2');
    const titleWords = [];
    const titleWordCount = 2 + Math.floor(random() * 3);

    for (let wordIndex = 0; wordIndex < titleWordCount; wordIndex += 1) {
      titleWords.push(loremWords[Math.floor(random() * loremWords.length)]);
    }

    title.className = 'panel-title';
    title.textContent = titleWords.join(' ').replace(/^./, (letter) => letter.toUpperCase());
    copy.append(title);

    while (title.scrollWidth > title.clientWidth && titleWords.length > 1) {
      titleWords.pop();
      title.textContent = titleWords.join(' ').replace(/^./, (letter) => letter.toUpperCase());
    }

    const styles = getComputedStyle(copy);
    const titleStyles = getComputedStyle(title);
    const lineHeight = parseFloat(styles.lineHeight);
    const availableHeight = copy.clientHeight
      - parseFloat(styles.paddingTop)
      - parseFloat(styles.paddingBottom)
      - title.offsetHeight
      - parseFloat(titleStyles.marginBottom);
    const lineCount = Math.max(0, Math.floor(availableHeight / lineHeight));

    for (let lineIndex = 0; lineIndex < lineCount; lineIndex += 1) {
      const line = document.createElement('div');
      const wordCount = 5 + Math.floor(random() * 8);
      const words = [];

      for (let wordIndex = 0; wordIndex < wordCount; wordIndex += 1) {
        words.push(loremWords[Math.floor(random() * loremWords.length)]);
      }

      line.className = 'text-line';
      line.textContent = `${words.join(' ')}${lineIndex % 4 === 3 ? '.' : ''}`;
      copy.append(line);

      while (line.scrollWidth > line.clientWidth && words.length > 1) {
        words.pop();
        line.textContent = `${words.join(' ')}${lineIndex % 4 === 3 ? '.' : ''}`;
      }
    }

    panelLayouts.set(track.querySelector('.rectangle'), {
      copy,
      copyOffset: copy.offsetTop,
      titleTop: copy.offsetTop + title.offsetTop,
      titleGap: Math.min(24, parseFloat(styles.paddingTop)),
    });
  });
}

function positionPanelContent(rectangle, clipTop, viewportHeight) {
  const layout = panelLayouts.get(rectangle);
  if (!layout) return;

  const revealEdge = clipTop * viewportHeight + layout.copyOffset;
  const pulledTop = revealEdge + layout.titleGap;
  const offset = Math.max(0, pulledTop - layout.titleTop);

  layout.copy.style.transform = `translateY(${offset}px)`;
}

function updateRectangles() {
  const viewportHeight = tracks[0]?.offsetHeight || window.innerHeight;

  tracks.forEach((track) => {
    const rectangle = track.querySelector('.rectangle');
    const top = track.getBoundingClientRect().top;
    const entering = Math.max(0, Math.min(1, 1 - top / viewportHeight));
    const leaving = Math.max(0, Math.min(1, -top / viewportHeight));
    const isActive = top < viewportHeight && top > -viewportHeight;

    rectangle.classList.toggle('is-active', isActive);
    if (isActive) {
      rectangle.style.setProperty('--clip-top', `${(1 - entering) * 100}%`);
      rectangle.style.setProperty('--clip-bottom', `${leaving * 100}%`);
      positionPanelContent(rectangle, 1 - entering, viewportHeight);
    }
  });
}

let framePending = false;

function requestUpdate() {
  if (framePending) return;
  framePending = true;

  requestAnimationFrame(() => {
    updateRectangles();
    framePending = false;
  });
}

window.addEventListener('scroll', requestUpdate, { passive: true });
let resizeFramePending = false;
let layoutWidth = window.innerWidth;

window.addEventListener('resize', () => {
  const widthChanged = Math.abs(window.innerWidth - layoutWidth) > 1;

  if (window.innerWidth <= mobileBreakpoint && !widthChanged) {
    requestUpdate();
    return;
  }

  if (resizeFramePending) return;
  resizeFramePending = true;

  requestAnimationFrame(() => {
    layoutWidth = window.innerWidth;
    lockMobileStageHeight();
    fillPanels();
    updateRectangles();
    resizeFramePending = false;
  });
});
lockMobileStageHeight();
fillPanels();
updateRectangles();
