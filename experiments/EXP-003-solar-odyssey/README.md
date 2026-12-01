# 太阳系漫游 · Solar Odyssey

**AI 生成作品 / AI-generated work**

**[立即在线体验 / Play online](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-003&lang=zh)** · [English](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-003&lang=en) · [返回展厅 / Gallery](https://hjay1101.github.io/ai-creativity-gallery/)

从地球近轨驾驶远航九号，切换视角，在太阳及八大行星之间探索。天体距离和大小经过艺术压缩。

Pilot the Argo IX from Earth orbit, switch camera views, and explore the Sun and eight planets. Sizes and distances use an artistic scale.

![太阳系漫游 · Solar Odyssey 实际运行画面 / Runtime screenshot](preview.webp)

[源码 ZIP / Download source ZIP](source.zip?raw=true) · [原始 HTML / Original HTML](index.html) · [Prompt](PROMPT.md) · [评测 / Evaluation](EVALUATION.md) · [校验 / Checksums](SHA256SUMS) · [许可 / License](LICENSE) · [第三方声明 / Third-party notices](THIRD_PARTY_NOTICES.md)

**模型档案名称 / Recorded model** · Gemini 4 Neon

**生成工具 / Creation tool** · Google Antigravity

**发布 / Release** · V0.1 · 2026-11-29

## 运行与复现 / Run and reproduce

下载并解压源码 ZIP。在解压目录启动本地静态 HTTP 服务，访问 `http://localhost:8000/` 后打开 `solar-odyssey.html`。需启用 WebGL2。打开 HTML 后点击「启动引擎」，可先用导航栏选择土星。桌面可用 W/S 加减速、A/D 转向，按 Shift 跃迁；真实设备触控和键位覆盖仍需完整验证。

Download and extract the ZIP, then serve its folder over local HTTP. Open `http://localhost:8000/` and choose `solar-odyssey.html`. Use a browser with WebGL2. Click Launch Odyssey, then select Saturn in the navigation bar to reproduce the verified route.

```sh
python3 -m http.server --bind localhost 8000
```

仓库的 `index.html` 与 ZIP 内原名 HTML 字节一致。ZIP 同附代码许可及第三方声明。此版本可在线体验，也可从 GitHub 下载并在本地运行。

The repository's `index.html` is byte-identical to the HTML in the ZIP. The ZIP also includes the code license and third-party notices. Play the hosted demo or download it from GitHub to run locally.

## 介绍视频 / Introduction video

[在小红书观看 / Watch on Xiaohongshu](https://xhslink.cn/o/1Y3UWlyV0Hj)
