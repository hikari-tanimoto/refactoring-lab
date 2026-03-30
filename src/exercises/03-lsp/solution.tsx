import { useState } from 'react'

// ============================================================
// LSP解説: 継承ではなくインターフェース（型）で能力を定義
//
// 【設計のポイント】
// - BaseMedia: すべてのメディアが持つ最小限の能力（play/pause）
// - Seekable: シーク可能なメディアだけが持つ能力
// - SpeedControllable: 速度変更可能なメディアだけが持つ能力
// - 各メディアは自分が持つ能力だけを実装する
//
// 【なぜこれがLSPを満たすか】
// - BaseMedia 型として使う → play/pause は全員が安全に実行できる
// - Seekable 型として使う → seekTo は保証される（LiveStreamはそもそもこの型ではない）
// - 型チェックで能力を判定 → instanceof ではなく型ガード関数を使用
// ============================================================

// -------------------------------------------------------
// 最小限の共通インターフェース
// すべてのメディアが確実に満たせる能力だけを定義
// → これを満たす型として使えば、LSP違反は起きない
// -------------------------------------------------------
type BaseMedia = {
  readonly title: string
  play: () => string
  pause: () => string
  getStatus: () => string
}

// -------------------------------------------------------
// 能力別のインターフェース（合成可能）
// メディアタイプごとに「持っている能力」を宣言的に組み合わせる
// -------------------------------------------------------
type Seekable = {
  seekTo: (time: number) => string
}

type SpeedControllable = {
  setSpeed: (speed: number) => string
}

// -------------------------------------------------------
// 型ガード関数: instanceof の代わりに型で判定
// → 具体的なクラス名に依存しない = 新しいメディアタイプを追加しやすい
// -------------------------------------------------------
function isSeekable(media: BaseMedia): media is BaseMedia & Seekable {
  return 'seekTo' in media
}

function isSpeedControllable(media: BaseMedia): media is BaseMedia & SpeedControllable {
  return 'setSpeed' in media
}

// -------------------------------------------------------
// VideoPlayer: play + pause + seekTo を持つ
// BaseMedia & Seekable を満たす
// -------------------------------------------------------
function createVideoPlayer(title: string, duration: number): BaseMedia & Seekable {
  let isPlaying = false
  let currentTime = 0

  return {
    title,
    play: () => {
      isPlaying = true
      return `🎬 動画再生中: ${title}`
    },
    pause: () => {
      isPlaying = false
      return `⏸ 一時停止: ${title}`
    },
    // seekTo を持つことを型で保証
    seekTo: (time: number) => {
      currentTime = Math.min(time, duration)
      return `⏩ ${currentTime}秒にシーク: ${title}`
    },
    getStatus: () => `${isPlaying ? '▶' : '⏸'} ${title} (${currentTime}/${duration}秒)`,
  }
}

// -------------------------------------------------------
// LiveStream: play + pause だけ。seekTo は持たない。
// BaseMedia のみを満たす（Seekable ではない）
// → BaseMedia 型として使う限り、LSP違反は起きない
// -------------------------------------------------------
function createLiveStream(title: string): BaseMedia {
  let isPlaying = false

  return {
    title,
    play: () => {
      isPlaying = true
      return `🔴 ライブ配信開始: ${title}`
    },
    pause: () => {
      isPlaying = false
      return `⏸ ライブ一時停止: ${title}`
    },
    // seekTo を持たない = throw する必要がない = LSP安全
    getStatus: () => `🔴 LIVE: ${title} ${isPlaying ? '(配信中)' : '(停止中)'}`,
  }
}

// -------------------------------------------------------
// PodcastPlayer: play + pause + seekTo + setSpeed を持つ
// BaseMedia & Seekable & SpeedControllable を満たす
// -------------------------------------------------------
function createPodcastPlayer(
  title: string,
  duration: number
): BaseMedia & Seekable & SpeedControllable {
  let isPlaying = false
  let currentTime = 0
  let speed = 1.0

  return {
    title,
    play: () => {
      isPlaying = true
      return `🎙 ポッドキャスト再生中: ${title}`
    },
    pause: () => {
      isPlaying = false
      return `⏸ 一時停止: ${title}`
    },
    seekTo: (time: number) => {
      currentTime = Math.min(time, duration)
      return `⏩ ${currentTime}秒にシーク: ${title}`
    },
    // 速度変更能力を型で宣言
    setSpeed: (newSpeed: number) => {
      speed = newSpeed
      return `🎙 速度変更: ${speed}x - ${title}`
    },
    getStatus: () =>
      `🎙 ${isPlaying ? '▶' : '⏸'} ${title} (${speed}x, ${currentTime}/${duration}秒)`,
  }
}

export function Solution() {
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, message])
  }

  // BaseMedia 型の配列 → play/pause は全員安全
  const players: BaseMedia[] = [
    createVideoPlayer('React Conference 2025', 3600),
    createLiveStream('Tech Talk ライブ'),
    createPodcastPlayer('フロントエンド最前線 #42', 1800),
  ]

  // すべて再生: BaseMedia の契約に基づく → 安全
  const playAll = () => {
    setLogs([])
    players.forEach((player) => {
      addLog(player.play())
    })
  }

  // シーク: 型ガードで能力を確認してから実行
  // try/catch 不要 → エラーが起きる可能性自体がない
  const seekAll = () => {
    setLogs([])
    players.forEach((player) => {
      if (isSeekable(player)) {
        // この分岐内では player は BaseMedia & Seekable 型
        // → seekTo の存在が型レベルで保証されている
        addLog(player.seekTo(300))
      } else {
        addLog(`⏭ ${player.title}: シーク非対応（ライブコンテンツ）`)
      }
    })
  }

  // 速度変更: 同様に型ガードで安全に判定
  const adjustSpeed = () => {
    setLogs([])
    players.forEach((player) => {
      if (isSpeedControllable(player)) {
        addLog(player.setSpeed(1.5))
      } else {
        addLog(`⚠ ${player.title}: 速度変更は未対応`)
      }
    })
  }

  return (
    <div>
      <h3>LSP達成: 能力別インターフェースで安全な置換を保証</h3>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <button onClick={playAll}>すべて再生</button>
        <button onClick={seekAll}>すべて300秒にシーク</button>
        <button onClick={adjustSpeed}>速度変更(1.5x)</button>
        <button onClick={() => setLogs([])}>ログクリア</button>
      </div>

      <div style={{
        background: '#1e293b',
        color: '#e2e8f0',
        padding: 16,
        borderRadius: 8,
        fontFamily: 'monospace',
        fontSize: 14,
        minHeight: 120,
      }}>
        {logs.length === 0 ? (
          <span style={{ color: '#64748b' }}>ボタンを押して操作結果を確認しよう</span>
        ) : (
          logs.map((log, i) => <div key={i}>{log}</div>)
        )}
      </div>
    </div>
  )
}
