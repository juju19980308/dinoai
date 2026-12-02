# DINO百科520 网站（总入口＋单一课程播放器）

整个百科是同一个网站、同一个网址：

```
index.html                 首页：选年级 → 依领域列出主题（主题总表 520 题），已上线的课可以点进去；化石图鉴进度
player.html?id=7-42        单一课程播放器：读 lessons/7-42/lesson.json
lessons/<编号>/            每课一个文件夹（index.html＋lesson.json，各课工作线交出的文件）
lessons/<编号>/_build/     建置工具从该课 index.html 抽出的图片、场景动画、字卡、配对游戏（自动产生）
lessons/index.json         已上线课程清单（自动产生）
data/topics.json           主题总表转出的目录（只收「保留、改标题、新增」，移除与并入的不列）
characters/mike/           恐龙主角米克（沿用 mike-component）
js/engine.js               自然课范本的场景动画引擎（原封不动搬过来）
js/player.js               播放器：教学视频、句子阅读、字卡学习、闯关测验、翻翻配对、学习记录
js/common.js               学习进度与化石规则
tools/build_site.py        建置工具
```

## 新增一课

1. 把那课的文件夹（例如 `7-42_化石形成记/`，内含 index.html 与 lesson.json）放进专案的 `lessons/`。
2. 执行 `python3 -I tools/build_site.py`（默认读 `/mnt/project-files/lessons`，也可用 `--src 文件夹`）。
3. 首页的那一课会自动变成可以点，网址是 `player.html?id=7-42`。

建置工具会检查 lesson.json 和 index.html 的 DATA、SEGQ、QZ_ZH、VOCAB 是否一致；不一致时会提醒，播放器以 lesson.json 为准（Julia 配音用的版本）。

## 播放器怎么读资料

| 内容 | 从哪里来 |
|---|---|
| DATA、SEGQ、QZ_ZH、VOCAB | lesson.json（大小写或包一层都可以） |
| 场景动画 SCENES、图片 IMGS／AR、中文字卡 ZH_CARDS、配对 G_PAIRS、贴纸 GROW | 该课 index.html（范本格式），由建置工具抽出 |
| 正式配音 | `lessons/<编号>/audio/index.json`（`"zh|句子": "档名.mp3"`），没有就用浏览器语音。直接双击开网页时读 `audio/index.js` |

- 有 SCENES：视频照该课自己的动画播放，一句话＝一个动画步骤。
- 没有 SCENES（例如只有 lesson.json）：改用「米克说故事」通用动画：米克依句子换表情与动作，画面显示句子与关键词字卡（有图就用图）。
  lesson.json 可选填 `ANIM`（`ANIM[段][句] = {"mike":"thinking","img":"图名","text":"画面大字"}`）指定动作。
- 没有 ZH_CARDS 就用 VOCAB 做字卡；没有 G_PAIRS 就用字卡图片自动产生配对；没有图片就变成中文↔英文配对。

## 化石

照作业手册：看完视频＋闯关测验过关（10 题答对 7 题，`js/common.js` 的 `PASS` 可改）得到 1 块化石，放进那一课「建议年级」的图鉴；第一只恐龙 3 块，之后每 5 块一只。进度存在浏览器（公司 App 内使用 ScienceStorage）。恐龙名单定案后再换上正式恐龙与「恐龙小教室」。

## 本机试看

JSON 用 fetch 加载，要用静态服务器开，例如在这个文件夹执行 `python3 -m http.server`，再开 http://localhost:8000/ 。

## 示范课

`lessons/demo-plant/` 是用「自然课范本.html」本身做的测试课，用来确认范本格式的动画能在播放器里跑。正式上线前删掉这个文件夹再跑一次建置工具即可。

## 配音

