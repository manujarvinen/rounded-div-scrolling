const tracks = document.querySelectorAll('.track');
const panelLayouts = new WeakMap();
const loremWords = `lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum viverra maecenas accumsan lacus vel facilisis volutpat blandit aliquam etiam erat velit scelerisque dictum non consectetur`.split(' ');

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

    const items = Array.from(copy.querySelectorAll('.panel-title, .text-line'), (item) => ({
      element: item,
      center: copy.offsetTop + item.offsetTop + item.offsetHeight / 2,
      scale: -1,
    }));

    panelLayouts.set(track.querySelector('.rectangle'), {
      copyOffset: copy.offsetTop,
      compressionDistance: lineHeight * 10,
      zeroDistance: lineHeight * 2.5,
      items,
    });
  });
}

function scaleTextLines(rectangle, clipTop, clipBottom, viewportHeight) {
  const layout = panelLayouts.get(rectangle);
  if (!layout) return;

  const visibleTop = clipTop * viewportHeight + layout.copyOffset;
  const visibleBottom = viewportHeight - clipBottom * viewportHeight - layout.copyOffset;
  const topProgress = Math.min(1, clipTop * 12);
  const bottomProgress = Math.min(1, clipBottom * 12);

  layout.items.forEach((item) => {
    const topDistance = item.center - visibleTop - layout.zeroDistance;
    const bottomDistance = visibleBottom - item.center - layout.zeroDistance;
    const topEdgeScale = Math.max(0, Math.min(1, topDistance / layout.compressionDistance));
    const bottomEdgeScale = Math.max(0, Math.min(1, bottomDistance / layout.compressionDistance));
    const topScale = 1 - (1 - topEdgeScale) * topProgress;
    const bottomScale = 1 - (1 - bottomEdgeScale) * bottomProgress;
    const scale = Math.min(topScale, bottomScale);

    if (Math.abs(scale - item.scale) < 0.001) return;

    item.element.style.transform = `scaleY(${scale})`;
    item.scale = scale;
  });
}

function updateRectangles() {
  const viewportHeight = window.innerHeight;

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
      scaleTextLines(rectangle, 1 - entering, leaving, viewportHeight);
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

window.addEventListener('resize', () => {
  if (resizeFramePending) return;
  resizeFramePending = true;

  requestAnimationFrame(() => {
    fillPanels();
    updateRectangles();
    resizeFramePending = false;
  });
});
fillPanels();
updateRectangles();
