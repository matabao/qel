# 资蛭通鉴

打开 `index.html` 即可浏览「蛭朝纪事」并搜索标题、正文或编号。顶部导航可切换到「蛭文观止」，首页的期中检测入口下方可以打开「纯爷生还录」。网页采用相对路径，可以在本地打开，也可以从 GitHub Pages 的仓库子路径访问。网站为纯静态页面，无需安装依赖或构建。

## 发布到 GitHub Pages

1. 在 GitHub 创建仓库，将本目录中的 `index.html`、`poetry.html`、`chronology.html`、`style.css`、`timeline.js`、`favicon.png`、`.nojekyll`、`README.md` 和 `assets` 文件夹上传到同一分支的根目录。
2. 打开仓库的 **Settings → Pages**，将 **Source** 设为 **Deploy from a branch**。
3. 选择刚上传文件的分支和 **/ (root)**，点击 **Save**。发布完成后，站点地址会显示在 Pages 设置页。

[GitHub Pages 官方配置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 更新内容

- 在 `index.html` 的时间轴中维护事件，保留事件 ID（如 `event-7`），以免已有跳转链接失效。
- 时间轴固定第 0 条在首位，其余条目按编号倒序排列。新增条目使用下一个编号，并更新区间跳转。每个区间链接指向该组的最大编号。
- 在 `poetry.html` 中维护诗文作品。《蛭努力的你》置顶，其余作品按收录时间倒序排列。诗词用换行保留原格式，较长的正文可放进 `details`。
- 在 `chronology.html` 中按赛事和日期维护「纯爷生还录」。