- Azure 台湾国语（米克默认男声云哲、音高 +10%、英文 Guy，语速 -10%；句首感叹词「咦、哇…」用 zh-CN-YunxiNeural 开心语气、正常速度），由 Jordan 电脑上的做课工具（`tools/dino-maker`）产生。
- 档名＝语言字母＋台词杂凑码，台词改了才需要重配那几句。`tools/make_voice_list.py` 列出播放器会念的每一句，清理规则必须和 `js/player.js` 的 `speak()` 一样。
- 播放器一句录音播完才换下一个画面，所以字幕和声音同步。组合句（「答对了！」＋解说、「非常棒！」＋「答对 8 题。」）会拆开播；没有录音的小句（例如「你得到 37 分。」）用浏览器语音补。

## 做课流水线（tools/dino.py）

```
python3 -I tools/dino.py check 2-31          内容自动检查（句数、句长、简体字／大陆用语、测验答案、图名）
python3 -I tools/dino.py lists 2-31 6-4      这一批的图片清单＋配音清单放进做课工具，重新打包 tools/dino-maker.zip
python3 -I tools/dino.py install 素材.zip    Jordan 上传的图片（img/*.webp）和配音（audio/）换进各课
python3 -I tools/dino.py publish             建置 → 无头浏览器试播每一课 → 重新打包 site.zip
python3 -I tools/dino.py status              进度表 → lessons/做课进度.csv
```

课程文件夹 `lessons/<编号>_<课名>/` 可以有 `img/`（做课工具生的图，同名盖过 index.html 的暂用图）和 `audio/`。

## 破音字（台湾读音）

- 依据 Jordan 的「共用资料审订表／台湾」，放在 `tools/pron/`（审订表 json、判读规则、交接手册）。
- `tools/pron.py`：全域用审订表的 `word_overrides`，每课再加 `lessons/<课>/读音.json` 的「词语」判读（例：`"骨头和牙齿": {"和": "ㄏㄢˋ"}`）。
- 配音清单的「念法」栏写成 `{字|注音}`，做课工具转成 `<phoneme alphabet="sapi" ph="注音">字</phoneme>`；念法改了就自动重配那几句。
- `dino.py check` 会把容易念错、还没判读的字列成错误，判读完才产生清单。

## 三个版本（繁体版、简体版、英文版）

同一套网站做出三个独立版本，各自一个网址：

```
python3 -I tools/build_versions.py --out <输出文件夹> --zip
```

- `tw/` 繁体版：原样。
- `cn/` 简体版：OpenCC 只转字形（t2s），词语照 `tools/cn_terms.tsv`（两岸用语表，可以自己加）。每课产生 `两岸用语对照_<编号>.csv` 给人工确认。配音用 `lessons/<编号>/audio_cn/`（云夏），没有就用浏览器语音。
- `en/` 英文版：英文为主、中文（繁体）为辅。界面文字在 `tools/i18n_en.py`，闯关题目在 `lessons/<编号>/i18n_en.json`。英文补配的句子放 `lessons/<编号>/audio_en/`。
- 配音清单：`python3 -I tools/make_voice_list_versions.py 7-42 --dist <输出文件夹>`，产生 `7-42cn_…简体配音清单.csv`、`7-42en_…英文补配音清单.csv`，放进 dino-maker 的「清单」。

播放器的版本由各版本的 `js/lang.js`（`window.SITE_LANG = 'tw' | 'cn' | 'en'`）决定。

## 图片强调、米克动作

- 讲到哪张图：每一句新出现的图片自动放大、发光，其他图稍微变淡（player.js 的 `focusOn`；场景程序也可以直接呼叫 `focusOn(图)`）。
- 米克讲话：配音播放时嘴巴一张一合（character.json 的 talk：每个姿势由闭到开的嘴型图）。没有图时用轻轻点头暂代。
- 米克拍翅：场景换成「开心」时拍 3 下翅膀（character.json 的 flap：收翅→微开→半开→全开，来回播）。没有图时暂用正面↔开心图。所有米克动作图放 characters/mike/frames/，所有课、三个版本共用。
