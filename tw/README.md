# DINO百科520 網站（總入口＋單一課程播放器）

整個百科是同一個網站、同一個網址：

```
index.html                 首頁：選年級 → 依領域列出主題（主題總表 520 題），已上架的課可以點進去；化石圖鑑進度
player.html?id=7-42        單一課程播放器：讀 lessons/7-42/lesson.json
lessons/<編號>/            每課一個資料夾（index.html＋lesson.json，各課工作線交出的檔案）
lessons/<編號>/_build/     建置工具從該課 index.html 抽出的圖片、場景動畫、字卡、配對遊戲（自動產生）
lessons/index.json         已上架課程清單（自動產生）
data/topics.json           主題總表轉出的目錄（只收「保留、改標題、新增」，移除與併入的不列）
characters/mike/           恐龍主角米克（沿用 mike-component）
js/engine.js               自然課範本的場景動畫引擎（原封不動搬過來）
js/player.js               播放器：教學影片、句子閱讀、字卡學習、闖關測驗、翻翻配對、學習紀錄
js/common.js               學習進度與化石規則
tools/build_site.py        建置工具
```

## 新增一課

1. 把那課的資料夾（例如 `7-42_化石形成記/`，內含 index.html 與 lesson.json）放進專案的 `lessons/`。
2. 執行 `python3 -I tools/build_site.py`（預設讀 `/mnt/project-files/lessons`，也可用 `--src 資料夾`）。
3. 首頁的那一課會自動變成可以點，網址是 `player.html?id=7-42`。

建置工具會檢查 lesson.json 和 index.html 的 DATA、SEGQ、QZ_ZH、VOCAB 是否一致；不一致時會提醒，播放器以 lesson.json 為準（Julia 配音用的版本）。

## 播放器怎麼讀資料

| 內容 | 從哪裡來 |
|---|---|
| DATA、SEGQ、QZ_ZH、VOCAB | lesson.json（大小寫或包一層都可以） |
| 場景動畫 SCENES、圖片 IMGS／AR、中文字卡 ZH_CARDS、配對 G_PAIRS、貼紙 GROW | 該課 index.html（範本格式），由建置工具抽出 |
| 正式配音 | `lessons/<編號>/audio/index.json`（`"zh|句子": "檔名.mp3"`），沒有就用瀏覽器語音。直接雙擊開網頁時讀 `audio/index.js` |

- 有 SCENES：影片照該課自己的動畫播放，一句話＝一個動畫步驟。
- 沒有 SCENES（例如只有 lesson.json）：改用「米克說故事」通用動畫：米克依句子換表情與動作，畫面顯示句子與關鍵詞字卡（有圖就用圖）。
  lesson.json 可選填 `ANIM`（`ANIM[段][句] = {"mike":"thinking","img":"圖名","text":"畫面大字"}`）指定動作。
- 沒有 ZH_CARDS 就用 VOCAB 做字卡；沒有 G_PAIRS 就用字卡圖片自動產生配對；沒有圖片就變成中文↔英文配對。

## 化石

照作業手冊：看完影片＋闖關測驗過關（10 題答對 7 題，`js/common.js` 的 `PASS` 可改）得到 1 塊化石，放進那一課「建議年級」的圖鑑；第一隻恐龍 3 塊，之後每 5 塊一隻。進度存在瀏覽器（公司 App 內使用 ScienceStorage）。恐龍名單定案後再換上正式恐龍與「恐龍小教室」。

## 本機試看

JSON 用 fetch 載入，要用靜態伺服器開，例如在這個資料夾執行 `python3 -m http.server`，再開 http://localhost:8000/ 。

## 示範課

`lessons/demo-plant/` 是用「自然課範本.html」本身做的測試課，用來確認範本格式的動畫能在播放器裡跑。正式上線前刪掉這個資料夾再跑一次建置工具即可。

## 配音

