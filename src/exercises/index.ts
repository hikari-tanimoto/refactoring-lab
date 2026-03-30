export type Exercise = {
  id: string
  number: string
  title: string
  principle: string
  description: string
  hints: string[]
  problemCode: string
  solutionCode: string
}

export const exercises: Exercise[] = [
  {
    id: '01-srp',
    number: '01',
    title: 'Single Responsibility Principle',
    principle: '単一責任の原則',
    description: 'ユーザープロフィール画面が多すぎる責務を抱えている。API通信・バリデーション・通知・UIを分離しよう。',
    hints: [
      'このコンポーネントには何個の「責務」があるか数えてみよう',
      'カスタムフックを使ってロジックとUIを分離できないか？',
      'バリデーションロジックは独立した関数にできないか？',
    ],
    problemCode: `// src/exercises/01-srp/problem.tsx を参照`,
    solutionCode: `// src/exercises/01-srp/solution.tsx を参照`,
  },
  {
    id: '02-ocp',
    number: '02',
    title: 'Open/Closed Principle',
    principle: '開放閉鎖の原則',
    description: '価格計算ロジックに新しい割引タイプを追加するたびに既存コードを修正している。拡張に開き、修正に閉じた設計にしよう。',
    hints: [
      'if/else チェーンは OCP 違反のサイン',
      '割引の「戦略」をオブジェクトとして定義できないか？',
      '新しい割引タイプ追加時に既存コードを一切触らなくて済む設計を考えよう',
    ],
    problemCode: `// src/exercises/02-ocp/problem.tsx を参照`,
    solutionCode: `// src/exercises/02-ocp/solution.tsx を参照`,
  },
  {
    id: '03-lsp',
    number: '03',
    title: 'Liskov Substitution Principle',
    principle: 'リスコフの置換原則',
    description: 'メディアプレーヤーの継承階層で、サブタイプが親の契約を破っている。安全に置換できる設計にしよう。',
    hints: [
      '親クラスのメソッドを throw で潰していないか確認しよう',
      'すべてのサブタイプが、親の型として使われても正しく動作するか？',
      '継承より合成（コンポジション）を検討しよう',
    ],
    problemCode: `// src/exercises/03-lsp/problem.tsx を参照`,
    solutionCode: `// src/exercises/03-lsp/solution.tsx を参照`,
  },
  {
    id: '04-isp',
    number: '04',
    title: 'Interface Segregation Principle',
    principle: 'インターフェース分離の原則',
    description: 'データテーブルコンポーネントが巨大なインターフェースを要求し、シンプルな用途でも大量のpropsが必要になっている。',
    hints: [
      'このインターフェースの中で、常に一緒に使われるpropsをグループ分けしてみよう',
      '読み取り専用テーブルに編集・ソート機能のpropsは必要か？',
      '小さなインターフェースに分割し、必要なものだけ組み合わせよう',
    ],
    problemCode: `// src/exercises/04-isp/problem.tsx を参照`,
    solutionCode: `// src/exercises/04-isp/solution.tsx を参照`,
  },
  {
    id: '05-dip',
    number: '05',
    title: 'Dependency Inversion Principle',
    principle: '依存性逆転の原則',
    description: '注文処理コンポーネントが具体的な外部サービスに直接依存している。抽象に依存する設計に変えよう。',
    hints: [
      'コンポーネント内で直接 fetch や localStorage を呼んでいないか？',
      '依存をpropsやContextで注入できないか？',
      'テスト時にモックに差し替えやすい設計を考えよう',
    ],
    problemCode: `// src/exercises/05-dip/problem.tsx を参照`,
    solutionCode: `// src/exercises/05-dip/solution.tsx を参照`,
  },
]
