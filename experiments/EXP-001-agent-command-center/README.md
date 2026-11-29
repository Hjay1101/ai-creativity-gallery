# AI Agent 指挥中心 · AI Agent Command Center

**AI 生成作品 / AI-generated work**

**[立即在线体验 / Play online](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-001&lang=zh)** · [English](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-001&lang=en) · [返回展厅 / Gallery](https://hjay1101.github.io/ai-creativity-gallery/)

用任务图、日志和操作面板观察五个模拟 Agent 如何推进一轮软件交付。预设的软件任务含一次模拟故障，可以重试后继续。

Observe five simulated agents coordinate a software delivery through a dependency graph, status views, and message logs. Retry an injected failure to resume the run.

![AI Agent 指挥中心 · AI Agent Command Center 实际运行画面 / Runtime screenshot](preview.webp)

[源码 ZIP / Download source ZIP](source.zip?raw=true) · [原始 HTML / Original HTML](index.html) · [Prompt](PROMPT.md) · [评测 / Evaluation](EVALUATION.md) · [校验 / Checksums](SHA256SUMS) · [许可 / License](LICENSE) · [第三方声明 / Third-party notices](THIRD_PARTY_NOTICES.md)

**模型档案名称 / Recorded model** · GLM-5.4

**生成工具 / Creation tool** · ZCode

**发布 / Release** · V0.1 · 2026-11-29

## 运行与复现 / Run and reproduce

下载并解压源码 ZIP。在解压目录启动本地静态 HTTP 服务，访问 `http://localhost:8000/` 后打开 `多Agent协作指挥中心.html`。用桌面现代浏览器打开 HTML，点击「开始任务」，出现 T07 故障时可点「重试 T07」。该作品在浏览器内模拟调度和用量。长时间运行、完整键盘流程和实机触控待测。

Download and extract the ZIP, then serve its folder over local HTTP. Open `http://localhost:8000/` and choose `多Agent协作指挥中心.html`. Click Start. When task T07 fails, click Retry T07 and watch its dependent tasks resume.

```sh
python3 -m http.server --bind localhost 8000
```

仓库的 `index.html` 与 ZIP 内原名 HTML 字节一致。ZIP 同附代码许可及第三方声明。此版本可在线体验，也可从 GitHub 下载并在本地运行。

The repository's `index.html` is byte-identical to the HTML in the ZIP. The ZIP also includes the code license and third-party notices. Play the hosted demo or download it from GitHub to run locally.

## 介绍视频 / Introduction video

介绍视频已发布，网页跳转暂不可用。 / The introduction video has been published; a working web link is pending.
