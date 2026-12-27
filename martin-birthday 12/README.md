# Happy Birthday, Martin — CORTIS

为 CORTIS 成员 Martin 打造的 8 页庆生静态网站，严格按 **3 → 4 → 5 → 6 → 7 → 8 → 9 → 10** 顺序整合为一页一屏的沉浸式体验。

## 页面与动效说明

- **第 3 页 · 燃烧信纸**：白纸与火柴点燃动效，点击纸面不规则烧蚀扩散、焦褐色卷曲边缘与灰烬飘散，显现韩语原文信件。
- **第 4 页 · 水墨拼图**：透明化处理的黑白水墨拼图框叠合三张 Martin 照片，边缘羽化自然融入拼图缺口。
- **第 5 页 · 呼吸照片墙**：开场圆环聚拢后散开轻盈漂浮，默认黑白，悬停或轻触恢复原色（当前已纳入 `4.zip` 全部 **30 张**照片）。
- **第 6 页 · 方块版画**：自动检测 `page6-bg.png` 内 8 个矩形版画区块，将 `文件1/` 全部 **8 张**照片以 `multiply` 混合模式融进版画肌理。
- **第 7 页 · 磁带（Spotify）**：`CORTIS GREEN` 海报背景 + 黑白磁带 SVG + 下方飘动磁带带条；接入 **Spotify 官方 IFrame API**（`3nDV7BC1cRsyNAHejaSUhe`），点击从 0 秒起播、10 秒自动暂停、鼠标移开暂停，触屏点按切换。
- **第 8 页 · 削铅笔**：代码复刻白底五线谱与黑色音符动态背景，黑灰等距削笔器与渐短铅笔、卷曲条纹缎带展开，伴随 `dream`、`Liberation`、`freedom`、`Aspiration`、`Desire`、`Soul`、`searching`、`Spirit`、`love`、`Obscurity` 与音符上浮消散。
- **第 9 页 · 文字帘幕**：`page9-bg.jpg` 静景底图 + 英文小字织成的丝质垂坠帘幕；点击撕开并播放从原视频提取的真实撕裂音效（`assets/audio/curtain-tear.mp3`），韩语信件如飞蛾钻出纸面乱飞后排列整齐。
- **第 10 页 · 旋转木马八音盒**：电光蓝背景（`#0a49ff`）+ 发光旋转木马与上升字母星点；点击后 Web Audio 合成《生日快乐歌》八音盒音色，随后升起蜡烛并保持火光 **15 秒**，上方金色小字 `make a wish` 渐暗至熄灭，底部保留手写体 `— Happy birthday —`。

## 本地预览

```bash
cd martin-birthday
python3 -m http.server 8000
# 浏览器打开 http://localhost:8000
```

> 请通过 HTTP 本地服务器打开（不要直接双击 `file://`），否则 Spotify IFrame API 与音频播放可能受浏览器策略限制。

## GitHub Pages 部署

1. 新建 GitHub 仓库（例如 `martin-birthday`），将本目录全部文件（含 `index.html` 与 `assets/`）推送到 `main` 分支根目录。
2. 进入仓库 **Settings → Pages → Build and deployment**，选择 **Deploy from a branch** → Branch 选 `main` / `/ (root)` → **Save**。
3. 等待约 1 分钟即可通过 `https://<用户名>.github.io/martin-birthday/` 访问。

## 后续补入 `0.zip` 照片（第 5 页）

将压缩包内其余照片放入 `assets/wall/` 并追加进 `assets/js/manifest.js` 的 `wall` 数组即可，第 5 页会自动适配全部照片数量，无需改代码。
