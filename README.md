# AI Creativity Gallery · AI 创造力作品库

**原创 AI 实验 / Original AI experiments**

探索 AI 的创造力与能力边界，让有趣的想法成为可以亲自体验、学习和复现的交互作品。

An independent gallery exploring AI creativity through original challenges, interactive works, and evidence-based evaluations.

## 作品 / Works

V0.1 · 2026-11-29。可下载源码并在本地浏览器运行。

V0.1 · November 29, 2026. Download and run each work in a local browser.

| 编号 / ID | 作品 / Work | 模型与工具 / Model and tool |
|---|---|---|
| EXP-001 | [AI Agent 指挥中心 / AI Agent Command Center](experiments/EXP-001-agent-command-center/README.md) | GLM-5.4 · ZCode |
| EXP-002 | [引力剧场 / Gravity Theatre](experiments/EXP-002-gravity-theatre/README.md) | GLM-5.4 · ZCode |
| EXP-003 | [太阳系漫游 / Solar Odyssey](experiments/EXP-003-solar-odyssey/README.md) | Gemini 4 Neon · Google Antigravity |
| EXP-004 | [城市生命体 / Living City](experiments/EXP-004-living-city/README.md) | Kimi K3.1 Pro · Kimi Code |

在线演示尚未部署。 / Hosted demos are pending.

## 我们如何研究 / Our approach

- 原创挑战，不提供具体视觉设计稿。 / Original briefs without prescribed visual designs.
- 保留模型原始输出，明确标注后续修改。 / Preserve original outputs and label subsequent changes.
- 真实运行与独立评测，诚实记录限制。 / Real execution, independent evaluation, and transparent limitations.
- 不以不同题目的分数直接排名模型。 / Scores from different tasks are not model rankings.

## 作品材料 / Release materials

真实作品截图、交互体验（如适用）、原始源码、测试 Prompt、模型与测试条件、公开评测及运行说明；实际发布内容以每个作品的授权和证据为准。

Real screenshots, interactive demos where available, source, prompts, model and test conditions, evaluation, and reproduction instructions, subject to review and permissions.

## 目录 / Navigation

- [作品目录 / Experiments](experiments/README.md)
- [贡献指南 / Contributing](CONTRIBUTING.md)
- [授权说明 / Licensing](LICENSING.md)

欢迎通过 GitHub Issues 分享体验、复现结果和原创挑战建议。请勿提交个人信息、密钥或无权分享的素材。

Suggestions, reproduction reports and original challenge ideas are welcome via GitHub Issues. Please do not submit secrets, personal data or unauthorized materials.

## License / 授权

各件作品的代码许可和第三方声明请见相应目录。仓库的 [授权说明](LICENSING.md) 列明适用范围。

Each work includes its code license and third-party notices. See [Licensing](LICENSING.md) for scope.

## Gallery V1.0

从仓库根目录运行静态服务器，在浏览器打开首页。/ Serve the repository root and open the homepage in a browser.

```sh
python3 -m http.server --bind localhost 8000
```

- 展厅的样式、界面与双语作品资料在 `gallery/`。作品详情使用 `index.html?work=EXP-003&lang=zh`，体验使用 `play.html?work=EXP-003&lang=zh`。相对资源路径适配 GitHub Pages 项目子路径。
- 新增作品时，先按发布清单审查并准备 `experiments/<slug>/`，再在 `gallery/works.js` 增加记录和双语资料。有已知题目时，可在 `gallery/prompts-en.js` 增加英文译文。仅为已验证的小红书地址填写 `video`。
- Gallery UI and bilingual exhibit records live in `gallery/`. Add an approved experiment folder and one record in `gallery/works.js` to extend the collection. The original experiment files and checksums remain in their existing folders.
