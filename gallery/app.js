import { featuredId, works } from "./works.js";

const repository = "https://github.com/Hjay1101/ai-creativity-gallery";
const params = new URLSearchParams(location.search);
const supported = ["en", "zh"];
const requestedLang = params.get("lang");
const lang = supported.includes(requestedLang)
  ? requestedLang
  : navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
const isPlayer = document.body.classList.contains("player-page");
const work = works.find((item) => item.id === params.get("work"));
const featured = works.find((item) => item.id === featuredId) || works[0];
const app = document.querySelector("#gallery");
const safeHashes = ["#works", "#method", "#about", "#prompt", "#evaluation", "#runtime", "#main"];
const sectionHash = () => safeHashes.includes(location.hash) ? location.hash : "";

const content = {
  en: {
    brand: "AI Creativity Gallery",
    title: ["AI Creativity", "Gallery"],
    lab: "AI Creativity Lab",
    reader: "Skip to content",
    nav: ["Works", "Method", "About"],
    hero: "Explore interactive works made by AI, with the briefs, source code, and evidence behind them.",
    browse: "Explore the works",
    featured: "Featured work",
    experience: "Enter experience",
    details: "Work details",
    collection: "The collection",
    collectionText: "Experiments in how AI builds systems and worlds.",
    runImage: "Actual runtime capture",
    method: "How we work",
    methodIntro: "Every work is a response to an original challenge. The gallery keeps the result and its evidence together.",
    steps: [
      ["Write a brief", "Give the model an interaction goal and room to choose the visual direction and implementation."],
      ["Run the work", "Exercise the key interactions in a browser. Record what ran, what failed, and what remains untested."],
      ["Publish the record", "Share the original file, the available brief, a real screenshot, and the public evaluation."],
    ],
    about: "About the lab",
    aboutTitle: "AI Creativity Lab",
    aboutText: "An independent research project exploring what AI can create when given an open-ended challenge. Each work makes a different question tangible, from simulated coordination to the experience of piloting a ship.",
    by: "Created by",
    github: "GitHub repository",
    workIndex: "Back to works",
    model: "Recorded model",
    tool: "Creation tool",
    goal: "Experiment goal",
    download: "Download source ZIP",
    prompt: "Test prompt",
    evaluation: "Public evaluation",
    runtime: "Run locally",
    controls: "How to start",
    limits: "Known limits",
    missingPrompt: "The verbatim prompt has not been recovered. The experiment goal above summarizes the challenge.",
    archivedPrompt: "This is the archived challenge. Its verbatim submission to the creating model has not been verified. The English text is a translation.",
    promptAction: "Read the archived challenge",
    promptLoading: "Loading the challenge",
    promptFailed: "The challenge could not be loaded here. You can open the public record on GitHub.",
    promptLink: "Prompt record on GitHub",
    evaluationLink: "Read the public report on GitHub",
    unverified: "Unverified",
    evidenceDate: "Independent run recorded November 29, 2026 on desktop Chromium and in a 390 × 844 viewport simulation.",
    reproduce: "Download and extract the ZIP, then serve the extracted directory locally. Open the original HTML in your browser.",
    checksums: "SHA-256 manifest",
    video: "Watch on Xiaohongshu",
    home: "Gallery",
    standalone: "Open full page",
    playerRegion: "Interactive work",
    originalLanguage: "The experience retains the original interface language.",
    fallbackTitle: "WebGL2 is unavailable",
    fallback: "This work requires WebGL2. Try another browser or enable hardware acceleration, then reload.",
    optionalGL: "WebGL2 is unavailable. This work can try its Canvas2D fallback.",
    missing: "Work not found",
    missingText: "Choose a published experiment from the collection.",
  },
  zh: {
    brand: "AI 创造力作品展厅",
    title: ["AI 创造力", "作品展厅"],
    lab: "AI 创造力实验室",
    reader: "跳转至正文",
    nav: ["作品", "研究方法", "关于"],
    hero: "体验 AI 创作的交互作品，查看题目、源码与真实运行证据。",
    browse: "浏览作品",
    featured: "精选作品",
    experience: "进入体验",
    details: "作品详情",
    collection: "作品展厅",
    collectionText: "探索 AI 如何构建系统与世界。",
    runImage: "真实运行截图",
    method: "研究方法",
    methodIntro: "每件作品都回应一个原创挑战。展厅将作品与它的运行证据放在一起。",
    steps: [
      ["提出挑战", "给出交互目标，让模型自主选择视觉表达与实现方式。"],
      ["运行作品", "在浏览器中操作关键功能，记录通过、失败和未覆盖的情况。"],
      ["公开证据", "分享原始文件、可核实的题目、真实运行截图与公开评测。"],
    ],
    about: "关于实验室",
    aboutTitle: "AI 创造力实验室",
    aboutText: "这是一个独立研究项目，探索 AI 在开放题目下能创造什么。每件作品把一个问题变成可亲自体验的交互，从模拟任务协作到驾驶飞船探索太空。",
    by: "作者",
    github: "GitHub 仓库",
    workIndex: "返回作品",
    model: "模型档案名称",
    tool: "生成工具",
    goal: "实验目标",
    download: "下载源码 ZIP",
    prompt: "测试 Prompt",
    evaluation: "公开评测",
    runtime: "本地运行",
    controls: "如何开始",
    limits: "已知限制",
    missingPrompt: "逐字原始 Prompt 尚未找回。上方实验目标概括了题目范围。",
    archivedPrompt: "以下为已知题目档案，尚未核实是否逐字提交给创作模型。",
    promptAction: "阅读已知题目文本",
    promptLoading: "正在加载题目",
    promptFailed: "题目加载失败，可通过 GitHub 查看公开档案。",
    promptLink: "GitHub 上的 Prompt 档案",
    evaluationLink: "在 GitHub 查看公开评测",
    unverified: "待核验",
    evidenceDate: "独立运行记录于 2026 年 11 月 29 日，覆盖桌面 Chromium 与 390 × 844 窄屏模拟。",
    reproduce: "下载并解压 ZIP。在解压目录启动本地静态 HTTP 服务，再用浏览器打开原始 HTML。",
    checksums: "SHA-256 清单",
    video: "在小红书观看",
    home: "展厅",
    standalone: "打开完整页面",
    playerRegion: "交互作品",
    originalLanguage: "体验页保留原作界面语言。",
    fallbackTitle: "当前浏览器无法使用 WebGL2",
    fallback: "此作品需要 WebGL2。可尝试其他浏览器，或启用硬件加速后重新载入。",
    optionalGL: "当前浏览器无法使用 WebGL2，作品将尝试使用 Canvas2D。",
    missing: "未找到作品",
    missingText: "可从展厅选择其他已发布的实验。",
  },
};

