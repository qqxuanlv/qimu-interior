# 栖木空间 · 暖木之居

[打开 3D 样板房](https://qqxuanlv.github.io/qimu-interior/) · [下载剖切模型 GLB](https://qqxuanlv.github.io/qimu-interior/qimu.glb) · [手机二维码](mobile.png)

![全屋预览](preview.jpg)

GLB 对应默认配色的软装鸟瞰，按建筑结构、硬装和软装分组，保留开敞的两侧外墙。交互视角、实时阴影和切换功能见网页。

以 10 m × 7.2 m、层高 2.8 m 的示例户型展示平面设计、空间建模、硬装和软装四个阶段。用于方案沟通，现场施工需另行测绘与深化。

- 在电脑上拖动旋转，滚轮缩放，右键拖动平移。
- 在手机上单指旋转，双指缩放或平移。
- 左上角切换全屋、房间和正俯视。右上角切换配色，分享按钮可生成当前阶段、预设视角及配色的二维码。
- 单文件 `index.html` 内含模型、程序与纹理生成代码，支持直接打开。3D 视图需要 WebGL 2。

## 修改与构建

在 `src` 目录运行 `npm install` 和 `npm run build`，生成仓库根目录的 `index.html`。GitHub Pages 使用 main 分支根目录。

- `house.js` 负责模型、材质和分层，单位为米。
- `plan.jsx` 负责手工绘制的示意平面，调整户型时需同步修改。
- `viewer.js` 负责光照、相机和轨道控制。
- `app.jsx` 与 `style.css` 负责交互和版式。迁移部署时请同步替换分享地址。
- 第三方组件许可见 `src/NOTICES.txt`。
