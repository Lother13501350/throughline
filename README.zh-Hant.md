<div align="center">

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg">
  <img src="docs/logo-light.svg" alt="Throughline" width="400">
</picture>

<h3>給 Claude 一個產品，拿回一部完成的影片。</h3>

給 Claude Code 用的開源技能，從零開始做品牌和產品影片：<br>
一個只適合你產品的構想、真實素材、用程式寫的動態、配樂、音效，最後輸出 1080p60 正式版。

<a href="https://lother13501350.github.io/try-throughline/"><img src="docs/try.zh-Hant.webp" height="64" alt="在這裡試玩"></a>

[![Stars](https://img.shields.io/github/stars/Lother13501350/throughline?style=flat-square&labelColor=0C0C0E&color=FF4A1C)](https://github.com/Lother13501350/throughline)
[![Release](https://img.shields.io/github/v/release/Lother13501350/throughline?style=flat-square&labelColor=0C0C0E&color=FF4A1C)](https://github.com/Lother13501350/throughline/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/Lother13501350/throughline/ci.yml?branch=main&style=flat-square&label=CI&labelColor=0C0C0E)](https://github.com/Lother13501350/throughline/actions/workflows/ci.yml)
[![MIT](https://img.shields.io/badge/license-MIT-FF4A1C?style=flat-square&labelColor=0C0C0E)](LICENSE)

[English](README.md) · **繁體中文**

[作品](#用-throughline-做的片) · [快速開始](#快速開始) · [怎麼做出來的](#怎麼做出來的) · [你的品牌](#它會記住你的品牌) · [作品庫](#每部片都準備好可以發) · [常見問題](#常見問題) · [完整說明](docs/guide.zh-Hant.md)

<br>

<a href="#用-throughline-做的片"><img src="docs/hero.webp" width="880" alt="三部影片的片段：紅球撞倒第一張有畫面的骨牌、水壺倒出一條線畫成杯子、衝浪的人在一顆燒紅的玻璃球裡、手指推倒紅色骨牌、整片骨牌拼出一位舞者、三層架子擺滿玻璃瓶。"></a>

</div>

<br>

```
/plugin install throughline --marketplace Lother13501350/throughline
```

在 Claude Code 貼上這行，打開你的專案，按下 **Make**（製作）。Claude 會先讀你的專案、想出構想、排好分鏡、把影片做出來，然後停在預覽等你看。三個步驟寫在[快速開始](#快速開始)。用 Codex 的人[也能用](#在-codex-裡使用實驗版)，目前是實驗版。

> **不想自己跑？** 同一位作者做的 [Motiarc](https://motiarc.com/go/throughline-readme) 可以替你把影片做出來。說說你的生意就能開始，第一支片的預覽免費。

## 用 Throughline 做的片

點一下就能看有聲音的完整版。

<table>
<tr>
<td width="33%"><a href="https://motiarc.com/zh/works/motiarc-glass"><img src="docs/glass.webp" alt="一顆燒紅的玻璃被越吹越大，裡面出現咖啡店廚房裡的人，再被模具壓出形狀。"></a></td>
<td width="33%"><a href="https://motiarc.com/zh/works/throughline"><img src="docs/dominoes.webp" alt="骨牌一張接一張倒下，每一張都是披紅披風的男孩舉起雙手的下一格畫面。"></a></td>
<td width="33%"><a href="https://motiarc.com/zh/works/motiarc-shadow"><img src="docs/shadow.webp" alt="粉紅色水壺改了價錢，上面三個真實畫面裡的價錢也跟著變。"></a></td>
</tr>
<tr>
<td valign="top"><b><a href="https://motiarc.com/zh/works/motiarc-glass">玻璃</a></b> · 1:12<br><sub>影片像吹玻璃，還是熱的時候都能改。</sub></td>
<td valign="top"><b><a href="https://motiarc.com/zh/works/throughline">骨牌</a></b> · 1:19<br><sub>Throughline 自己的影片，每個畫面都推倒下一個。</sub></td>
<td valign="top"><b><a href="https://motiarc.com/zh/works/motiarc-shadow">影子</a></b> · 1:30<br><sub>產品變了，出現過它的每個畫面也跟著變。</sub></td>
</tr>
</table>

前兩部都是按一下 **製作** 開始的。第三部比這個技能更早，技能寫下來的就是它的做法。

## 指著它，說一句，看它改好

預覽是一個 HTML 檔。隨時暫停，點一下想改的東西，寫下要怎麼改。新的一版會自己出現，還有一條線可以左右拉，對照改之前和改之後。

<p><img src="docs/point.webp" width="880" alt="預覽的實際操作錄影：影片播放中暫停，點選瓶子，輸入「make it round, like it was just blown」送給 Claude；下一版的瓶子變圓了，再拉動畫面上的線對照前後。"></p>

也可以自己動手拖動、拉大縮小、改字。改完馬上看得到，正式版畫出來就是那個樣子。

## 為什麼看起來不像 AI 做的

- **換成別人就不成立。** 把對手的標誌放進去，這部片必須說不通。放誰的標誌都行得通的構想，還沒開始畫就會被丟掉。
- **每個鏡頭都會變成下一個。** 整部片從你真實的標誌倒推回來，結尾早就藏在開頭裡。
- **動態是寫出來的，不是抽卡。** 整部片是一個以時間為參數的程式。要改哪裡就只改那裡，其他地方照舊。
- **裡面的人是真的。** 真實素材會去背、換色，變成這部片自己的材質，不是直接插一段影片進來。
- **每部都長得不一樣。** 技能只帶方法，不帶風格。以前的片用過的比喻、顏色和轉場都記在[清單](references/ledger.md)裡，新片不能再用。

## 快速開始

需要 [Claude Code](https://code.claude.com)、[Node](https://nodejs.org) 20.9 以上、[Python](https://www.python.org) 3.10 以上和 [ffmpeg](https://ffmpeg.org)。其他的 Claude 會自己檢查、自己裝好。

**1. 安裝**，只需一次。在 Claude Code 輸入：

```
/plugin install throughline --marketplace Lother13501350/throughline
```

問要不要加入 marketplace 時回答 `y`，再選安裝範圍。桌面 App 不能用 `/plugin`：點輸入框旁的 **+**，選 **Plugins**、**Add marketplace**，填 `Lother13501350/throughline`，再按 **Add plugin**。它在清單上的名字是 **Throughline by Motiarc**。

**2. 按下「製作」。** 在你的專案裡打開 Claude Code，輸入框上方那一排就有按鈕，也會顯示影片做到哪一步。剛裝好時按鈕是英文的 **Make**，在 **Settings** 的 **Habits** 裡可以換成中文。

<p><img src="docs/button.zh-Hant.webp" width="740" alt="輸入框上方那一排的三種樣子：還沒開始時有「製作」按鈕；做到第 7 步動畫時有影片的畫面和「停下來」；預覽做好時有「打開預覽」和「做正式版」。"></p>

**3. 看預覽。** 哪裡想改就指哪裡，改幾次都可以，滿意了再按 **做正式版**。

沒看到按鈕？直接說也可以：

```
幫 https://example.com 做一部品牌影片
```

> [!NOTE]
> Throughline 還在 1.0 之前，指令和檔案可能在版本之間改變，[變更紀錄](CHANGELOG.md)會寫清楚。每次做新片前它會看看有沒有新版，[你說好才會更新](docs/guide.zh-Hant.md#更新)。

### 在 Codex 裡使用（實驗版）

同一個 skill、同一套工具，也能在 [Codex](https://learn.chatgpt.com/docs/build-skills) 裡跑。工具在 Mac 上的 Codex 通過了自我測試；Windows 和 Linux 還沒試過，也**還沒有人用它做完一整部影片**。你做了的話，歡迎[告訴我們結果](https://github.com/Lother13501350/throughline/issues)。

**1. 安裝**，只要一次。在終端機貼上這兩行，再重新打開 Codex：

```sh
git clone https://github.com/Lother13501350/throughline.git ~/.agents/skills/throughline
node ~/.agents/skills/throughline/tools/tl.mjs setup
```

**2. 叫出 skill 的名字。** 新版的 Codex 只讓模型看到 skill 的名稱，不寫名字它可能想不到要用這個：

```
$throughline 幫這個專案做一部影片
```

**3. 讓工具在沙箱外執行。** 工具要用瀏覽器來畫畫面，Codex 的沙箱不讓瀏覽器啟動，所以 Codex 會來問你能不能執行。想一次允許，就加上這條規則，再重新打開 Codex：

```sh
mkdir -p ~/.codex/rules
printf 'prefix_rule(pattern=["node","%s"],decision="allow")\n' "$HOME/.agents/skills/throughline/tools/tl.mjs" > ~/.codex/rules/throughline.rules
```

加了之後，`tl` 做的每件事都會直接在沙箱外執行，不再問你，包括 Codex 替你的影片寫的程式。想每次都被問，就不要加；刪掉這個檔案就會恢復。

Codex 裡沒有「製作」按鈕，也沒有側邊面板：它會在對話裡告訴你做到哪一步，預覽會是一個檔案。在預覽裡按 **交給 Codex**，會把你要改的地方複製起來，貼到對話裡就可以。品牌、習慣和作品庫都放在 `~/.throughline`，兩邊共用同一份。

## 怎麼做出來的

Throughline 是一個 [Agent Skill](https://agentskills.io)，也就是 Claude 照著走的一套流程，加上 `tl` 工具組，負責 AI 自己做不到的事：把人從影片裡去背、找出音樂的拍點、檢查每一格、算圖。

| | 做什麼 | 你 |
|---|---|---|
| **研究** | 產品給了別人給不了的什麼、使用者會走的步驟、真實標誌和它的幾何 | 看一句話的結論 |
| **構想** | 這部片的世界：一個比喻、跳出螢幕的介面，或兩者結合 | 看選擇 |
| **分鏡** | 每個鏡頭、它會變成什麼、標誌埋在哪裡，從最後一格倒推到第一格 | 看分鏡 |
| **製作** | 音樂的拍點決定時間，素材重新加工，動態寫成程式，畫面上每個接觸都有自己的聲音 | |
| **檢查** | 工具逐格檢查，再做創意、動態、技術三輪審查 | |
| **預覽** | 一個能離線播放的 HTML 檔 | **同意，或指出要改的地方** |
| **正式版** | 1080p60 MP4、品質報告、旁白稿，再混入你的旁白 | 聽一遍 |
| **準備發布** | 封面、直式影片、每個地方要貼的文字，連同日期放進作品庫 | 發出去 |

只在預覽停一次：預覽只要一分鐘，正式版要整部重算。[全部十一個步驟](docs/guide.zh-Hant.md#十一個步驟)寫在完整說明裡。

動手之前，構想要先通過四個問題：

1. 關掉聲音、遮住文字，差異還看得出來嗎？
2. 換成對手的標誌，這個世界是不是就不成立了？
3. 產品的每一步和每個主要功能，在這個世界裡都有對應的東西或動作嗎？
4. 這個世界是從標誌長出來，最後又收回標誌嗎？

## 它會記住你的品牌

打開 **設定**，Throughline 已經先讀過你的專案：標誌、字體，還有從程式碼裡那麼多顏色挑出真正重要的幾種。存下來，之後這個品牌的每部片都從這裡開始。每部片都想要的做法放在 **習慣**，說一次就好。

<p><img src="docs/settings.zh-Hant.webp" width="880" alt="側邊面板的三頁：每個品牌一個資料夾，以及每個專案用哪個品牌；打開一個資料夾，看到標誌、產品和顏色；習慣頁，有自己寫的清單、畫面比例和語言。"></p>

網站也可以：按 **新品牌**，貼上網址就好。Claude 自己查到的會先等你確認，不會蓋掉你說過的。全部只留在你的電腦上，不會進到你的 repo。更多說明：[品牌](docs/guide.zh-Hant.md#一個品牌一個資料夾)、[習慣](docs/guide.zh-Hant.md#你的習慣)。

## 每部片都準備好可以發

影片做好就會自己進到 **作品庫**。平常發在哪裡、想給誰看，說一次就好。之後每部片都附上封面、直式影片、每個地方要貼的文字，還有要發的日期。

<p><img src="docs/library.zh-Hant.webp" width="880" alt="作品庫的整頁：下一部要發的影片用自己的顏色鋪滿，有封面、日期和要發的地方；下面是接下來的影片，各有封面和日期，還有空著的日子。"></p>

到了那天，複製文字、上傳影片、打個勾就好。Throughline 不會自己去發文，也不會跟你要密碼。更多說明：[作品庫](docs/guide.zh-Hant.md#作品庫)。

## 常見問題

<details>
<summary><b>要花多少錢？</b></summary>
<br>

技能免費、開源。它在你的電腦上，用你本來就有的 Claude Code 執行，不需要其他帳號或金鑰。

</details>

<details>
<summary><b>要做多久？</b></summary>
<br>

到預覽之前它會自己做。之後，90 秒的正式版在筆電上要算 20 分鐘到幾小時，主要看動態模糊和素材量，期間需要約 5 GB 空間。影片長度由內容決定，除非你指定。

</details>

<details>
<summary><b>可以做直式影片嗎？</b></summary>
<br>

可以，16:9、9:16、1:1 都行。只有這部要，就直接說；每部都要，就在 **習慣** 裡選。16:9 的影片也會多做一支直式的，給 Reels、TikTok 和 Shorts 用：完整的畫面放在為這部片設計的底圖裡，不會被裁掉。

</details>

<details>
<summary><b>按鈕會出現在哪裡？</b></summary>
<br>

終端機、桌面 App 的 Code 分頁和 VS Code 擴充功能都有，需要 Claude Code 2.1.287 以上。版本較舊的話，[把技能 clone 下來](docs/guide.zh-Hant.md#不用外掛)，直接用說的就能做片。

</details>

<details>
<summary><b>Windows 和 Linux 可以用嗎？</b></summary>
<br>

| | |
|---|---|
| macOS（Apple 晶片） | 實際做過影片；發布前在 Mac 上手動測試 |
| Linux | CI 測試 |
| Windows | CI 測試，還沒實際做過影片 |

</details>

<details>
<summary><b>素材和音樂從哪裡來？</b></summary>
<br>

來自允許商用的來源，或你自己提供。每部片的來源清單都記在 `docs/`，不會出現在畫面上。

</details>

<details>
<summary><b>發布前要檢查什麼？</b></summary>
<br>

完整聽一次：工具能量響度、時間和畫面，但量不出音樂對不對味。也再看一次片裡的說法，它們以研究當天的品牌官網為準。

</details>

<details>
<summary><b>我找到另一個也叫 throughline 的外掛，是同一個嗎？</b></summary>
<br>

不是。那是別的作者做的，用來寫程式設計文件。這一個顯示為 **Throughline by Motiarc**。

</details>

## 會執行、下載和傳送什麼

全部在你的電腦上執行，用的是你自己的 Claude Code。外掛沒有伺服器，也不用註冊，不會傳任何東西給作者：沒有使用統計，不傳影片，也不傳專案檔案。

<details>
<summary><b>逐項說明</b></summary>
<br>

| 什麼時候 | 做什麼 |
|---|---|
| Claude Code 開著時 | 按鈕的程式會看 Claude 執行的指令和改的檔案，只用來判斷影片做到第幾步，記在 Claude Code 這次對話自己的狀態裡。 |
| 打開面板的 **設定** 時 | 在你的電腦上執行 `tl brand` 和 `tl habits`，讀寫 `~/.throughline/brands` 和 `~/.throughline/taste.md`，並把品牌的圖片和影片縮小後顯示在面板上。還沒有任何品牌時，也會讀專案自己的檔案，找出標誌、顏色、字體和介紹文字，不會改動任何一個檔案。 |
| 打開 **作品庫** 時 | `tl library` 在你的電腦上執行，把日期、地方、文字和封面存在 `~/.throughline/library`。那一頁來自 `127.0.0.1` 的本機伺服器，網址只有那一頁知道；按檔案時會在資料夾裡找出它。不會發布，也不會傳到任何地方。 |
| 從網站讀取品牌時 | 用無介面瀏覽器打開那個網址，沒有瀏覽器就直接抓網頁和樣式表，和一般訪客一樣。網站的標誌會下載到 `~/.throughline/found`，存成品牌時才複製進品牌資料夾。 |
| 按下 **Make** | 把一段寫好的要求放進輸入框送給 Claude，和你自己打字一樣。 |
| 在預覽裡按 **交給 Claude** | 網頁把你的修改清單交給本機 `127.0.0.1` 的伺服器，存成影片資料夾的 `work/asked.json`，再由按鈕當成一則訊息送給 Claude。不會傳給其他人。 |
| `tl setup`，只跑一次 | 從 npm 把 `playwright-core`、`sharp` 裝進技能資料夾；從 PyPI 把 `numpy`、`scipy`、`opencv-python-headless`、`soundfile`、`certifi`，需要時加上 `onnxruntime`，裝進 `~/.throughline`。找不到 Chrome 或 Edge 時，從 Playwright 下載無介面的 Chromium。 |
| 每次做新片前，以及執行 `tl doctor` 時 | 從 GitHub 讀這個 repo 的版本號和更新紀錄。請求裡沒有任何關於你或專案的資料。設定 `THROUGHLINE_UPDATES=off` 就不會讀。 |
| 你同意更新時 | 執行 `claude plugin marketplace update` 和 `claude plugin update`（clone 的資料夾則是 `git pull`），再跑 `tl setup`。 |
| 沒有 macOS Vision 時第一次去背 | 從 GitHub 把兩個[模型](docs/guide.zh-Hant.md#第三方模型)下載到 `~/.throughline`。 |
| 研究、素材和音樂 | Claude 會讀產品的網站，並從它選的來源下載素材，例如 Pexels 和 Mixkit。`tl posters` 會從 Pexels 抓縮圖。每個來源都寫進影片的 `docs/`。 |
| 預覽和算圖 | 用本機 `127.0.0.1` 的網頁伺服器和無介面瀏覽器讀影片資料夾。做好的預覽不會從網路載入任何東西。 |

</details>

## 參與開發

歡迎提想法、回報問題、送 pull request，先看 [CONTRIBUTING.md](CONTRIBUTING.md)。安全問題請看 [SECURITY.md](SECURITY.md)。

用它做了影片？[開一個 issue](https://github.com/Lother13501350/throughline/issues) 讓我們看看。想讓更多人找到它，給一顆星就是最好的幫忙。

## 授權

[MIT](LICENSE)
