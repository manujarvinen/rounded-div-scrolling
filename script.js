const tracks = document.querySelectorAll('.track');
const panelLayouts = new WeakMap();
const mobileBreakpoint = 700;
const mobileBottomReserve = 24;
const panelCopy = [
  {
    title: 'Scroll, Please',
    text: `Welcome to the part of the internet that politely asks you to keep moving. Give the page a gentle nudge and watch this card glide into place like it rehearsed all week. No pop-ups, no urgent countdown, no suspicious button promising instant wisdom. Just a blue sky, a soft white shape, and a few cheerful words enjoying the ride. Your thumb is the director here. Scroll slowly for drama, quickly for comedy, or stop halfway and admire the geometry. We are not judging. The corners are round, the mood is bright, and the next little scene is already waiting below.`,
  },
  {
    title: 'Soft Corners',
    text: `Some rectangles wake up feeling sharp. These ones chose kindness. Every corner has been carefully rounded so your eyes can coast around the edges without encountering any unnecessary paperwork. The white panel may look calm, but it is secretly performing an elaborate entrance while pretending this is completely normal. As you scroll, the words travel with their tiny portable stage and settle down exactly where they belong. It is part motion design, part magic trick, and part excuse to use an unreasonable amount of blue. Please continue. The shapes become very pleased when someone notices their choreography.`,
  },
  {
    title: 'Hold Tight',
    text: `This title has one job: arrive from below, keep its composure, and land neatly at the top. The rest of the copy comes along because nobody wanted to split the taxi fare. Together they rise through the viewport, carried by your scroll like luggage on a very stylish conveyor belt. Nothing fades away. Nothing gets squashed. The whole group simply moves, clips, and reappears with excellent timing. If your browser moves its controls around, the stage stays steady and refuses to panic. That is the dream, really: flexible enough to travel, stubborn enough to keep the layout from wobbling.`,
  },
  {
    title: 'Blue Mood',
    text: `Blue is doing most of the emotional heavy lifting here. It is the ocean, the sky, the loading screen of possibility. Against it, every white panel gets to look like a cloud with strong opinions about typography. The dark copy keeps things readable while the bright heading insists on matching the scenery. Is it coordinated? Extremely. Is it subtle? Not especially. But subtle pages rarely get to swoop through the viewport wearing giant rounded corners. Take another scroll and let the color do its thing. Somewhere nearby, a beige background is wondering why it was not invited.`,
  },
  {
    title: 'Keep Going',
    text: `You made it to the final card. The page pulled its titles, carried its paragraphs, negotiated with mobile browser chrome, and kept every rounded edge crisp. Scroll back for an encore or follow the little cat into the code. Thanks for visiting our small blue universe.`,
  },
];

function lockMobileStageHeight() {
  const root = document.documentElement;

  if (window.innerWidth <= mobileBreakpoint) {
    const stageHeight = Math.max(320, window.innerHeight - mobileBottomReserve);
    root.style.setProperty('--stage-height', `${stageHeight}px`);
    return;
  }

  root.style.removeProperty('--stage-height');
}

function fillPanels() {
  tracks.forEach((track, panelIndex) => {
    const inner = track.querySelector('.rectangle-inner');
    let copy = inner.querySelector('.rectangle-copy');

    if (!copy) {
      copy = document.createElement('div');
      copy.className = 'rectangle-copy';
      inner.append(copy);
    }

    copy.replaceChildren();

    const content = panelCopy[panelIndex % panelCopy.length];
    const title = document.createElement('h2');
    const titleWords = content.title.split(' ');

    title.className = 'panel-title';
    title.textContent = titleWords.join(' ');
    copy.append(title);

    while (title.scrollWidth > title.clientWidth && titleWords.length > 1) {
      titleWords.pop();
      title.textContent = titleWords.join(' ');
    }

    const styles = getComputedStyle(copy);
    const titleStyles = getComputedStyle(title);
    const lineHeight = parseFloat(styles.lineHeight);
    const footerSpace = inner.querySelector('.github-link') ? 64 : 0;
    const availableHeight = copy.clientHeight
      - parseFloat(styles.paddingTop)
      - parseFloat(styles.paddingBottom)
      - title.offsetHeight
      - parseFloat(titleStyles.marginBottom)
      - footerSpace;
    const lineCount = Math.max(0, Math.floor(availableHeight / lineHeight));
    const words = content.text.split(/\s+/);
    let wordIndex = 0;

    for (let lineIndex = 0; lineIndex < lineCount && wordIndex < words.length; lineIndex += 1) {
      const line = document.createElement('div');
      const lineWords = [];

      line.className = 'text-line';
      copy.append(line);

      while (wordIndex < words.length) {
        lineWords.push(words[wordIndex]);
        line.textContent = lineWords.join(' ');

        if (line.scrollWidth > line.clientWidth && lineWords.length > 1) {
          lineWords.pop();
          line.textContent = lineWords.join(' ');
          break;
        }

        wordIndex += 1;
      }
    }

    panelLayouts.set(track.querySelector('.rectangle'), {
      copy,
      copyOffset: copy.offsetTop,
      githubLink: inner.querySelector('.github-link'),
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

  if (layout.githubLink) {
    const entering = 1 - clipTop;
    const opacity = Math.max(0, Math.min(1, (entering - 0.5) * 2));
    layout.githubLink.style.opacity = opacity;
  }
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
