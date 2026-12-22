# 圣诞树的另一面 · A Christmas Letter

**EXP-012 · GPT-6.3 Astra · Codex**

一棵冰蓝色粒子圣诞树，转过 90°，藏在树侧面的祝福便显现出来。写下自己的短句，转动拆信，或将贺卡保存为离线 HTML。

A particle Christmas tree reveals a hidden message when turned 90 degrees. Write a short message, turn the tree and save a standalone greeting card.

[在线体验 / Play](https://hjay1101.github.io/ai-creativity-gallery/play.html?work=EXP-012&lang=zh) · [交互版 HTML](index.html) · [源码 ZIP](source.zip?raw=true) · [原始拍摄母版](original.html) · [评测](EVALUATION.md) · [许可证](LICENSE)

![作品实际运行画面](preview.webp)

拖动底部滑杆或点「转动拆信」；「写一封」支持 1–7 个汉字、字母或数字。短片预览无配乐。需要支持 WebGL2 的浏览器，文字效果依赖本机字体。

Drag the slider or use the turn button; write 1–7 Chinese characters, letters or digits. The short-film preview is silent. WebGL2 is required; typography depends on local fonts.

## 版本与边界 / Versions and limitations

归档的原始 HTML 是无声拍摄母版，由外部脚本控制画面，不含完整交互界面。创作会话在互动版完成前中断，留存源码缺少降级模块。展厅版从留存源码构建：移除缺失模块的导入、在 WebGL2 不可用时显示提示，并将构建脚本改为本地依赖；未附加音频。原始母版单独保留，哈希见 [SHA256SUMS](SHA256SUMS)。

The archived HTML is a silent capture master controlled externally. The creation session ended before the interactive version was finished and the remaining source lacks a fallback module. The gallery adaptation removes that import, shows a WebGL2 requirement when unavailable, and uses local build dependencies. The original capture master is preserved separately.

源码包需 Node.js；运行 `npm install` 和 `npm run build` 重建。原始 Prompt 由多轮对话形成，本目录仅给出经过概括的创意要求，非逐字原文。原视频不包含在本发布中。
