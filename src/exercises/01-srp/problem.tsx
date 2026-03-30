import { useState, useEffect } from 'react'

// ============================================================
// SRP違反: UserProfileコンポーネントが以下の責務を全部持っている
// 1. APIからユーザーデータを取得（データフェッチ）
// 2. フォームのバリデーション（ビジネスロジック）
// 3. 通知メッセージの管理（UI状態管理）
// 4. ユーザー情報の表示と編集（プレゼンテーション）
//
// 課題: このコンポーネントを「変更理由が1つだけ」になるよう分割せよ
// ============================================================

type User = {
  id: string
  name: string
  email: string
  bio: string
}

type Notification = {
  type: 'success' | 'error'
  message: string
}

// SRP違反: 1つのコンポーネントに全部入り
export function Problem() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', bio: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notification, setNotification] = useState<Notification | null>(null)

  // 責務1: データフェッチ
  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true)
      // 本来はAPIコール
      await new Promise((r) => setTimeout(r, 500))
      const mockUser: User = {
        id: '1',
        name: '田中太郎',
        email: 'tanaka@example.com',
        bio: 'フロントエンド開発者です',
      }
      setUser(mockUser)
      setFormData({ name: mockUser.name, email: mockUser.email, bio: mockUser.bio })
      setLoading(false)
    }
    fetchUser()
  }, [])

  // 責務2: バリデーション
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = '名前は必須です'
    } else if (formData.name.length > 50) {
      newErrors.name = '名前は50文字以内にしてください'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'メールアドレスは必須です'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = '有効なメールアドレスを入力してください'
    }

    if (formData.bio.length > 200) {
      newErrors.bio = '自己紹介は200文字以内にしてください'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // 責務3: 保存処理（API + 通知）
  const handleSave = async () => {
    if (!validate()) return

    try {
      // 本来はAPIコール
      await new Promise((r) => setTimeout(r, 300))
      setUser({ ...user!, ...formData })
      setEditing(false)

      // 通知の管理もここでやっている
      setNotification({ type: 'success', message: 'プロフィールを更新しました' })
      setTimeout(() => setNotification(null), 3000)
    } catch {
      setNotification({ type: 'error', message: '更新に失敗しました' })
      setTimeout(() => setNotification(null), 3000)
    }
  }

  // 責務4: プレゼンテーション（表示ロジックも全部ここ）
  if (loading) return <p>読み込み中...</p>
  if (!user) return <p>ユーザーが見つかりません</p>

  return (
    <div>
      <h3>SRP違反: 全責務が1コンポーネントに集中</h3>

      {notification && (
        <div style={{
          padding: '8px 16px',
          marginBottom: 16,
          borderRadius: 8,
          background: notification.type === 'success' ? '#d1fae5' : '#fee2e2',
          color: notification.type === 'success' ? '#065f46' : '#991b1b',
        }}>
          {notification.message}
        </div>
      )}

      {editing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label>
            名前
            <input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
            />
            {errors.name && <span style={{ color: '#ef4444', fontSize: 14 }}>{errors.name}</span>}
          </label>
          <label>
            メールアドレス
            <input
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
            />
            {errors.email && <span style={{ color: '#ef4444', fontSize: 14 }}>{errors.email}</span>}
          </label>
          <label>
            自己紹介
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              style={{ display: 'block', width: '100%', padding: 8, marginTop: 4 }}
              rows={3}
            />
            {errors.bio && <span style={{ color: '#ef4444', fontSize: 14 }}>{errors.bio}</span>}
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleSave}>保存</button>
            <button onClick={() => setEditing(false)}>キャンセル</button>
          </div>
        </div>
      ) : (
        <div>
          <p><strong>名前:</strong> {user.name}</p>
          <p><strong>メール:</strong> {user.email}</p>
          <p><strong>自己紹介:</strong> {user.bio}</p>
          <button onClick={() => setEditing(true)} style={{ marginTop: 12 }}>編集</button>
        </div>
      )}
    </div>
  )
}
