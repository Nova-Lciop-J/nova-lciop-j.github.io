# 沈天恩 · Tianen Shen

[English](https://nova-lciop-j.github.io/) · [中文主页](https://nova-lciop-j.github.io/zh/)

GitHub Pages 从 `main` 分支根目录发布。页面、字体、头像和论文配图均随站点托管，无需安装依赖。

## 动态背景

鲸鱼、尾迹、气泡和点击水波由 [assets/ocean.js](assets/ocean.js) 在浏览器中绘制，不请求外部素材。尾迹随鲸尾摆动逐渐消散，鼠标靠近时，附近的气泡和粒子会轻微偏移。滚动到论文区时，背景不透明度逐渐降至 27%，返回首屏时恢复。

使用鼠标时，淡蓝色光晕跟随指针移动。悬停在头像、联系方式、动态、筛选面板或论文卡片上时，对应区域轻微上浮，渐变边框的亮部朝向鼠标。触屏不触发这些效果。交互逻辑见 [assets/pointer.js](assets/pointer.js)。

导航栏会标记当前章节。滚动时，每个新章节首次进入视野会渐入。按 `Shift + P` 可以暂停或恢复背景动画、渐入、卡片悬浮和主题过渡，浏览器会记住选择。开启系统的“减少动态效果”后，页面默认使用静态背景。打印时隐藏背景。

## 预览

双击 `index.html` 打开英文版，点击导航栏中的“中文”切换语言。也可以直接打开 `zh/index.html`。如需用本地服务器预览，在仓库根目录运行

```powershell
python -m http.server 8269 --bind 127.0.0.1
```

浏览器访问 [英文版](http://127.0.0.1:8269/) 或 [中文版](http://127.0.0.1:8269/zh/)。支持 `#news`、`#publications`、`#applications`、`#awards` 等页内链接。

## 编辑资料

常规更新只需改 [profile.js](profile.js)。保存为 UTF-8，刷新页面即可预览。所有部署的文件都能被访客读取，请只放入可以公开的资料。

| 内容 | 更新方法 |
| --- | --- |
| 身份、头像、联系方式 | 修改 `name`、`role`、`avatar` 和各平台链接。换照片时可直接替换 `assets/images/avatar.jpg`。空链接会隐藏。 |
| 个人简介 | 修改 `about`、`research` 和简历中的 `education`。可用 `**强调**` 和 `[链接文字](https://example.com/)`。 |
| 引用量 | `citations` 默认为 `null`，只显示 Google Scholar 链接。如需展示徽章，可填入含 `total` 和 `asOf` 的对象，分别表示引用总数和统计日期。 |
| 动态 | 在 `news` 开头插入新记录，日期使用 `YYYY-MM`。 |
| 论文 | 复制 `papers` 中的条目，使用唯一 `id`，补充 `tags`、年份、作者和资源链接。作者名与 `name.en` 一致时自动高亮。作者名后可加 `*` 或 `#` 标注共同一作、通讯作者。 |
| 在投 | 加入 `review` 标签，在 `venue` 填写投稿会议或期刊。未定的期刊年份可省略。点击“在投”可单独查看，也可[直接打开在投列表](https://nova-lciop-j.github.io/?lang=zh&view=review#publications)。录用后移除 `review` 并补充 `conference`、`year` 和正式链接。 |
| 论文配图 | 把高清图和缩略图放入 `assets/images/`，在论文条目里设置 `image`、`thumbnail` 和图片说明 `imageAlt`。省略 `thumbnail` 时列表直接显示高清图。 |
| 论文引用 | 默认从当前条目生成 BibTeX 草稿。如有正式条目，给对应论文加上 `bibtex` 字段，内容为完整 BibTeX 字符串。 |
| 筛选 | `first` 为一作或共同一作。若有此类论文，初次打开只显示这些论文。“查看全部”清空筛选。主题可以扩展，年份和计数会自动更新。 |
| 项目、服务经历和获奖 | 修改 `applications`、`services` 和 `awards`。空栏目及其导航会自动隐藏。 |
| 学术简历 | 默认从本页资料生成，可打印或保存为 PDF。要换成现成简历，请把文件放进 `assets`，将 `cv` 设为 `'assets/cv.pdf'`。 |
| 访客 | 默认关闭。已有访客地图服务时，将 `visitors` 设为含有 `image` 与 `url` 的对象。图片加载会向统计服务发送网络请求。 |

部署时保留 `index.html`、`profile.js`、`assets/`、`zh/` 和 `.nojekyll` 的相对位置。预览和测试文件夹 `output/` 与 `.playwright-cli/` 已被 Git 忽略，无需上传。

## 资料与出处

- 版式与交互参考[邱翔飞的主页](https://qiu69.github.io/)，使用独立的静态 HTML、CSS 和 JavaScript 实现。
- 头像由本人提供。个人链接包括 [GitHub](https://github.com/Nova-Lciop-J)、[Google Scholar](https://scholar.google.com/citations?user=_O7KRlAAAAAJ)、[OpenReview](https://openreview.net/profile?id=~Tianen_Shen1) 和 [DBLP](https://dblp.org/pid/429/0821.html)。
- ARISE 和 SpikeGNN 配图由作者提供。其他论文配图取自 [WrapFlow 图 1](https://arxiv.org/html/2607.28035v1)、[SEER 图 3](https://arxiv.org/html/2602.00589v1) 与 [BITS 图 2](https://arxiv.org/html/2609.33303v1)。相关录用信息见[胡吉林老师主页](https://hujilin1229.github.io/)及 [SEER 代码仓库](https://github.com/decisionintelligence/SEER)。
- 获奖情况来自本人提供的简历与日期，竞赛英文名称见[大赛章程](https://www.aicomp.cn/bylaws)。
- 正文使用 Crimson Pro，导航栏使用 Outfit，均为 Fontsource 提供的可变字体。许可见 [Crimson Pro](assets/fonts/OFL.txt) 和 [Outfit](assets/fonts/Outfit-OFL.txt)。
