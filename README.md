# SiliconOps｜晶片專案戰情室

一個以半導體 Technical Program Manager / Technical Engagement Manager 職能為藍本的互動式前端展示專案。展示跨 RTL、DV、Physical Design、DFT、Post-silicon Validation 的交付治理，以及客戶 SPOC、風險升級、跨區團隊協作與帳戶拓展能力。

> 介面中的 Northstar Semi、Orion-X、人物、時程、進度、滿意度與商機皆為虛構的產品展示資料，不代表真實企業或專案。沒有連接客戶系統、登入、雲端儲存或後端 API。

## 啟動

不需要安裝依賴。可直接開啟 `index.html`，或在此目錄執行：

```bash
python3 -m http.server 4173
```

再瀏覽 `http://localhost:4173`。

## 功能

- **專案總覽**：交付健康、時程達成率、工程工作流、客戶脈動與本週行動。
- **交付計畫**：RTL / Design、DV、PD、DFT、Post-silicon 工作流、負責人、目標日期與近期里程碑。
- **風險與議題**：新增 RAID 項目、按優先級篩選、依到期日排序、更新開啟／進行中／已關閉狀態。
- **客戶互動**：利害關係人、治理節奏、客戶會議與承諾紀錄。
- **帳戶拓展**：能力地圖、情境式商機 pipeline 與加權金額展示。
- **團隊與治理**：工作流 leads、台灣／美國／印度／新加坡配置與交付節點。
- **跨頁搜尋**（⌘K / Ctrl+K）、瀏覽器本機保存新增的風險和互動紀錄、匯出 Markdown 週報。

## 技術

- 原生 HTML、CSS、JavaScript；無建置工具、無外部套件。
- 使用 `localStorage` 保存瀏覽器中的展示資料；清除網站資料即可重設為範例狀態。
- Google Fonts 只用於字型；離線時使用系統字型替代。
