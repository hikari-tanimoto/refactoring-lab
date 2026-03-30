import { createContext, useContext, useState } from 'react'

// ============================================================
// DIP解説: 依存を抽象化し、Context経由で注入
//
// 【設計のポイント】
// - OrderDeps 型: 外部依存の「契約」を定義
// - OrderDepsContext: React Contextで依存を注入
// - useOrderProcessor: ビジネスロジックをフックに分離
// - 本番用・テスト用・デモ用の依存を差し替え可能
//
// 【なぜこれがDIPを満たすか】
// - 高レベル（注文処理ロジック）が低レベル（localStorage等）に依存しない
// - 両方が抽象（OrderDeps 型）に依存する
// - テスト時はモック実装を注入するだけ
// ============================================================

type OrderItem = {
  id: string
  name: string
  price: number
  quantity: number
}

// -------------------------------------------------------
// 依存の「契約」を型で定義
// 高レベルモジュール（注文処理）が必要とする能力を宣言
// 具体的な実装（localStorage, fetch等）には一切触れない
// -------------------------------------------------------
type OrderDeps = {
  // データ永続化: localStorage でも IndexedDB でも何でもOK
  storage: {
    get: (key: string) => string | null
    set: (key: string, value: string) => void
  }
  // API通信: fetch でも axios でもモックでもOK
  api: {
    submitOrder: (order: {
      items: OrderItem[]
      total: number
      orderedAt: string
    }) => Promise<{ success: boolean; orderId?: string }>
  }
  // ログ出力: console でも外部サービスでもOK
  logger: {
    info: (message: string) => void
    error: (message: string) => void
  }
  // 時刻取得: テスト時に固定値を返せる
  clock: {
    now: () => Date
  }
}

// -------------------------------------------------------
// React Context で依存を注入可能にする
// Provider で囲むだけで、配下の全コンポーネントが使える
// -------------------------------------------------------
const OrderDepsContext = createContext<OrderDeps | null>(null)

function useOrderDeps(): OrderDeps {
  const deps = useContext(OrderDepsContext)
  if (!deps) {
    throw new Error('OrderDepsProvider で囲んでください')
  }
  return deps
}

// -------------------------------------------------------
// 本番用の依存実装
// 具体的な実装はここに1箇所だけ集約
// -------------------------------------------------------
function createBrowserDeps(): OrderDeps {
  return {
    storage: {
      get: (key) => localStorage.getItem(key),
      set: (key, value) => localStorage.setItem(key, value),
    },
    api: {
      submitOrder: async (order) => {
        // 実際のAPIコール（デモでは疑似的に成功を返す）
        await new Promise((r) => setTimeout(r, 500))
        console.log('API送信:', order)
        return { success: true, orderId: `ORD-${Date.now()}` }
      },
    },
    logger: {
      info: (msg) => console.log(`[INFO] ${msg}`),
      error: (msg) => console.error(`[ERROR] ${msg}`),
    },
    clock: {
      now: () => new Date(),
    },
  }
}

// -------------------------------------------------------
// デモ用の依存実装（インメモリ）
// localStorage を使わないので、どの環境でも動く
// テスト用のモックもこれと同じパターンで作れる
// -------------------------------------------------------
function createDemoDeps(): OrderDeps {
  // インメモリストレージ: ブラウザAPIに依存しない
  const memoryStorage = new Map<string, string>()

  return {
    storage: {
      get: (key) => memoryStorage.get(key) ?? null,
      set: (key, value) => memoryStorage.set(key, value),
    },
    api: {
      submitOrder: async () => {
        await new Promise((r) => setTimeout(r, 500))
        return { success: true, orderId: `DEMO-${Math.floor(Math.random() * 10000)}` }
      },
    },
    logger: {
      // デモではログ配列に追加（UIに表示できる）
      info: (msg) => console.log(`[DEMO INFO] ${msg}`),
      error: (msg) => console.error(`[DEMO ERROR] ${msg}`),
    },
    clock: {
      // テスト時は固定日時を返すことも可能
      now: () => new Date(),
    },
  }
}

// -------------------------------------------------------
// ビジネスロジックをフックに分離
// 依存は useOrderDeps() 経由で取得 → 具体実装を知らない
// -------------------------------------------------------
function useOrderProcessor(items: OrderItem[]) {
  const deps = useOrderDeps()
  const [orderResult, setOrderResult] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  const processOrder = async () => {
    setProcessing(true)
    setOrderResult(null)

    try {
      // storage 抽象を使用 → localStorage に直接依存しない
      deps.storage.set('lastOrder', JSON.stringify(items))

      // api 抽象を使用 → fetch に直接依存しない
      const result = await deps.api.submitOrder({
        items,
        total: calculateTotal(),
        orderedAt: deps.clock.now().toISOString(), // clock 抽象を使用
      })

      // logger 抽象を使用 → console に直接依存しない
      deps.logger.info(`注文送信完了: ${result.orderId}`)

      const orderCount = Number(deps.storage.get('orderCount') || '0')
      deps.storage.set('orderCount', String(orderCount + 1))

      setOrderResult(`注文が完了しました！ (注文番号: ${result.orderId})`)
    } catch {
      deps.logger.error('注文処理に失敗')
      setOrderResult('注文に失敗しました。再度お試しください。')
    } finally {
      setProcessing(false)
    }
  }

  return { calculateTotal, processOrder, orderResult, processing }
}

// -------------------------------------------------------
// 表示コンポーネント: 依存を意識しない、純粋なUI
// -------------------------------------------------------
function OrderView() {
  const items: OrderItem[] = [
    { id: '1', name: 'React入門書', price: 3000, quantity: 1 },
    { id: '2', name: 'TypeScript実践ガイド', price: 4500, quantity: 2 },
  ]

  const { calculateTotal, processOrder, orderResult, processing } = useOrderProcessor(items)

  return (
    <div>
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
    </div>
  )
}

// -------------------------------------------------------
// Solution コンポーネント: 依存の注入ポイント
// Provider を切り替えるだけで本番/テスト/デモを切り替え可能
// -------------------------------------------------------
export function Solution() {
  const [mode, setMode] = useState<'browser' | 'demo'>('demo')

  // モードに応じた依存を生成
  const deps = mode === 'browser' ? createBrowserDeps() : createDemoDeps()

  return (
    <div>
      <h3>DIP達成: 依存を抽象化し、Context経由で注入</h3>

      <div style={{ marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 14 }}>実行モード:</span>
        {/* Provider を切り替えるだけで依存を差し替え
            コンポーネント内部のロジックは一切変更不要 */}
        <button
          onClick={() => setMode('demo')}
          style={{ fontWeight: mode === 'demo' ? 700 : 400 }}
        >
          デモ（インメモリ）
        </button>
        <button
          onClick={() => setMode('browser')}
          style={{ fontWeight: mode === 'browser' ? 700 : 400 }}
        >
          ブラウザ（localStorage）
        </button>
      </div>

      {/* OrderDepsProvider で囲むことで依存を注入 */}
      <OrderDepsContext.Provider value={deps}>
        <OrderView />
      </OrderDepsContext.Provider>

      <div style={{ marginTop: 16, padding: 12, background: '#d1fae5', borderRadius: 8, fontSize: 13 }}>
        <strong>ポイント:</strong> モードを切り替えても OrderView のコードは一切変わらない。
        依存の切り替えは Provider だけで完結する。
        テスト時もモック依存を注入するだけでOK。
      </div>
    </div>
  )
}
