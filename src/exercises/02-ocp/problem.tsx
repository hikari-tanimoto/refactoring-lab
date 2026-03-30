import { useState } from 'react'

// ============================================================
// OCP違反: 新しい割引タイプを追加するたびに calculateDiscount を修正
//
// 現在のコードは if/else で割引タイプを判定している。
// 「季節割引」や「学割」を追加しようとすると、
// 既存の calculateDiscount 関数の中身を直接書き換える必要がある。
//
// 課題: 新しい割引タイプを追加するときに
//       既存のコードを一切修正しなくてよい設計にせよ
// ============================================================

type Product = {
  id: string
  name: string
  price: number
}

type DiscountType = 'none' | 'percentage' | 'fixed' | 'buyOneGetOne'

// OCP違反: 新しい割引タイプのたびにこの関数を修正しなければならない
function calculateDiscount(
  product: Product,
  discountType: DiscountType,
  discountValue: number
): number {
  if (discountType === 'none') {
    return product.price
  } else if (discountType === 'percentage') {
    // パーセント割引
    return product.price * (1 - discountValue / 100)
  } else if (discountType === 'fixed') {
    // 固定額割引
    return Math.max(0, product.price - discountValue)
  } else if (discountType === 'buyOneGetOne') {
    // 1個買ったら1個無料（2個分の価格で計算→1個あたり半額）
    return product.price * 0.5
  }
  // 新しい割引タイプを追加するたびに else if を追加...
  // → 既存コードの修正が必要 = OCP違反
  return product.price
}

// OCP違反: 表示ロジックも割引タイプごとにif/else
function getDiscountLabel(discountType: DiscountType, discountValue: number): string {
  if (discountType === 'none') return '割引なし'
  if (discountType === 'percentage') return `${discountValue}%OFF`
  if (discountType === 'fixed') return `${discountValue}円引き`
  if (discountType === 'buyOneGetOne') return '1つ買うと1つ無料'
  return '不明'
}

const sampleProducts: Product[] = [
  { id: '1', name: 'React入門書', price: 3000 },
  { id: '2', name: 'TypeScriptハンドブック', price: 4500 },
  { id: '3', name: 'デザインパターン大全', price: 5200 },
]

export function Problem() {
  const [selectedDiscount, setSelectedDiscount] = useState<DiscountType>('none')
  const [discountValue, setDiscountValue] = useState(10)

  return (
    <div>
      <h3>OCP違反: 割引タイプ追加のたびに既存コードを修正</h3>

      <div style={{ marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          value={selectedDiscount}
          onChange={(e) => setSelectedDiscount(e.target.value as DiscountType)}
          style={{ padding: 8 }}
        >
          <option value="none">割引なし</option>
          <option value="percentage">パーセント割引</option>
          <option value="fixed">固定額割引</option>
          <option value="buyOneGetOne">1つ買うと1つ無料</option>
        </select>

        {(selectedDiscount === 'percentage' || selectedDiscount === 'fixed') && (
          <input
            type="number"
            value={discountValue}
            onChange={(e) => setDiscountValue(Number(e.target.value))}
            style={{ padding: 8, width: 80 }}
            min={0}
          />
        )}

        <span style={{ fontSize: 14, color: '#6b7280' }}>
          適用中: {getDiscountLabel(selectedDiscount, discountValue)}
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
            const discountedPrice = calculateDiscount(product, selectedDiscount, discountValue)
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
