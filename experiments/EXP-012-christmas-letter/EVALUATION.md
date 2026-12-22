# 验证 / Verification

2026-12-22：对展厅适配版使用桌面 Chrome 分别以 900×600 和模拟 390×844 视口验证：页面显示、转动至 90°、修改祝福、进入和退出短片预览均通过，测试期间无页面错误及外部网络请求。模拟手机视口验证了保存 HTML、重新打开及保留自定义文字。源码重建 HTML 的 SHA-256 与发布版一致。

桌面运行与手机视口均为同一台电脑的 Chrome；实体手机、其他浏览器、完整 24 秒短片、长时性能和不同系统字体未作全面验证。短片预览无配乐，未评分。

On December 22, 2026, Chrome checks on desktop and a simulated mobile viewport covered rotation, editing and film entry/exit without page errors or external requests. Saving and reopening an HTML card with a custom message was checked in the simulated mobile viewport. The build matched the published HTML hash. Physical devices, other browsers, the complete film and long-run performance remain unverified.
