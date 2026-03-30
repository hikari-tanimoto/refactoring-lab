import { useState, useEffect, useCallback } from 'react'

// ============================================================
// SRP解説: 各責務を独立したユニットに分離
//
// 【分離した責務】
// 1. useUserFetch    — データ取得（API通信の責務）
// 2. validateProfile — バリデーション（ビジネスルールの責務）
// 3. useNotification — 通知管理（UI状態の責務）
// 4. UserDisplay     — 表示用コンポーネント（プレゼンテーションの責務）
// 5. UserEditForm    — 編集フォーム（フォーム入力の責務）
// 6. Solution        — 統合コンポーネント（組み合わせるだけ）
//
// 【なぜこう分けるか】
// - API仕様が変わった → useUserFetch だけ修正
// - バリデーションルール追加 → validateProfile だけ修正
// - 通知のデザイン変更 → useNotification + 表示部分だけ修正
// - フォームのUI変更 → UserEditForm だけ修正
// → それぞれの「変更理由」が1つだけになる = SRP達成
// ============================================================

type User = {
  id: string
  name: string
  email: string
  bio: string
}

type ProfileFormData = {
  name: string
  email: string
  bio: string
}

type Notification = {
  type: 'success' | 'error'
  message: string
}

// -------------------------------------------------------
// 責務1: データ取得を専用フックに分離
// API仕様変更時はここだけ修正すればよい
// -------------------------------------------------------
function useUserFetch() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true)
      await new Promise((r) => setTimeout(r, 500))
      setUser({
        id: '1',
        name: '田中太郎',
        email: 'tanaka@example.com',
        bio: 'フロントエンド開発者です',
      })
      setLoading(false)
    }
    fetchUser()
  }, [])

  // updateUser も同じフック内に置くことで
  // 「ユーザーデータの読み書き」という1つの責務にまとめる
  const updateUser = useCallback(async (data: ProfileFormData) => {
    await new Promise((r) => setTimeout(r, 300))
    setUser((prev) => (prev ? { ...prev, ...data } : null))
  }, [])

  return { user, loading, updateUser }
}

// -------------------------------------------------------
// 責務2: バリデーションロジックを純粋関数として分離
// ビジネスルール変更時はここだけ修正すればよい
// 純粋関数なのでテストも容易
// -------------------------------------------------------
function validateProfile(data: ProfileFormData): Record<string, string> {
  const errors: Record<string, string> = {}

  if (!data.name.trim()) {
    errors.name = '名前は必須です'
  } else if (data.name.length > 50) {
    errors.name = '名前は50文字以内にしてください'
  }

  if (!data.email.trim()) {
    errors.email = 'メールアドレスは必須です'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = '有効なメールアドレスを入力してください'
  }

  if (data.bio.length > 200) {
    errors.bio = '自己紹介は200文字以内にしてください'
  }

  return errors
}

// -------------------------------------------------------
// 責務3: 通知管理を専用フックに分離
// 通知の挙動変更（表示時間、アニメーション等）はここだけ修正
// -------------------------------------------------------
function useNotification() {
  const [notification, setNotification] = useState<Notification | null>(null)

  const notify = useCallback((type: Notification['type'], message: string) => {
    setNotification({ type, message })
    // 3秒後に自動で消える
    setTimeout(() => setNotification(null), 3000)
  }, [])

  return { notification, notify }
}

// -------------------------------------------------------
// 責務4: 表示専用コンポーネント（プレゼンテーション層）
// UIデザインの変更時はここだけ修正
// propsで受け取るだけなので、データの出所に依存しない
// -------------------------------------------------------
function UserDisplay({ user, onEdit }: { user: User; onEdit: () => void }) {
  return (
    <div>
      <p><strong>名前:</strong> {user.name}</p>
      <p><strong>メール:</strong> {user.email}</p>
      <p><strong>自己紹介:</strong> {user.bio}</p>
      <button onClick={onEdit} style={{ marginTop: 12 }}>編集</button>
    </div>
  )
}

// -------------------------------------------------------
// 責務5: 編集フォームコンポーネント
// フォームのUI・操作感の変更はここだけ修正
// バリデーションは外部関数を利用（自身ではルールを持たない）
// -------------------------------------------------------
function UserEditForm({
  initialData,
  onSave,
  onCancel,
}: {
  initialData: ProfileFormData
  onSave: (data: ProfileFormData) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState(initialData)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = () => {
    // バリデーションロジックは外部関数に委譲
    const validationErrors = validateProfile(formData)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length === 0) {
      onSave(formData)
    }
  }

  return (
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
        <button onClick={handleSubmit}>保存</button>
        <button onClick={onCancel}>キャンセル</button>
      </div>
    </div>
  )
}

// -------------------------------------------------------
// 統合コンポーネント: 各責務を「組み合わせる」だけ
// ビジネスロジックを持たず、各パーツを接続する役割
// → Container/Presentational パターンとも相性がよい
// -------------------------------------------------------
export function Solution() {
  const { user, loading, updateUser } = useUserFetch()
  const { notification, notify } = useNotification()
  const [editing, setEditing] = useState(false)

  const handleSave = async (data: ProfileFormData) => {
    try {
      await updateUser(data)
      setEditing(false)
      notify('success', 'プロフィールを更新しました')
    } catch {
      notify('error', '更新に失敗しました')
    }
  }

  if (loading) return <p>読み込み中...</p>
  if (!user) return <p>ユーザーが見つかりません</p>

  return (
    <div>
      <h3>SRP達成: 各責務が独立したユニットに分離</h3>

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
        <UserEditForm
          initialData={{ name: user.name, email: user.email, bio: user.bio }}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <UserDisplay user={user} onEdit={() => setEditing(true)} />
      )}
    </div>
  )
}
