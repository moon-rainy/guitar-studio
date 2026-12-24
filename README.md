# 弦间 · Guitar Studio

中文吉他练习室，包含调音器、十级基本功、六线谱跟练、实时指法和和弦拆解。前端使用原生 JavaScript 和 Web Audio，无需数据库或构建步骤。

## 快速开始

下载并解压仓库，或执行以下命令后在浏览器打开链接。

```sh
git clone https://github.com/moon-rainy/guitar-studio.git
cd guitar-studio
python -m http.server 8000 --bind 127.0.0.1
```

- [进入本机练习室](http://127.0.0.1:8000/index.html#practice)。也可以直接用浏览器打开下载目录中的 `index.html`，点击「练习室」。调音时请允许麦克风访问。
- 公开仓库提供练习谱、合成示范和分析工具，不包含个人 MP3、歌词、模型或分离音轨。开始练习不需要这些文件。使用录音对照时，请自行准备有权使用的对应版本，在项目根目录创建 `local-audio`，按下表前缀命名，例如 `pop0.mp3`、`pop0-guitar.flac` 和 `pop0-backing.flac`。
- 安装 Node.js 后可用 `node tests/test.cjs` 检查音高、曲谱和练习数据。以下相对页面链接供本地使用。


打开 [练习室曲目列表](index.html#practice)，或直接打开 [六线谱](solo.html#putong)。所有歌曲共用 Do Me, Baby 的练习界面。选择乐句后，点谱上的数字试听，或点「逐音练习」。顶行是最细的 1 弦，0 为空弦。指板绿点中的 1 到 4 分别是食指、中指、无名指和小指。关闭单句循环可连续播放。

## 目录导航

三个入口保留在根目录。用 `index.html` 打开练习室、调音器和记录，`solo.html` 打开六线谱，`theory.html` 打开和弦拆解。

| 目录 | 用途 |
| --- | --- |
| [src/js](src/js/) | 页面逻辑、声音播放、曲库加载和基本功课程 |
| [src/css](src/css/) | 公共样式与各页面布局 |
| [data](data/) | 曲目元数据、六线谱、校谱结果和指法方案 |
| [analysis](analysis/) | 分轨、音高识别、校谱、指法计算和导出脚本 |
| [exports](exports/) | 可下载的逐音表、校订表和 MIDI |
| [docs](docs/) | [Do Me, Baby 伴奏说明](docs/Do-Me-Baby.md) |
| [tests](tests/) | 页面资源、音高、谱面、指法和课程测试 |
| [legacy](legacy/) | 已停用的旧版跟弹界面，仅供查阅 |

`local-audio/` 存放个人录音、歌词、分轨与分析缓存，`preview/` 存放本地预览。两者均由 Git 忽略。

## 基本功与难度

在[练习室](index.html#practice)按 L1 至 L10 筛选。等级针对本项目的谱面，综合考虑跨度、同时按弦数量、节奏和换把。分级不对应正式考级。整曲等级是综合参考，局部可能更难。等级、练习动作和建议速度由本项目设计。

建议先做离琴热身，再从[中指与无名指交替](solo.html#alternate)开始。持琴训练默认 40 BPM，预备四拍，弹八拍后停下。练习跨度依次为 8/9、8/10、5/7、2/4 品。手能放松再进阶，无需用力撑开手指。

参考 [BAPAM 演奏者健康指南](https://www.bapam.org.uk/wp-content/uploads/2021/03/BAPAM-Factsheet_Performance-Health-Guide-for-Instrumentalists.pdf)，疼痛时停止，练习时定期休息。在同一标签页累计播放 30 分钟会暂停并提示休息 5 分钟。计时仅统计六线谱播放，不含逐音试听或实际离线练琴。

## 录音与六线谱

| 曲目 | 乐句 | 本地文件前缀 |
| --- | ---: | --- |
| [Do Me, Baby](solo.html#prince) | 31 | tokyo |
| [老街](solo.html#laojie) | 40 | pop0 |
| [寂寞的季节](solo.html#jimo) | 37 | pop1 |
| [普通朋友](solo.html#putong) | 49 | pop2 |
| [瘦子](solo.html#shouzi) | 28 | pop3 |
| [明年依然好时节（纵然我的相思）](solo.html#mingnian) | 21 | pop4 |

按练习室页首的方案调音。老街、明年依然好时节全弦降半音，瘦子只降第六弦到 D2，寂寞的季节标准调弦夹一品，其余标准调弦不夹。先调音再夹，品号从夹后算，和弦名按实音。以上是练习指法方案，未确认原演奏者用法。可以切换原声、吉他分轨、去吉他伴奏。再点一次选中的音轨即可回到合成示范。点「回听这一音」会播放当前录音中该音附近的一小段。五首中文录音的歌词使用 local-audio/pop-lyrics.js。录音、分轨和歌词留在本机。

Prince 前 18 句沿用独奏校订谱，后面 13 句以及其余五首歌来自分轨自动转谱。虚线音符表示需要优先核对。分轨有串音和漏音，谱上的指法、延音、音高波动和参考和弦均为推定。没有检出清晰起音的乐句会显示提示，可以跳到下个有谱乐句。播放位置按录音秒数同步，《老街》按 6/8 拍显示，其余每句显示八个练习拍，速度值为参考。

[晴天](solo.html#sunny)、[欢乐颂](solo.html#ode)、[小星星](solo.html#star)、[两只老虎](solo.html#tigers) 采用教学编配，无对应原录音。《晴天》可自行导入歌词。

每一级都能在练习室筛选出技术练习和配套歌曲。当前收录 17 项持琴练习、离琴热身和 3 项听力与入门课。可从歌曲页下方进入配套练习。

- [最小按弦力度](solo.html#pressure) 和 [留一指，动一指](solo.html#anchor) 分别参考 Classical Guitar Corner 的[力度控制](https://www.classicalguitarcorner.com/left-hand-exercises/)与[固定手指练习](https://www.classicalguitarcorner.com/fixed-fingers-guitar-exercise/)。这里从一根保留指开始。
- [一分钟换和弦](solo.html#change) 参考 [JustinGuitar](https://www.justinguitar.com/guitar-lessons/perfect-fast-changes-b2-802)，在练习目标下方计时，手动填写清晰转换次数。
- 参考 [Trinity College London](https://www.trinitycollege.com/qualifications/music/grade-exams/classical-guitar) 将音阶、分解和弦和曲目衔接的教学方法，自编 [C 大调音阶](solo.html#scale) 和 [Em 分解和弦](solo.html#arp)。

## 左右手指法

指板绿点是当前音，蓝色横条表示横按覆盖范围，蓝点表示建议保留或提前摆好的手指，灰点预告下一音。指法会随相邻音变化。同一手指同时标在同一品的多根弦上表示横按。分组箭头表示录音里同时出现的音较难一手按住，练习时可以分两次拨，示范音保留原时间。

右手按粗弦到细弦列出建议。单独练习《老街》开头时，全弦降半音，中指留在 6 弦 3 品，无名指按 2 弦 3 品，食指按 3 弦 2 品再松开。按 6/8 拍分两组数。

## 核对推定音

六首录音的播放控制下方有「校谱」栏。选类别后点「下一处」，可定位并试听合成音。选择吉他分轨再点「回听这一音」，可核对实际录音。有重复段依据的补音还可点「听对应乐句」对比另一次演奏。曲谱按每根弦标注，多个音同时响时可能有不同的判断。

- 紫色为推定补音。重复乐句提供候选音高，目标位置要有相应的分轨起音、基频及邻近音型。
- 蓝色为推定保留。分轨或重复乐句与其他线索相符，继续使用识别到的音。
- 橙色虚线为待核对。保留原识别音，证据不足时不强行改成和弦内音。

[音符校订表](exports/音符校订.csv) 按曲目、乐句和录音时间排列。校订层保存在 `data/score-review.js` 中，原始转谱文件保留。参考和弦是近似编配，界面按十二平均律统一使用升号音名，同音异名的写法可能与调内拼写不同。

## 本地维护

日常练习用浏览器直接打开即可。重新分析时，在 Windows Python 环境安装 PyTorch、Demucs、NumPy、SciPy、SoundFile、Basic Pitch 0.4.0 与 ONNX Runtime，确保 ffmpeg 可用。将六份 MP3 按上述前缀放在 local-audio，依次运行以下命令。模型目录需包含 5c90dfd2-34c22ccb.th。

~~~powershell
python analysis/stems.py 模型目录 tokyo pop0 pop1 pop2 pop3 pop4
python analysis/infer.py tokyo pop0 pop1 pop2 pop3 pop4
python analysis/transcribe.py tokyo pop0 pop1 pop2 pop3 pop4
python analysis/reconcile.py
node analysis/fingering.cjs
node analysis/export-context.cjs --grips
node analysis/export-solo.cjs
node tests/test.cjs
~~~

重新生成会覆盖对应的分轨、分析缓存和 `data/score-*.js`。Prince 前 18 句另由 `data/solo-live.js` 提供。

## 和弦拆解

[打开和弦拆解](theory.html)。建议按以下顺序练习。

1. 听 C 和 Cm，找出移动半音的三音。听 Cmaj7 和 C7，辨认两个不同的七音。换一个根音再试一次。
2. 在吉他指板页选 C → Cmaj7，再选 Cmaj7 → Cmaj9。听单根弦，找出每次松开手指时发生的变化。夹第 4 品后，手型与音程不变，实音升高四个半音。
3. 在歌曲进行页把《晴天》从 G 大调移到 C 大调。再把 Do Me, Baby 从 B 大调移到 G 大调，对照跟弹手型。展开尾奏说明听低音保持不变时上方音符的移动。
4. 在举一反三页完成五题，查看答案解析。记录保存在当前浏览器。页面中的试听为合成示范。

和弦构成页使用根音向上排列的音程，方便听辨。指板页按吉他弦序播放，会包含重复音、八度变化和重新排列。
