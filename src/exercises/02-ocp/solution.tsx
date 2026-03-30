import { useState } from 'react'

// ============================================================
// OCP解説: 割引ロジックを「戦略オブジェクト」として定義
//
// 【設計のポイント】
// - DiscountStrategy 型で「割引の契約」を定義
// - 各割引タイプは独立したオブジェクトとして実装
// - discountStrategies マップに登録するだけで新タイプ追加完了
// - calculateDiscount や getDiscountLabel を一切修正しなくてよい
//
// 【なぜこれがOCPを満たすか】
// - 「拡張に開いている」= 新しい戦略オブジェクトを追加するだけ
// - 「修正に閉じている」= 既存の計算・表示ロジックはそのまま
// ============================================================

type Product = {
  id: string
  name: string
  price: number
}

// -------------------------------------------------------
// 割引の「契約」を型で定義
// どんな割引タイプでもこの型を満たせばOK
// → 新しい割引を追加する開発者が何を実装すべきか明確
// -------------------------------------------------------
type DiscountStrategy = {
  label: string                                        // 表示ラベル
  calculate: (price: number, value: number) => number  // 割引計算
  needsValue: boolean                                  // 値入力が必要か
}

// -------------------------------------------------------
// 各割引タイプを独立したオブジェクトとして定義
// 新しい割引を追加するときは、ここにオブジェクトを追加するだけ
// 既存のオブジェクトは一切触らない
// -------------------------------------------------------
const discountStrategies: Record<string, DiscountStrategy> = {
  none: {
    label: '割引なし',
    calculate: (price) => price,
    needsValue: false,
  },
  percentage: {
    label: 'パーセント割引',
    // calculate は純粋関数 → テストが容易
    calculate: (price, value) => price * (1 - value / 100),
    needsValue: true,
  },
  fixed: {
    label: '固定額割引',
    calculate: (price, value) => Math.max(0, price - value),
    needsValue: true,
  },
  buyOneGetOne: {
    label: '1つ買うと1つ無料',
    calculate: (price) => price * 0.5,
    needsValue: false,
  },
  // -------------------------------------------------------
  // 新しい割引タイプの追加例:
  // 以下を追加するだけで完了。既存コードの修正不要！
  //
  // seasonal: {
  //   label: '季節限定セール',
  //   calculate: (price, value) => price * (1 - value / 100) - 100,
  //   needsValue: true,
  // },
  // studentDiscount: {
  //   label: '学割',
  //   calculate: (price) => price * 0.8,
  //   needsValue: false,
  // },
  // -------------------------------------------------------
}

// -------------------------------------------------------
// 計算関数: 戦略マップを参照するだけ
// 新しい割引タイプが増えてもこの関数は変更不要
// -------------------------------------------------------
function calculateDiscount(
  product: Product,
  strategyKey: string,
  value: number
): number {
  // 戦略が見つからない場合はそのまま返す（安全なフォールバック）
  const strategy = discountStrategies[strategyKey]
  return strategy ? strategy.calculate(product.price, value) : product.price
}

const sampleProducts: Product[] = [
  { id: '1', name: 'React入門書', price: 3000 },
  { id: '2', name: 'TypeScriptハンドブック', price: 4500 },
  { id: '3', name: 'デザインパターン大全', price: 5200 },
]

export function Solution() {
  const [selectedStrategy, setSelectedStrategy] = useState('none')
  const [discountValue, setDiscountValue] = useState(10)

  // 現在の戦略オブジェクトを取得
  const currentStrategy = discountStrategies[selectedStrategy]

  return (
    <div>
      <h3>OCP達成: 戦略パターンで拡張に開き、修正に閉じる</h3>

      <div style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        {/* select の options も戦略マップから自動生成
            → 新しい戦略追加時にUIコードの修正も不要 */}
        <select
          value={selectedStrategy}
          onChange={(e) => setSelectedStrategy(e.target.value)}
          style={{ padding: 8 }}
        >
          {Object.entries(discountStrategies).map(([key, strategy]) => (
            <option key={key} value={key}>{strategy.label}</option>
          ))}
        </select>

        {/* needsValue フラグで入力欄の表示を制御
            → if/else 不要、戦略オブジェクト自身が知っている */}
        {currentStrategy?.needsValue && (
          <input
            type="number"
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            style={{ padding: 8, width: 80 }}
            min={0}
          />
        )}

        <span style={{ fontSize: 14, color: '#6b7280' }}>
          {/* label も戦略オブジェクトから取得 → getDiscountLabel 関数が不要に */}
          適用中: {currentStrategy?.label ?? '不明'}
        </span>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
            <th style={{ textAlign: 'left', padding: 8 }}>商品名</th>
            <th style={{ textAlign: 'right', padding: 8 }}>定価</th>
            <th style={{ textAlign: 'right', padding: 8 }}>割引後</th>
          </tr>
        </thead>
        <tbody>
          {sampleProducts.map((product) => {
            const discountedPrice = calculateDiscount(product, selectedStrategy, discountValue)
            return (
              <tr key={product.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: 8 }}>{product.name}</td>
                <td style={{ textAlign: 'right', padding: 8 }}>{product.price.toLocaleString()}円</td>
                <td style={{ textAlign: 'right', padding: 8, fontWeight: 600 }}>
                  {Math.round(discountedPrice).toLocaleString()}円
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
