# Throughline

[English](README.md) · **繁體中文**

[![CI](https://github.com/Lother13501350/throughline/actions/workflows/ci.yml/badge.svg)](https://github.com/Lother13501350/throughline/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **不想自己跑？** 同一位作者做的 [Motiarc](https://motiarc.com/go/throughline-readme) 可以替你把影片做出來。說說你的生意就能開始，第一支片的預覽免費。這個技能本身免費、開源。

給 Claude 一個產品名稱，你會拿到一部完整的品牌影片，長度由內容決定：一個只適合這個產品的構想（實體比喻、跳出螢幕的介面，或兩者結合），從真實標誌倒推設計，經過去背和改造的真實素材，用程式寫的 2D 與空間動態，配樂與音效，旁白混音，輸出 1080p60。

![框裡的水壺換了價錢和形狀，兩個人拿著變成產品顏色的杯子喝水，最後一整面買家填滿畫面。](docs/film.webp)

<sub>一部 90 秒影片的片段，用這個技能寫下的方法做成。</sub>

它是給 [Claude Code](https://code.claude.com) 用的 [Agent Skill](https://agentskills.io)：一套從研究到交付的流程，加上 `tl` 工具組，負責代理人自己做不到的事，例如把人從影片裡去背、找出音樂的拍點、檢查每一格、算圖。

> **Throughline 還在 1.0 之前。** 在那之前，指令和檔案可能在版本之間改變，[變更紀錄](CHANGELOG.md)會寫清楚。

## 快速開始

需要 [Node](https://nodejs.org) 20.9 以上、[Python](https://www.python.org) 3.10 以上、[ffmpeg](https://ffmpeg.org) 和 Claude Code。

**1. 安裝**（只需一次）。在 Claude Code 輸入：

```
/plugin install throughline --marketplace Lother13501350/throughline
```

問要不要加入 marketplace 時回答 `y`，再選安裝範圍。桌面 App 不能用 `/plugin`：點輸入框旁的 **+**，選 **Plugins**、**Add marketplace**，填 `Lother13501350/throughline`，再按 **Add plugin**。

它在清單上顯示為 **Throughline by Motiarc**。如果直接在外掛清單搜尋「throughline」，可能會找到別的作者做的同名外掛，那個是用來寫程式設計文件的，跟這個沒有關係。

**2. 按下按鈕。** 在你的專案裡打開 Claude Code，輸入框上方會有一排，右邊是 **Make** 按鈕（中文版是「製作」）。按下去，Claude 會先讀專案本身（README、介面、文案、logo 檔），檢查電腦並裝好工具需要的東西，再一步步做下去。那一排會顯示目前做到第幾步，也有 **停下來** 的按鈕；在桌面 App 和 VS Code 裡，製作期間會有紅點持續閃爍。做到 HTML 預覽時會停下來：那一排會出現 **打開預覽**，看過沒問題再按 **做正式版**。在桌面 App 裡，預覽做好就會自動在對話右側打開，按縮圖也能再打開；其他地方按 **打開預覽**，會用瀏覽器打開。

**3. 指著畫面改。** 播放中點一下畫面就會停住，並選到你點的東西：瓶子、標題、一段素材。可以直接拖動、拉大縮小、改字，或寫下想怎麼改（「重一點，像真的玻璃」）。想改背景，或畫面上點不到的地方，暫停後在空白處拖一個框就行；沿著畫面下方的時間軸拖一段，就能只改那幾秒。第一次暫停時，可以點的東西會亮起來並顯示名字。要改的會列在下面，按 **交給 Claude** 就送出；下一版預覽會標出改了哪裡，還有一條線可以左右拉，對照改之前和改之後。也可以照舊在輸入框直接說。

在桌面 App 的全新空白對話裡，影片會從你的第一句話開始做：先按 **Make**，再隨便傳一句，或直接說你想要什麼樣的影片（例如「30 秒，給老師看的」）。

那一排的 **步驟**（桌面 App 裡是面板圖示）會打開側邊面板，顯示影片最新的一格畫面和全部十一個步驟，再按一次就關閉。影片完成後，那一排和面板會改放影片裡的一格畫面。面板上方的 **設定** 放的是[你的品牌](#一個品牌一個資料夾)和[你的習慣](#你的習慣)。

不用按鈕，直接說也可以：

```
幫 https://example.com 做一部品牌影片
```

說要做發表影片、宣傳片、廣告，或要做某部片的下一步時，技能也會啟動。

按鈕需要 Claude Code 2.1.287 以上，在終端機、桌面 App 的 Code 分頁和 VS Code 擴充功能都看得到。要讓按鈕顯示中文，在面板設定的 **習慣** 裡選中文，或把外掛的 `language` 選項設成 `zh-Hant`。

### 更新

每次開始做新片前，Claude 會看看有沒有新版。有的話會告訴你改了什麼，問你要不要更新；你說好才會更新，片子做到一半時不會動。

0.4.0 以前的版本還不會檢查，請先手動更新一次，再重開 Claude Code：

```sh
claude plugin marketplace update throughline
claude plugin update throughline@throughline
```

兩行都要執行：第一行取得最新的版本清單，第二行才安裝。

只裝了桌面 App 的話，終端機裡可能沒有 `claude` 這個指令。改在 Code 分頁把這句傳給 Claude，更新完再重開 App：

```
幫我更新 throughline 外掛：先執行 "$CLAUDE_CODE_EXECPATH" plugin marketplace update throughline，再執行 "$CLAUDE_CODE_EXECPATH" plugin update throughline@throughline
```

如果是用 clone 的方式安裝：執行 `git -C ~/.claude/skills/throughline pull`，再跑一次下面的 `setup`。如果 git 停在 `tools/package-lock.json`（0.1.0 的 `setup` 會改到它），先執行 `git -C ~/.claude/skills/throughline checkout tools/package-lock.json` 還原，再 pull 一次。

想讓新版自動裝好、不用每次問，在終端機打開 `/plugin`，到 **Marketplaces** 選 `throughline`，打開自動更新。非官方的外掛，Claude Code 預設是關閉的。

你自己的偏好、品牌資料和做過的片都記在 `~/.throughline`，更新不會動到。

### 不用外掛

Claude Code 版本較舊，或想改一份自己的版本時，可以自己把技能資料夾放好：

```sh
git clone https://github.com/Lother13501350/throughline ~/.claude/skills/throughline
node ~/.claude/skills/throughline/tools/tl.mjs setup
```

`setup` 會把工具需要的套件裝進技能資料夾，Python 環境裝進 `~/.throughline`。只有找不到 Chrome 或 Edge 時才會下載無介面的 Chromium。Claude Code 2.1.287 以上也會把這個資料夾當成外掛讀，一樣有按鈕。

`selftest` 會用每個工具做一部 4 秒的測試片，逐項檢查結果，約需兩分鐘。

```sh
node ~/.claude/skills/throughline/tools/tl.mjs selftest
```

## 完整流程

| 步驟 | 做什麼 | 你 |
|---|---|---|
| 1. 研究 | 產品給了別人給不了的什麼、核心使用流程、真實標誌與它的幾何 | 看那句話和流程 |
| 2. 構想 | 一個世界：比喻、跳出螢幕的介面，或兩者結合，用四個問題檢驗 | 看選擇 |
| 3. 設計 | 美術方向；片中有介面時，一整套介面設計系統 | |
| 4. 分鏡 | 每個鏡頭的目的、運鏡、動態和拍點，什麼變成下一個鏡頭，標誌的形狀埋在哪裡 | 看分鏡 |
| 5. 音樂 | 可商用的配樂剪成故事的長度，拍點決定時間 | |
| 6. 素材 | 影片去背、換色、變成這部片自己的材質 | |
| 7. 動畫 | 先建鏡頭與動態系統，再把整部片寫成一個以時間為參數的程式 | |
| 8. 音效 | 畫面上每個接觸都有自己的聲音，依大小和材質設計 | |
| 9. 檢查 | 工具逐格檢查；創意、動態、技術三輪審查；片尾標誌十項檢查 | |
| 10. 預覽 | 一個能離線播放的 HTML 檔 | **同意** |
| 11. 正式版 | 1080p60 MP4、品質報告、旁白稿，再混入旁白 | 聽一遍 |

比喻和分鏡一完成就會給你看，但不會停下來等。只在預覽停一次：正式版要整部重算，預覽只要一分鐘。

第 2 步的四個問題：

1. 關掉聲音、遮住文字，差異還看得出來嗎？
2. 換成對手的標誌，這個世界必須不成立。
3. 核心流程的每一步和每個主要功能，在這個世界裡都有對應的物件、動作或互動嗎？
4. 這個世界是從標誌長出來，最後又收回標誌嗎？

## 不會一直重複

技能只帶方法，不帶風格。每部新片都從空白的繪圖工具開始，只有緩動、路徑、文字、素材處理和透視空間，沒有任何顏色、材質或轉場。[`references/ledger.md`](references/ledger.md) 記下以前的片用過的比喻領域、顏色和招牌轉場，新片不能重複，做完再把自己的一行加到 `~/.throughline/ledger.md`。

## 一個品牌一個資料夾

你跟 Claude 說過的品牌資料可以留給下一部片用。每個品牌在 `~/.throughline/brands` 裡有一個資料夾：

| 部分 | 內容 |
|---|---|
| 標誌 | 原始檔，以及名字怎麼唸 |
| 產品 | 做什麼、給誰用、和別人差在哪、使用者會走的步驟 |
| 顏色與字體 | 每個顏色和它佔畫面的比例，每種字體和它的用途 |
| 語氣 | 一句範例、語調、旁白 |
| 事實 | 影片裡可以說的數字和承諾，有期限的會記最後一天 |
| 素材 | 真實畫面、照片、官方影片 |
| 影片 | 每部片講什麼、長什麼樣子 |
| 只給這個品牌的規則 | 其他品牌不適用的規則 |

第一次在側邊面板打開 **設定** 時，Throughline 已經先讀過你的專案。它會告訴你總共找到幾種顏色、建議留下哪幾種，也會列出標誌和字體；只出現在警告畫面的顏色，還有和這幾種都不像的零星顏色，不會放進來。想改留別的顏色，按那個小方塊就好，選好再存檔。沒存之前，什麼都不會留下。產品對自己的介紹也會一起帶進來，等你確認才算數。要加另一個品牌，就按 **新品牌**，貼上像 `example.com` 這樣的網址，或輸入資料夾名稱。

如果你打開的資料夾不是一個專案，而是放了很多個專案，Throughline 不會把它們混成一個品牌。它會列出裡面的專案，最近做過的排在最上面，按哪一個就讀哪一個。真的都屬於同一個品牌時，再按 **整個資料夾當成一個品牌讀**。

之後打開 **設定**，會看到每個品牌各有一個資料夾。按一下打開，按裡面任何一行就能改；Claude 自己填的地方，按 **確認** 才算數。資料夾下面可以選每個專案用哪個品牌。兩個品牌可以合併，用不到的可以隱藏，剛做的動作按 **復原** 就會退回。

也可以直接跟 Claude 說，例如「用我們的網站建一個品牌資料夾」「我們的名字唸 MOH-tee-ark」，或自己在專案資料夾裡執行 `tl brand`。檔案可以直接丟進品牌的 `logo`、`fonts` 和 `materials` 資料夾。

你說的直接算數。Claude 自己查到的會先等你確認，不會蓋掉你說過的，也不會把你刪掉的加回來。`tl brand undo` 會復原這個專案的品牌最近一次修改。

之後在這個專案做的每部新片都從這個資料夾開始。影片裡的 `docs/00_brand.md` 會寫明這部片能用什麼，並另外列出你還沒確認的和已經過期的；那些不會說，也不會出現在畫面上。如果有事實在預覽之後、正式版之前過期，`tl final` 會指出是哪一條，先不開始。影片做完會自己加進品牌的影片清單，下一部就不會重複。

專案會記得自己用哪個品牌，幾個專案也可以共用同一個。這個資料夾不在專案裡，所以不會跟著專案傳上 GitHub，只留在你的電腦上。

## 你的習慣

不管做哪個品牌都想要的做法，說一次就好。面板的設定裡，**品牌** 旁邊的 **習慣** 會記住：

- **自己寫的習慣**，例如「開頭先看到產品，不要先放標誌」。寫一條按 Enter 就記住，按一下那條就能改。**只有** 加上品牌名稱的那一頁，放的是只適用這個專案品牌的規則。
- **每次都這樣**：畫面比例（16:9、9:16 或 1:1）、旁白的語言、按鈕的語言。按橘色的字就會換。
- **內建風格**：暗場用純黑、中文用黑體不用宋體、不要廉價科幻風、畫面上不放價格和教學、照真的介面重做。不想要哪一條，按一下就關掉。

也可以直接跟 Claude 說，例如「旁白不要用喊的」。只要講的是你做片的一般習慣，就會記進同一份清單。沒有面板時，用 `tl habits` 一樣能看、能改。全部存在一個文字檔 `~/.throughline/taste.md`，你可以自己編輯。

某部片裡特別交代的事最優先，再來是那個品牌的規則，然後才是習慣。改了之後從新的片開始算，正在做的片維持原本的比例。

## 工具

在影片資料夾裡執行 `node <技能>/tools/tl.mjs <指令>`。代理人會自己執行；只打 `tl` 會列出全部指令。

| 指令 | 做什麼 |
|---|---|
| `new <資料夾>` | 建立影片資料夾，含頁面、繪圖工具和空白文件；加 `--picture 9:16` 就是直式 |
| `posters`、`look` | 素材縮圖總覽，用來挑選到秒 |
| `clips`、`track` | 素材轉成含遮罩和邊緣距離的去背畫格；追蹤片中某個物件 |
| `music`、`sound` | 速度、第一拍、每小節能量；建立並量測聲音 |
| `frames`、`scan` | 靜態畫格；逐格檢查跳格、閃格、靜止過久和文字相撞 |
| `pack`、`play` | 單檔預覽；像觀眾一樣播到最後，統計延遲的畫格 |
| `change` | 收下你在預覽上點出來的修改，列出還要做的 |
| `blur`、`render`、`encode`、`final` | 每格動態模糊、算出所有畫格、MP4 加 720p 版本，最後 `qc` |
| `same`、`qc` | 比較兩次算圖；檢查成品檔案 |
| `vo-find`、`vo-mix`、`vo-join` | 找出錄音裡的句子、擺放混音、加到影片上 |
| `brand` | 這個專案的品牌資料夾：`find`（看專案或網站寫了哪些品牌資料）、`new`、`read`、`set`、`add`、`confirm`、`drop`、`list`、`use`、`merge`、`hide`、`undo`；在影片資料夾裡還有 `brief` 和 `record` |
| `habits` | 你每部片都想要的做法：`add`、`set`、`drop`、`picture`、`voice`，以及開關內建風格的 `on`、`off` |
| `setup`、`doctor`、`selftest` | 安裝、檢查、測試 |
| `update` | 有沒有新版、改了什麼；`update --now` 才會安裝 |

## 設定

| 位置 | 內容 |
|---|---|
| [`references/taste.md`](references/taste.md) | 內建風格，例如暗場用純黑、預設 16:9。 |
| [`references/ledger.md`](references/ledger.md) | 最早幾部片用過什麼。 |
| `~/.throughline/taste.md`、`ledger.md` | [你的習慣](#你的習慣)（和上面不同時以你的為準）和你做過的片。Claude 會往裡面加，你也可以自己改。 |
| `~/.throughline/brands` | [每個品牌一個資料夾](#一個品牌一個資料夾)；裡面的 `brand.json` 可以自己改 |
| `~/.throughline/local.json` | 單台電腦的設定：`chrome`、`python`，以及取代 `tl final` 的 `final` 指令，例如改到別台機器算圖 |
| 外掛選項 `language` | 按鈕的語言：`en`（預設）或 `zh-Hant` |
| `THROUGHLINE_HOME` | Python 環境和模型的位置，預設 `~/.throughline` |
| `THROUGHLINE_CHROME`、`THROUGHLINE_PYTHON` | 指定要用的瀏覽器或 Python |
| `THROUGHLINE_MATTE=portable` | macOS 上也改用開源去背模型 |
| `THROUGHLINE_GPU` | 瀏覽器的繪圖參數，給特殊顯示卡驅動的算圖主機用 |
| `THROUGHLINE_UPDATES=off` | 不檢查有沒有新版 |

## 平台

| | |
|---|---|
| macOS（Apple 晶片） | 實際做過影片；發布前在 Mac 上手動測試 |
| Linux | CI 測試 |
| Windows | CI 測試，還沒實際做過影片 |

90 秒的正式版在筆電上需要 20 分鐘到幾小時，主要看動態模糊和素材量，製作期間需要約 5 GB 空間。

## 會執行、下載和傳送什麼

全部在你的電腦上執行，用的是你自己的 Claude Code。外掛沒有伺服器，也不用註冊，不會傳任何東西給作者：沒有使用統計，不傳影片，也不傳專案檔案。

| 什麼時候 | 做什麼 |
|---|---|
| Claude Code 開著時 | 按鈕的程式會看 Claude 執行的指令和改的檔案，只用來判斷影片做到第幾步，記在 Claude Code 這次對話自己的狀態裡。 |
| 打開面板的 **設定** 時 | 在你的電腦上執行 `tl brand` 和 `tl habits`，讀寫 `~/.throughline/brands` 和 `~/.throughline/taste.md`，並把品牌的圖片和影片縮小後顯示在面板上。還沒有任何品牌時，也會讀專案自己的檔案，找出標誌、顏色、字體和介紹文字，不會改動任何一個檔案。 |
| 從網站讀取品牌時 | 用無介面瀏覽器打開那個網址，沒有瀏覽器就直接抓網頁和樣式表，和一般訪客一樣。網站的標誌會下載到 `~/.throughline/found`，存成品牌時才複製進品牌資料夾。 |
| 按下 **Make** | 把一段寫好的要求放進輸入框送給 Claude，和你自己打字一樣。 |
| 在預覽裡按 **交給 Claude** | 網頁把你的修改清單交給本機 `127.0.0.1` 的伺服器，存成影片資料夾的 `work/asked.json`，再由按鈕當成一則訊息送給 Claude。不會傳給其他人。 |
| `tl setup`，只跑一次 | 從 npm 把 `playwright-core`、`sharp` 裝進技能資料夾；從 PyPI 把 `numpy`、`scipy`、`opencv-python-headless`、`soundfile`、`certifi`，需要時加上 `onnxruntime`，裝進 `~/.throughline`。找不到 Chrome 或 Edge 時，從 Playwright 下載無介面的 Chromium。 |
| 每次做新片前，以及執行 `tl doctor` 時 | 從 GitHub 讀這個 repo 的版本號和更新紀錄。請求裡沒有任何關於你或專案的資料。設定 `THROUGHLINE_UPDATES=off` 就不會讀。 |
| 你同意更新時 | 執行 `claude plugin marketplace update` 和 `claude plugin update`（clone 的資料夾則是 `git pull`），再跑 `tl setup`。 |
| 沒有 macOS Vision 時第一次去背 | 從 GitHub 把兩個[模型](#第三方模型)下載到 `~/.throughline`。 |
| 研究、素材和音樂 | Claude 會讀產品的網站，並從它選的來源下載素材，例如 Pexels 和 Mixkit。`tl posters` 會從 Pexels 抓縮圖。每個來源都寫進影片的 `docs/`。 |
| 預覽和算圖 | 用本機 `127.0.0.1` 的網頁伺服器和無介面瀏覽器讀影片資料夾。做好的預覽不會從網路載入任何東西。 |

## 限制

- 工具能量響度、時間和畫面，但量不出音樂對不對味：發布前請完整聽一次。
- 素材和音樂來自允許商用的來源或你自己提供。來源清單記在每部片的 `docs/`，不會出現在畫面上。
- 品牌的說法以研究當天官網為準，影片發出前請再確認一次。

## 第三方模型

macOS 用系統內建的 Vision 去背。其他系統，或設定 `THROUGHLINE_MATTE=portable` 時，第一次去背會下載 [Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting)（人物）和 [IS-Net](https://github.com/xuebinqin/DIS)（物件）。它們不屬於這個 repo，各有自己的授權。

## 參與開發

請看 [CONTRIBUTING.md](CONTRIBUTING.md)。安全問題回報：[SECURITY.md](SECURITY.md)。

## 授權

[MIT](LICENSE)
