import { useState } from 'react'

// ============================================================
// LSP違反: メディアプレーヤーの継承で、サブタイプが親の契約を破る
//
// MediaPlayer を基底としてすべてのメディアタイプが play, pause, seekTo を持つ。
// しかし LiveStream は seekTo できないのに同じインターフェースを満たそうとし、
// seekTo を throw で潰している → 親の型として使えない = LSP違反
//
// さらに PodcastPlayer は速度変更ができるが、
// 共通型にない機能なので利用側で型チェックが必要になっている。
//
// 課題: すべてのサブタイプが安全に置換可能な設計にせよ
// ============================================================

// 共通の型: すべてのメディアタイプに共通...と思いきや
type MediaPlayer = {
  title: string
  play: () => string
  pause: () => string
  seekTo: (time: number) => string  // ← すべてのメディアが seekTo できるわけではない
  getStatus: () => string
}

// 通常の動画プレーヤー: 問題なし
function createVideoPlayer(title: string, duration: number): MediaPlayer {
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
    seekTo: (time: number) => {
      currentTime = Math.min(time, duration)
      return `⏩ ${currentTime}秒にシーク: ${title}`
    },
    getStatus: () => `${isPlaying ? '▶' : '⏸'} ${title} (${currentTime}/${duration}秒)`,
  }
}

// LSP違反: LiveStreamはseekToできないのに、MediaPlayer型を満たそうとする
function createLiveStream(title: string): MediaPlayer {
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
    // 親の契約を破っている！ MediaPlayer として使ったらエラーになる
    seekTo: (_time: number) => {
      throw new Error('ライブストリームはシークできません！')
    },
    getStatus: () => `🔴 LIVE: ${title} ${isPlaying ? '(配信中)' : '(停止中)'}`,
  }
}

// 追加の問題: PodcastPlayer は速度変更ができるが、
// MediaPlayer型にないので使う側が型アサーションを強制される
type PodcastPlayerType = MediaPlayer & {
  setSpeed: (speed: number) => string
}

function createPodcastPlayer(title: string, duration: number): PodcastPlayerType {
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
    setSpeed: (newSpeed: number) => {
      speed = newSpeed
      return `🎙 速度変更: ${speed}x - ${title}`
    },
    getStatus: () =>
      `🎙 ${isPlaying ? '▶' : '⏸'} ${title} (${speed}x, ${currentTime}/${duration}秒)`,
  }
}

export function Problem() {
  const [logs, setLogs] = useState<string[]>([])

  const addLog = (message: string) => {
    setLogs((prev) => [...prev, message])
  }

  // MediaPlayer型の配列で全プレーヤーを管理
  const players: MediaPlayer[] = [
    createVideoPlayer('React Conference 2025', 3600),
    createLiveStream('Tech Talk ライブ'),
    createPodcastPlayer('フロントエンド最前線 #42', 1800),
  ]

  // すべてのプレーヤーに同じ操作をする関数
  // → LiveStream で seekTo するとクラッシュ！
  const playAll = () => {
    setLogs([])
    players.forEach((player) => {
      addLog(player.play())
    })
  }

  const seekAll = () => {
    setLogs([])
    players.forEach((player) => {
      try {
        // LSP違反: MediaPlayer型なのにseekToでエラーが出る
        addLog(player.seekTo(300))
      } catch (e) {
        // エラーを try/catch で握りつぶす = 設計の問題を隠蔽
        addLog(`❌ エラー: ${(e as Error).message}`)
      }
    })
  }

  // 'setSpeed' in player でチェックが必要 = LSP違反のサイン
  const adjustSpeed = () => {
    setLogs([])
    players.forEach((player) => {
      if ('setSpeed' in player) {
        addLog((player as PodcastPlayerType).setSpeed(1.5))
      } else {
        addLog(`⚠ ${player.title}: 速度変更は未対応`)
      }
    })
  }

  return (
    <div>
      <h3>LSP違反: サブタイプが親の契約を破壊</h3>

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