const t = content[lang];
document.documentElement.lang = lang === "zh" ? "zh-Hans" : "en";
document.title = work ? `${work[lang].title} · ${t.brand}` : t.brand;

const localFile = (item, file) => `experiments/${item.slug}/${file}`;
const publicFile = (item, file) => `${repository}/blob/main/${localFile(item, file)}`;
const route = (page = "index", item, language = lang, anchor = "") => {
  const query = new URLSearchParams({ lang: language });
  if (item) query.set("work", item.id);
  return `${page}.html?${query}${anchor}`;
};
const localeRoute = (locale) => route(isPlayer ? "play" : "index", work, locale, sectionHash());

function languages() {
  return `<nav class="languages" aria-label="${lang === "zh" ? "语言" : "Language"}">
    ${supported.map((locale) => `<a href="${localeRoute(locale)}" data-locale="${locale}"
      lang="${locale === "zh" ? "zh-Hans" : "en"}" hreflang="${locale === "zh" ? "zh-Hans" : "en"}"
      ${locale === lang ? 'aria-current="true"' : ""}>${locale === "zh" ? "中文" : "EN"}</a>`).join("")}
  </nav>`;
}

function header() {
  const anchors = ["#works", "#method", "#about"];
  return `<a class="skip" href="#main">${t.reader}</a>
    <header class="header"><div class="shell header-row">
      <a class="brand" href="${route()}"><img src="gallery/mark.svg" width="35" height="35" alt=""><span>${t.brand}</span></a>
      <nav class="site-nav" aria-label="${t.brand}">
        ${t.nav.map((label, index) => `<a href="${route("index", undefined, lang, anchors[index])}">${label}</a>`).join("")}
      </nav>
      ${languages()}
    </div></header>`;
}

