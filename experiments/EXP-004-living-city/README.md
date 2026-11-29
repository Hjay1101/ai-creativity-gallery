# 城市生命体 · Living City

**AI 生成作品 / AI-generated work**

**[立即在线体验 / Play online](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-004&lang=zh)** · [English](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-004&lang=en) · [返回展厅 / Gallery](https://hjay1101.github.io/ai-creativity-gallery/)

一座可自主运转的三维微缩城市。观察车辆和行人，切换昼夜与天气，也可以在控制台调整交通信号及时间。

Observe an animated miniature city across changing time and weather. Follow vehicles and pedestrians, step down to street level, and adjust the traffic controls.

![城市生命体 · Living City 实际运行画面 / Runtime screenshot](preview.webp)

[源码 ZIP / Download source ZIP](source.zip?raw=true) · [原始 HTML / Original HTML](index.html) · [Prompt](PROMPT.md) · [评测 / Evaluation](EVALUATION.md) · [校验 / Checksums](SHA256SUMS) · [许可 / License](LICENSE) · [第三方声明 / Third-party notices](THIRD_PARTY_NOTICES.md)

**模型档案名称 / Recorded model** · Kimi K3.1 Pro

**生成工具 / Creation tool** · Kimi Code

**发布 / Release** · V0.1 · 2026-11-29

## 运行与复现 / Run and reproduce

下载并解压源码 ZIP。在解压目录启动本地静态 HTTP 服务，访问 `http://localhost:8000/` 后打开 `Living-City.html`。需启用 WebGL2。打开 HTML 后等待场景加载，使用天气栏、时段预设和观察视角。推荐先试「正午」和「夜晚 → 雨 → 街道」。设备性能会影响渲染；实机和长时间性能待测。

Download and extract the ZIP, then serve its folder over local HTTP. Open `http://localhost:8000/` and choose `Living-City.html`. Use a browser with WebGL2. Wait for the scene to load, then try Noon followed by Night, Rain, and Street view.

```sh
python3 -m http.server --bind localhost 8000
```

仓库的 `index.html` 与 ZIP 内原名 HTML 字节一致。ZIP 同附代码许可及第三方声明。此版本可在线体验，也可从 GitHub 下载并在本地运行。

The repository's `index.html` is byte-identical to the HTML in the ZIP. The ZIP also includes the code license and third-party notices. Play the hosted demo or download it from GitHub to run locally.

## 介绍视频 / Introduction video

介绍视频已发布，网页跳转暂不可用。 / The introduction video has been published; a working web link is pending.
