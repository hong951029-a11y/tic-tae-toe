# 8-Bit Tic Tac Toe｜不敗挑戰
復古 8-Bit 風格井字棋 Web 遊戲，使用 HTML、CSS、JavaScript 製作。

## 功能
- 玩家先手、電腦後手；Minimax 完整搜尋，電腦保證不敗。
- 8-Bit 像素風格介面，深色／淺色模式漸變切換。
- 棋子可切換：X/O、象棋「帥／將」、紅圈／藍圈。
- 可開關的 8-bit 背景旋律、落子音效及結束音效。
- 電腦獲勝時顯示勉勵語；平手時顯示鼓勵文字。
- 勝場統計、勝利連線動畫、重新開始。
- 音效由 Web Audio API 即時合成，不需要外部音檔或套件。

## 本機執行
解壓縮後，以瀏覽器開啟 `index.html`。

## GitHub Pages
1. 建立 Public repository，例如 `tic-tac-toe`。
2. 上傳四個專案檔案至 repository 根目錄。
3. Settings → Pages → Source 選 Deploy from a branch。
4. Branch 選 main，資料夾選 /(root)，按 Save。
5. 部署完成後網址通常為 `https://你的帳號.github.io/tic-tac-toe/`。

## 音訊提醒
瀏覽器會限制未經互動的自動播放，因此請點擊「音樂：關」啟動背景音樂。背景音樂與音效均由 Web Audio API 即時產生。

## AI
Minimax 遞迴模擬雙方所有合法走法並選擇最佳結果。井字棋狀態數量很少，可以完整搜尋，因此玩家最多只能與電腦平手。
