# 从一张图到 32 秒成片

[快速开始](../README.md) · [12 个效果的代码和参数](../fx/README.md) · [循环预览](loops.gif) · [实测定格](overview.png)

## 准备运行环境

这次在 Windows 上实测了 Node.js 24.18、npm 11.16、Chrome 159、带 libx264 和 AAC 的 FFmpeg、Python 3.12 和 NumPy 2.3.5。预览抽帧只需 Node、npm 和可用的桌面浏览器。01、02、08 使用 WebGL，浏览器需要正常启用图形渲染。

1. 在电脑上准备 [Node.js](https://nodejs.org/)、[Chrome](https://www.google.com/chrome/)。在工程根目录运行 `npm ci --ignore-scripts`，然后试 `npm run sample`。
2. 要生成 MP4，再装 [FFmpeg](https://ffmpeg.org/download.html)，用 `ffmpeg -version` 检查。试 `npm run one -- 04`。
3. 需要整片和数据校验时，安装 [Python](https://www.python.org/downloads/)，用虚拟环境安装 [锁定的 NumPy 版本](../requirements.txt)。完整运行建议预留至少 5 GB 的工作空间。

### Windows PowerShell

前两步已完成、`python` 指向 Python 3.12 时，在项目根目录执行下面这些命令。虚拟环境的路径只需为当前窗口设置。

```powershell
python -m venv .venv
$env:PYTHON = (Resolve-Path .\.venv\Scripts\python.exe).Path
& $env:PYTHON -m pip install -r requirements.txt
npm.cmd run build
```

如果软件装在自定义目录，可在启动前把 `CHROME`、`FFMPEG`、`PYTHON` 分别设为相应程序的完整路径。找不到 FFmpeg 时先确认指向可执行文件，避免误填文件夹。命令行能直接运行时可以不设置。

### macOS 和 Linux

以下为参考命令。本次只完成了 Windows 复跑，未在另外两个系统做整片验证。

```sh
python3.12 -m venv .venv
export PYTHON="$PWD/.venv/bin/python"
"$PYTHON" -m pip install -r requirements.txt
npm run build
```

## 每一步在做什么

| 入口 | 输入、步骤与产物 |
| --- | --- |
| [mark.js](../mark.js) | 以 1000 × 1000 为坐标系，从一片贝塞尔轮廓生成六片叶子，提供路径、采样点和遮罩。 |
| [render.mjs](../render.mjs) 与 [harness.js](../harness.js) | 每次把一个动画库打包到本地临时页面。Chrome 使用项目内的独立临时目录，逐帧按时间绘制，向仅监听 127.0.0.1 的本地进程交回透明 PNG。 |
| [measure.mjs](../measure.mjs) | 从 01–06 的 240 帧序列计算六路变化量。整片会更新根目录下的 [motion.json](../motion.json)。只想单跑 09 可以保留随附的数据。 |
| [layout.mjs](../layout.mjs) 与 [compose.mjs](../compose.mjs) | 合成开头、六组分屏、结尾及独立片段。内嵌文字优先使用 Noto Sans SC、Microsoft YaHei、Segoe UI 等本机字体。 |
| [foley.py](../foley.py) 与 [finish.mjs](../finish.mjs) | 用滤波噪声和短促冲击生成音效。FFmpeg 拼成竖屏 32 秒和横屏 12 秒的文件。未加入音乐。 |
| [verify.py](../verify.py) 与 [probes.mjs](../probes.mjs) | 解码两支主片与 12 支独立片段，检查画面运动、轮次、对应关系，并在副本中改变波源和数据顺序。 |

## 怎么判断复现成功

在工程根目录打开 `delivery`。竖屏视频开头是十二格，08 秒显示碎裂和描边，20 秒是数据律动和立体叠层，28 秒回到十二格。横屏版同时播放 12 段，连续三轮。导出的帧率不代表手机实时运行时的速度。

`npm run build` 包含检查。如果已有完整的 `frames`、`solo`、`delivery` 等输出，可以直接运行 `npm run verify`。成功时，视频检查会输出 `PASS`，接着跑两组干预实验。整个命令应正常退出，并写出 `results.json` 和 `controls.json`。

| 检查项 | 本次 Windows 实测 |
| --- | --- |
| 抽帧 | 12 个库各 5 帧，共 60 张，另有一张预览拼图 |
| 全量渲染 | 12 组透明序列，每组 240 张，共 2,880 张 |
| 竖屏与横屏 | 分别为 1,920 帧和 720 帧。横屏按 384 × 216 灰度抽样，三轮逐帧一致 |
| 分屏对应 | 对每组完整 240 帧比较内圈分块亮度。独立视频与对应分屏的相关系数在 0.99897 和 0.99976 之间 |
| 修改参数 | [04 描边图](gsap.png) 比较 124 毫秒和 60 毫秒的间隔。07 移动波源后，前期变化区域偏向左侧。09 对调两路输入后，对应叶片亮带改变 |

### 为什么重做的文件大小可能有变化

在同一台电脑的首次独立复跑中，12 段里有 10 段独立 MP4 的 SHA-256 与原试片一致。透明帧按解码后的 RGBA 比较，2,880 帧里有 208 帧出现像素差异，单帧最多有 51 个像素不同。06 的变化会影响 09 的输入。字体、显卡、浏览器版本和视频编码器也可能影响结果。请以画面、时间、帧数和脚本检验为准。

### 常见问题

- **只有黑底或缺少某一格。** 先看终端里哪个编号失败。用 `npm run one -- 04` 确认 2D 渲染正常。如果仅 01、02、08 失败，检查 Chrome 的 WebGL 支持。
- **改了 01，09 没变化。** 单跑 09 使用现有数据。要用新的动画测量，请重新跑整片。
- **只替换了 logo.svg，输出没变化。** 该文件是轮廓示例。实际绘制读取 [mark.js](../mark.js) 的路径定义。
- **中文变成方框。** 先检查系统中文字体或 [layout.mjs](../layout.mjs) 中的字体回退，再重新合成。