- Azure 台灣國語（米克預設男聲雲哲、音高 +10%、英文 Guy，語速 -10%；句首感嘆詞「咦、哇…」用 zh-CN-YunxiNeural 開心語氣、正常速度），由 Jordan 電腦上的做課工具（`tools/dino-maker`）產生。
- 檔名＝語言字母＋台詞雜湊碼，台詞改了才需要重配那幾句。`tools/make_voice_list.py` 列出播放器會念的每一句，清理規則必須和 `js/player.js` 的 `speak()` 一樣。
- 播放器一句錄音播完才換下一個畫面，所以字幕和聲音同步。組合句（「答對了！」＋解說、「非常棒！」＋「答對 8 題。」）會拆開播；沒有錄音的小句（例如「你得到 37 分。」）用瀏覽器語音補。

## 做課流水線（tools/dino.py）

```
python3 -I tools/dino.py check 2-31          內容自動檢查（句數、句長、簡體字／大陸用語、測驗答案、圖名）
python3 -I tools/dino.py lists 2-31 6-4      這一批的圖片清單＋配音清單放進做課工具，重新打包 tools/dino-maker.zip
python3 -I tools/dino.py install 素材.zip    Jordan 上傳的圖片（img/*.webp）和配音（audio/）換進各課
python3 -I tools/dino.py publish             建置 → 無頭瀏覽器試播每一課 → 重新打包 site.zip
python3 -I tools/dino.py status              進度表 → lessons/做課進度.csv
```

課程資料夾 `lessons/<編號>_<課名>/` 可以有 `img/`（做課工具生的圖，同名蓋過 index.html 的暫用圖）和 `audio/`。

## 破音字（台灣讀音）

- 依據 Jordan 的「共用資料審訂表／台灣」，放在 `tools/pron/`（審訂表 json、判讀規則、交接手冊）。
- `tools/pron.py`：全域用審訂表的 `word_overrides`，每課再加 `lessons/<課>/讀音.json` 的「詞語」判讀（例：`"骨頭和牙齒": {"和": "ㄏㄢˋ"}`）。
- 配音清單的「念法」欄寫成 `{字|注音}`，做課工具轉成 `<phoneme alphabet="sapi" ph="注音">字</phoneme>`；念法改了就自動重配那幾句。
- `dino.py check` 會把容易念錯、還沒判讀的字列成錯誤，判讀完才產生清單。

## 三個版本（繁體版、簡體版、英文版）

同一套網站做出三個獨立版本，各自一個網址：

```
python3 -I tools/build_versions.py --out <輸出資料夾> --zip
```

- `tw/` 繁體版：原樣。
- `cn/` 簡體版：OpenCC 只轉字形（t2s），詞語照 `tools/cn_terms.tsv`（兩岸用語表，可以自己加）。每課產生 `兩岸用語對照_<編號>.csv` 給人工確認。配音用 `lessons/<編號>/audio_cn/`（雲夏），沒有就用瀏覽器語音。
- `en/` 英文版：英文為主、中文（繁體）為輔。介面文字在 `tools/i18n_en.py`，闖關題目在 `lessons/<編號>/i18n_en.json`。英文補配的句子放 `lessons/<編號>/audio_en/`。
- 配音清單：`python3 -I tools/make_voice_list_versions.py 7-42 --dist <輸出資料夾>`，產生 `7-42cn_…簡體配音清單.csv`、`7-42en_…英文補配音清單.csv`，放進 dino-maker 的「清單」。

播放器的版本由各版本的 `js/lang.js`（`window.SITE_LANG = 'tw' | 'cn' | 'en'`）決定。

## 圖片強調、米克動作

- 講到哪張圖：每一句新出現的圖片自動放大、發光，其他圖稍微變淡（player.js 的 `focusOn`；場景程式也可以直接呼叫 `focusOn(圖)`）。
- 米克講話：配音播放時嘴巴一張一合（character.json 的 talk：每個姿勢由閉到開的嘴型圖）。沒有圖時用輕輕點頭暫代。
- 米克拍翅：場景換成「開心」時拍 3 下翅膀（character.json 的 flap：收翅→微開→半開→全開，來回播）。沒有圖時暫用正面↔開心圖。所有米克動作圖放 characters/mike/frames/，所有課、三個版本共用。
