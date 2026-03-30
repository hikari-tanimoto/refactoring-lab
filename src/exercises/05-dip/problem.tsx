import { useState } from 'react'

// ============================================================
// DIP違反: 注文処理が具体的な外部サービスに直接依存
//
// OrderProcessor コンポーネントの中で:
// - localStorage を直接呼び出し（永続化）
// - fetch を直接呼び出し（API通信）
// - console.log を直接呼び出し（ログ出力）
// - new Date() を直接呼び出し（時刻取得）
//
// 問題点:
// - テスト時にモックに差し替えられない
// - localStorage が使えない環境（SSR等）で動かない
// - API の URL やログの出力先を変えるにはコンポーネント内部を修正する必要がある
//
// 課題: 依存を抽象に置き換え、外部から注入可能にせよ
// ============================================================

type OrderItem = {
  id: string
  name: string
  price: number
  quantity: number
}

// DIP違反: 具体的な実装に直接依存したコンポーネント
export function Problem() {
  const [items] = useState<OrderItem[]>([
    { id: '1', name: 'React入門書', price: 3000, quantity: 1 },
    { id: '2', name: 'TypeScript実践ガイド', price: 4500, quantity: 2 },
  ])
  const [orderResult, setOrderResult] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  const processOrder = async () => {
    setProcessing(true)
    setOrderResult(null)

    try {
      // DIP違反1: localStorage に直接依存
      // → テスト時にモックできない、SSRで動かない
      const cartData = JSON.stringify(items)
      localStorage.setItem('lastOrder', cartData)

      // DIP違反2: fetch に直接依存
      // → APIのURLがハードコード、テストでモック困難
      const response = await fetch('https://api.example.com/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items,
          total: calculateTotal(),
          orderedAt: new Date().toISOString(), // DIP違反3: Date に直接依存
        }),
      })

      // DIP違反4: console.log に直接依存
      // → ログの出力先を変えるにはコード修正が必要
      console.log('注文送信完了:', response.status)

      // 実際にはAPIがないので、モック的な処理
      await new Promise((r) => setTimeout(r, 500))

      // DIP違反1の続き: また localStorage
      const orderCount = Number(localStorage.getItem('orderCount') || '0')
      localStorage.setItem('orderCount', String(orderCount + 1))

      setOrderResult(`注文が完了しました！ (注文番号: #${orderCount + 1})`)
    } catch {
      // DIP違反4の続き: console.error
      console.error('注文処理に失敗')
      setOrderResult('注文に失敗しました。再度お試しください。')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div>
      <h3>DIP違反: 具体的な外部サービスに直接依存</h3>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
            <th style={{ textAlign: 'left', padding: 8 }}>商品名</th>
            <th style={{ textAlign: 'right', padding: 8 }}>単価</th>
            <th style={{ textAlign: 'right', padding: 8 }}>数量</th>
            <th style={{ textAlign: 'right', padding: 8 }}>小計</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: 8 }}>{item.name}</td>
              <td style={{ textAlign: 'right', padding: 8 }}>{item.price.toLocaleString()}円</td>
              <td style={{ textAlign: 'right', padding: 8 }}>{item.quantity}</td>
              <td style={{ textAlign: 'right', padding: 8 }}>
                {(item.price * item.quantity).toLocaleString()}円
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={{ borderTop: '2px solid #e5e7eb' }}>
            <td colSpan={3} style={{ padding: 8, fontWeight: 600 }}>合計</td>
            <td style={{ textAlign: 'right', padding: 8, fontWeight: 600 }}>
              {calculateTotal().toLocaleString()}円
            </td>
          </tr>
        </tfoot>
      </table>

      <button onClick={processOrder} disabled={processing}>
        {processing ? '処理中...' : '注文する'}
      </button>

      {orderResult && (
        <div style={{
          marginTop: 12,
          padding: '8px 16px',
          borderRadius: 8,
          background: orderResult.includes('完了') ? '#d1fae5' : '#fee2e2',
          color: orderResult.includes('完了') ? '#065f46' : '#991b1b',
        }}>
          {orderResult}
        </div>
      )}

      <div style={{ marginTop: 16, padding: 12, background: '#fef3c7', borderRadius: 8, fontSize: 13 }}>
        <strong>注意:</strong> このコードは fetch, localStorage, console, Date に直接依存しているため、
        テストやSSR環境では動作しません。ブラウザコンソールを開いて確認してください。
      </div>
    </div>
  )
}
