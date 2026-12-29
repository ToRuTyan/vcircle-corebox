# 虚环 · 芯盒配卡器

[在线配卡](https://torutyan.github.io/vcircle-corebox/) · [天平赛助手](https://torutyan.github.io/vcircle-corebox/#tianping) · [使用说明](USAGE.md)

为《虚环》玩家制作的浏览器工具。输入候选机体、心得卡和已开格子，比较出战阵容、开格路线和卡牌摆法。无需登录，图片识别与方案计算都在本机完成。

## 开始使用

直接打开上方链接，或从仓库的 **Code → Download ZIP** 下载项目，解压后双击根目录的 `index.html`。使用时无需安装 Node.js。

| 功能 | 操作 |
| --- | --- |
| 配卡与开格 | 选择芯盒，核对已开格和拥有开格数。添加候选机体和心得卡后，可切换 1、2、3 人出战并比较方案。 |
| 截图导入 | 支持多张心得卡截图、截图粘贴与手动修正，也可以逐张添加并设置等级。 |
| 方案微调 | 长按拖动机体或卡牌，从未放入列表选卡换入，自动重新求解。 |
| 天平赛 | 逐轮上传三选一截图，核对角色并选择中文机体风格。拿满三人后，比较三个芯盒与各自附卡。 |

配卡结果会区分穷举最优与限时搜索结果。天平赛建议依据机体定位、队伍配合、站位及附卡条件，无法保证实战胜率。刷新或关闭页面会结束当前天平赛。

## 从源码构建

使用 Node.js 22 或更高版本，在仓库根目录运行以下命令。构建和测试均只使用 Node.js 内置模块，无需安装依赖、下载游戏客户端或连接外部服务。

```sh
node build.cjs
node test.cjs
```

第一条命令将重新生成根目录的 `index.html`。第二条命令检查页面是否与源码一致，并验证 1 至 3 人配卡、天平赛三轮选人、同名芯盒比较和空图识别。只想核对现有版本时，直接运行 `node test.cjs` 即可。

## 项目结构

- [src](src/) 包含配卡界面、求解器、截图导入和网页所需数据。更新日志单独放在 [release.json](src/release.json)。
- [arena](arena/) 包含天平赛界面、离线图像识别与推荐逻辑。
- [build.cjs](build.cjs) 将两套界面、数据、图标和许可文本合并为一个可离线使用的 HTML 文件。
- [test.cjs](test.cjs) 提供可重复运行的回归测试。

修改源码后，请将重新构建并测试通过的 `index.html` 与源码一同提交。GitHub Pages 直接提供根目录中的网页。

## 参考与致谢

感谢 [Kira-Queen7/VCircle_CoreBox_Helper](https://github.com/Kira-Queen7/VCircle_CoreBox_Helper) 和 [UtsumiEr1c3/VCircle_optimizer](https://github.com/UtsumiEr1c3/VCircle_optimizer)。相关许可见 [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt)。

本项目为玩家自制工具，与游戏官方无隶属关系。游戏名称、角色、图标等素材归各自权利人所有。