function footer() {
  return `<footer class="footer"><div class="shell footer-row">
    <div><strong>${t.brand}</strong><p lang="zh-Hans">小菠萝｜AI研究笔记</p></div>
    <a href="${repository}">${t.github}</a>
  </div></footer>`;
}

function picture(item, eager = false) {
  return `<img src="${localFile(item, "preview.webp")}" width="2560" height="1440"
    alt="${item[lang].scene}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

function card(item) {
  const label = item[lang];
  return `<article class="work-card">
    <a class="card-media" href="${route("index", item)}" aria-label="${label.title} · ${t.details}">
      ${picture(item)}
    </a>
    <div class="card-label"><span>${item.id}</span><span>${label.field}</span></div>
    <h3><a href="${route("index", item)}">${label.title}</a></h3>
    <p>${label.description}</p>
    <div class="card-links">
      <a class="text-link" href="${route("play", item)}">${t.experience}<span class="sr-only"> · ${label.title}</span></a>
      <span class="card-model">${item.model}</span>
    </div>
  </article>`;
}

function homepage() {
  return `${header()}
    <main id="main" tabindex="-1">
      <section class="shell hero" aria-labelledby="home-heading">
        <div class="hero-copy">
          <p class="eyebrow"><span></span>${t.lab}</p>
          <h1 id="home-heading"><span>${t.title[0]}</span><span>${t.title[1]}<b aria-hidden="true">.</b></span></h1>
          <p class="hero-intro">${t.hero}</p>
          <a class="button primary" href="#works">${t.browse}</a>
        </div>
        <figure class="feature">
          <a class="feature-media" href="${route("index", featured)}" aria-label="${featured[lang].title} · ${t.details}">${picture(featured, true)}</a>
          <figcaption class="feature-caption">
            <div><p class="caption-meta">${t.featured} <span aria-hidden="true">/</span> ${featured.id}</p>
              <a class="feature-title" href="${route("index", featured)}">${featured[lang].title}</a></div>
            <a class="text-link" href="${route("play", featured)}">${t.experience}<span class="sr-only"> · ${featured[lang].title}</span></a>
          </figcaption>
        </figure>
      </section>
      <section class="shell collection" id="works" aria-labelledby="works-heading">
        <div class="section-heading"><h2 id="works-heading">${t.collection}</h2><p>${t.collectionText}</p></div>
        <div class="work-grid">${works.map(card).join("")}</div>
      </section>
      <section class="method" id="method" aria-labelledby="method-heading">
        <div class="shell method-grid">
          <div><h2 id="method-heading">${t.method}</h2><p>${t.methodIntro}</p></div>
          <dl>${t.steps.map(([name, description]) => `<div><dt>${name}</dt><dd>${description}</dd></div>`).join("")}</dl>
        </div>
      </section>
      <section class="shell about" id="about" aria-labelledby="about-heading">
        <p class="eyebrow"><span></span>${t.about}</p>
        <h2 id="about-heading">${t.aboutTitle}</h2>
        <p>${t.aboutText}</p>
        <p class="author">${t.by} <strong lang="zh-Hans">小菠萝｜AI研究笔记</strong></p>
        <a class="text-link" href="${repository}">${t.github}</a>
      </section>
    </main>
    ${footer()}`;
}

function videoUrl(item) {
  if (!item.video) return null;
  try {
    const address = new URL(item.video);
    if (address.protocol === "https:" && ["www.xiaohongshu.com", "xhslink.com", "xhslink.cn"].includes(address.hostname)) {
      return escapeText(address.href);
    }
  } catch {
    // An invalid optional URL leaves the video entry hidden.
  }
  return null;
}

function workPage(item) {
  const label = item[lang];
  const video = videoUrl(item);
  return `${header()}
    <main class="shell detail" id="main" tabindex="-1">
      <a class="back-link" href="${route("index", undefined, lang, "#works")}">${t.workIndex}</a>
      <section class="detail-top" aria-labelledby="detail-heading">
        <div class="detail-intro">
          <p class="eyebrow"><span></span>${item.id} <span class="meta-slash">/</span> ${label.field}</p>
          <h1 id="detail-heading">${label.title}</h1>
          <p class="detail-description">${label.description}</p>
          <dl class="detail-facts">
            <div><dt>${t.model}</dt><dd>${item.model}</dd></div>
            <div><dt>${t.tool}</dt><dd>${item.tool ?? t.unverified}</dd></div>
          </dl>
          <div class="detail-actions">
            <a class="button primary" href="${route("play", item)}">${t.experience}</a>
            <a class="button outline" href="${localFile(item, "source.zip")}" download>${t.download}</a>
          </div>
          <p class="compatibility">${label.requirements}</p>
        </div>
        <figure class="detail-figure">${picture(item, true)}
          <figcaption><span>${t.runImage}</span><span>${label.scene}</span></figcaption>
        </figure>
      </section>
      <nav class="detail-nav" aria-label="${t.details}">
        <a href="#prompt">${t.prompt}</a><a href="#evaluation">${t.evaluation}</a><a href="#runtime">${t.runtime}</a>
      </nav>
      <section class="record" id="prompt">
        <h2>${t.prompt}</h2>
        <div><h3>${t.goal}</h3><p>${label.goal}</p>
          <p>${item.hasPrompt ? t.archivedPrompt : t.missingPrompt}</p>
          ${item.hasPrompt ? `<details id="challenge"><summary>${t.promptAction}</summary><div id="prompt-text" class="prompt-text" aria-live="polite"></div></details>` : ""}
          <a class="text-link" href="${publicFile(item, "PROMPT.md")}">${t.promptLink}</a>
        </div>
      </section>
      <section class="record" id="evaluation">
        <h2>${t.evaluation}</h2>
        <div><p class="evidence-date">${label.evidenceDate ?? t.evidenceDate}</p>
          <p>${label.evidence}</p>
          <h3>${t.limits}</h3><p>${label.limits}</p><p>${label.history}</p>
          <a class="text-link" href="${publicFile(item, "EVALUATION.md")}">${t.evaluationLink}</a>
        </div>
      </section>
      <section class="record" id="runtime">
        <h2>${t.runtime}</h2>
        <div><h3>${t.controls}</h3><p>${label.controls} ${t.originalLanguage}</p><p>${t.reproduce}</p>
          <pre><code>python3 -m http.server --bind localhost 8000</code></pre>
          <div class="record-links">
            <a class="text-link" href="${localFile(item, "SHA256SUMS")}" download>${t.checksums}</a>
            <a class="text-link" href="${repository}/tree/main/experiments/${item.slug}">${t.github}</a>
            ${video ? `<a class="text-link" href="${video}">${t.video}</a>` : ""}
          </div>
        </div>
      </section>
    </main>
    ${footer()}`;
}

const escapeText = (value) => value.replace(/[&<>"]/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
})[character]);

// The public briefs use paragraphs, headings, and plain lists.
function formatBrief(source) {
  return source.trim().split(/\n\s*\n/).map((block) => {
    const plain = escapeText(block.trim());
    if (/^(?:## |\*\*).+?(?:\*\*)?$/.test(plain)) {
      return `<h4>${plain.replace(/^## |^\*\*|\*\*$/g, "")}</h4>`;
    }
    const lines = plain.split("\n");
    if (lines.every((line) => line.startsWith("- "))) {
      return `<ul>${lines.map((line) => `<li>${line.slice(2)}</li>`).join("")}</ul>`;
    }
    return `<p>${plain}</p>`;
  }).join("");
}

