const tracks = document.querySelectorAll('.track');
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
  });
}

function scaleTextLines(rectangle, clipTop, clipBottom, viewportHeight) {
  const copy = rectangle.querySelector('.rectangle-copy');
  if (!copy) return;

  const visibleTop = clipTop * viewportHeight + copy.offsetTop;
  const visibleBottom = viewportHeight - clipBottom * viewportHeight - copy.offsetTop;
  const baseLineHeight = parseFloat(getComputedStyle(copy).lineHeight);
  const fadeDistance = baseLineHeight * 6;
  const topProgress = Math.min(1, clipTop * 12);
  const bottomProgress = Math.min(1, clipBottom * 12);

  copy.querySelectorAll('.panel-title, .text-line').forEach((line) => {
    const lineHeight = line.offsetHeight;
    const center = copy.offsetTop + line.offsetTop + lineHeight / 2;
    const topEdgeScale = Math.max(0, Math.min(1, (center - visibleTop) / fadeDistance));
    const bottomEdgeScale = Math.max(0, Math.min(1, (visibleBottom - center) / fadeDistance));
    const topScale = 1 - (1 - topEdgeScale) * topProgress;
    const bottomScale = 1 - (1 - bottomEdgeScale) * bottomProgress;
    const scale = Math.min(topScale, bottomScale);

    line.style.transform = `scaleY(${scale})`;
    line.style.opacity = scale;
  });
}

function updateRectangles() {
  const viewportHeight = window.innerHeight;

  tracks.forEach((track) => {
    const rectangle = track.querySelector('.rectangle');
    const top = track.getBoundingClientRect().top;
    const entering = Math.max(0, Math.min(1, 1 - top / viewportHeight));
    const leaving = Math.max(0, Math.min(1, -top / viewportHeight));

    rectangle.classList.toggle('is-active', top < viewportHeight && top > -viewportHeight);
    rectangle.style.setProperty('--clip-top', `${(1 - entering) * 100}%`);
    rectangle.style.setProperty('--clip-bottom', `${leaving * 100}%`);
    scaleTextLines(rectangle, 1 - entering, leaving, viewportHeight);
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
window.addEventListener('resize', () => {
  fillPanels();
  requestUpdate();
});
fillPanels();
updateRectangles();
