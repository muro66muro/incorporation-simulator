# CLAUDE.md

## Commands

- `npm run dev` — 開発サーバー起動 (http://localhost:5173)
- `npm run build` — TypeScriptチェック + 本番ビルド
- `npm run lint` — ESLint
- `npm test` — 全テスト実行 (Vitest)
- `npx vitest run src/lib/__tests__/corporateTax.test.ts` — 単一テストファイル実行

## Architecture

個人事業主→法人化の税負担比較シミュレーター（令和6年度ベース）。
対象: 資本金1,000万円以下の中小普通法人、東京都前提。

**データフロー:** InputPanel → Zustand store (`store.ts`) → 計算ロジック群 → 各表示コンポーネント

- `src/lib/` — 税計算ロジック（UI非依存、テスト対象）
  - `taxConfig.ts` — 年度・地域別の税率定数を集約（FY2024・東京都デフォルト）
  - `selfEmployed.ts` — 個人事業主側の税計算
  - `corporateTax.ts` — 法人本体の税計算（法人税・地方法人税・法人住民税・法人事業税・特別法人事業税）
  - `corporateOfficer.ts` — 役員報酬に対する個人税（給与所得控除適用）
  - `incorporation.ts` — 法人側のオーケストレーション
  - `comparison.ts` — 個人 vs 法人の比較結果生成
  - `optimizer.ts` — 最適役員報酬額の探索（二段階探索）
  - `incomeTax.ts` — 所得税・住民税の共通計算
  - `deductions.ts` — 給与所得控除・基礎控除
  - `socialInsurance.ts` — 社会保険（標準報酬月額等級ベース、法人負担分含む）
  - `selfEmployedInsurance.ts` — 国保・国民年金
  - `types.ts` — 全型定義
  - `format.ts` — 金額フォーマット
- `src/components/` — 表示コンポーネント
- `src/store.ts` — Zustand。recalculate() パターンで全setter から再計算を集約

## Conventions

- 金額フォーマットは `format.ts` の `formatYen` を使う
- Zustandストアはセレクタで必要な値のみ購読する
- 税率・控除額の定数は `taxConfig.ts` に集約する
- 計算関数は負の入力に対して `Math.max(0, ...)` でガードする
- 課税所得は1,000円未満切り捨て（NTA規定）してから税率を適用する

## Tax Calculation Notes

令和6年度準拠。法人税等の税率:
- 法人税: 800万以下15%, 超23.2%（超過累進）
- 地方法人税: 法人税額×10.3%
- 法人住民税: 法人税割7.0%（都道府県1.0%+市町村6.0%標準税率）+ 均等割7万
- 法人事業税: 400万以下3.5%, 400-800万5.3%, 800万超7.0%（超過累進）
- 特別法人事業税: 基準法人所得割額（標準税率ベース）×37%
- 社会保険は労使折半、法人負担分は損金算入
- 法人事業税の翌期損金算入は単年度比較のため未反映