async function getBrief(item) {
  if (lang === "en") {
    const { prompts } = await import("./prompts-en.js");
    return prompts[item.sharedPrompt ? "beyond-dreams" : item.id];
  }
  const promptPath = item.sharedPrompt ? "experiments/CHALLENGE-beyond-dreams/PROMPT.md" : localFile(item, "PROMPT.md");
  const response = await fetch(promptPath);
  if (!response.ok) throw new Error("Prompt unavailable");
  const brief = (await response.text()).trim().split(/\n\s*\n/).slice(3).join("\n\n");
  return item.sharedPrompt
    ? brief.replace(/\n(核心需求|创作自由|交付要求)\n/g, "\n\n## $1\n\n")
    : brief;
}

function listenForPrompt(item) {
  const disclosure = document.querySelector("#challenge");
  disclosure?.addEventListener("toggle", async () => {
    const panel = document.querySelector("#prompt-text");
    if (!disclosure.open || panel.hasAttribute("aria-busy") || panel.dataset.loaded) return;
    panel.setAttribute("aria-busy", "true");
    panel.textContent = t.promptLoading;
    try {
      panel.innerHTML = formatBrief(await getBrief(item));
      panel.dataset.loaded = "true";
    } catch {
      panel.textContent = t.promptFailed;
    } finally {
      panel.removeAttribute("aria-busy");
    }
  });
}

