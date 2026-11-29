# 引力剧场 · Gravity Theatre

**AI 生成作品 / AI-generated work**

**[立即在线体验 / Play online](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-002&lang=zh)** · [English](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-002&lang=en) · [返回展厅 / Gallery](https://hjay1101.github.io/ai-creativity-gallery/)

交互粒子场分为「环绕」「混沌」「静默」三幕。观众可以换幕、暂停、调节速度和引力，或在画面上操作引力源。

An interactive particle field unfolds in three acts: Orbit, Chaos, and Silence. Switch acts, pause the stage, or adjust the gravity sources.

![引力剧场 · Gravity Theatre 实际运行画面 / Runtime screenshot](preview.webp)

[源码 ZIP / Download source ZIP](source.zip?raw=true) · [原始 HTML / Original HTML](index.html) · [Prompt](PROMPT.md) · [评测 / Evaluation](EVALUATION.md) · [校验 / Checksums](SHA256SUMS) · [许可 / License](LICENSE) · [第三方声明 / Third-party notices](THIRD_PARTY_NOTICES.md)

**模型档案名称 / Recorded model** · GLM-5.4

**生成工具 / Creation tool** · ZCode

**发布 / Release** · V0.1 · 2026-11-29

## 运行与复现 / Run and reproduce

下载并解压源码 ZIP。在解压目录启动本地静态 HTTP 服务，访问 `http://localhost:8000/` 后打开 `引力剧场.html`。桌面推荐 WebGL2。打开后等待开幕，再用 1、2、3 换幕或用控制台选择。源码提供 Canvas2D 降级，本轮未强制触发。对强动效敏感可选低动效或暂停。

Download and extract the ZIP, then serve its folder over local HTTP. Open `http://localhost:8000/` and choose `引力剧场.html`. Use a browser with WebGL2. Wait for the curtain to open, then press 1–3 to change acts. The control panel includes pause and reduced motion.

```sh
python3 -m http.server --bind localhost 8000
```

仓库的 `index.html` 与 ZIP 内原名 HTML 字节一致。ZIP 同附代码许可及第三方声明。此版本可在线体验，也可从 GitHub 下载并在本地运行。

The repository's `index.html` is byte-identical to the HTML in the ZIP. The ZIP also includes the code license and third-party notices. Play the hosted demo or download it from GitHub to run locally.

## 介绍视频 / Introduction video

介绍视频已发布，网页跳转暂不可用。 / The introduction video has been published; a working web link is pending.