function hasWebGL2() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

function player(item) {
  const label = item[lang];
  const url = localFile(item, "index.html");
  const unsupported = item.webgl !== "none" && !hasWebGL2();
  const blocked = unsupported && item.webgl === "required";
  return `<header class="player-header">
    <a class="player-home" href="${route("index", undefined, lang, "#works")}"><img src="gallery/mark.svg" width="29" height="29" alt=""><span>${t.home}</span></a>
    <h1>${label.title}</h1>
    <nav class="player-tools" aria-label="${t.playerRegion}">
      <a href="${route("index", item)}">${t.details}</a>
      <a href="${url}" target="_blank" rel="noopener">${t.standalone}</a>
    </nav>
    ${languages()}
  </header>
  ${unsupported && !blocked ? `<p class="player-warning" role="status">${t.optionalGL}</p>` : ""}
  <main class="stage${blocked ? " stage-blocked" : ""}" id="main" tabindex="-1">
    ${blocked
      ? `<section class="graphics-fallback" aria-labelledby="graphics-heading">
          <div><h2 id="graphics-heading">${t.fallbackTitle}</h2><p>${t.fallback}</p>
          <a class="button outline" href="${route("index", item, lang, "#runtime")}">${t.details}</a></div>
          ${picture(item, true)}</section>`
      : `<iframe src="${url}" title="${t.playerRegion} · ${label.title}"
          referrerpolicy="no-referrer" allowfullscreen></iframe>`}
  </main>`;
}

function missingPage() {
  document.body.classList.remove("player-page");
  return `${header()}<main class="shell missing" id="main" tabindex="-1"><h1>${t.missing}</h1><p>${t.missingText}</p>
    <a class="button primary" href="${route("index", undefined, lang, "#works")}">${t.browse}</a></main>${footer()}`;
}

if ((isPlayer || params.has("work")) && !work) {
  app.innerHTML = missingPage();
} else if (isPlayer) {
  app.innerHTML = player(work);
} else if (work) {
  app.innerHTML = workPage(work);
  listenForPrompt(work);
} else {
  app.innerHTML = homepage();
}
window.addEventListener("hashchange", () => {
  for (const link of document.querySelectorAll("[data-locale]")) {
    link.href = localeRoute(link.dataset.locale);
  }
});
const initialSection = sectionHash().slice(1);
if (initialSection) requestAnimationFrame(() => document.getElementById(initialSection)?.scrollIntoView());
