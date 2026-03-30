import { useState } from 'react'

// ============================================================
// ISP解説: インターフェースを機能単位に分離
//
// 【設計のポイント】
// - BaseTableProps: 全テーブルが持つ最小限のprops（columns + data）
// - SortableProps: ソート機能のpropsだけ
// - FilterableProps: フィルタ機能のpropsだけ
// - 各機能は独立した型として定義し、必要なものだけ組み合わせる
//
// 【なぜこれがISPを満たすか】
// - 読み取り専用テーブル → BaseTableProps だけでOK
// - ソート付きテーブル → BaseTableProps & SortableProps
// - フル機能テーブル → 全部合成
// - 使わない機能のpropsを渡す必要がなくなる
// ============================================================

type ColumnDef = {
  key: string
  label: string
  width?: number
}

// -------------------------------------------------------
// 分離されたインターフェース群
// 各インターフェースは1つの機能だけに責任を持つ
// -------------------------------------------------------

// 最小限の共通props: すべてのテーブルが必要とするもの
type BaseTableProps = {
  columns: ColumnDef[]
  data: Record<string, string | number>[]
}

// ソート機能: ソートが必要なときだけ追加
type SortableProps = {
  sortColumn: string | null
  sortDirection: 'asc' | 'desc'
  onSort: (column: string) => void
}

// フィルタ機能: フィルタが必要なときだけ追加
type FilterableProps = {
  filterValue: string
  onFilterChange: (value: string) => void
}

// ページネーション機能
type PaginationProps = {
  currentPage: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
}

// -------------------------------------------------------
// 合成型: 必要な機能だけを組み合わせる
// TypeScript の交差型（&）で型安全に合成
// -------------------------------------------------------

// 読み取り専用テーブル: 最小限
// type ReadOnlyTableProps = BaseTableProps

// ソート付きテーブル: Base + Sort
type SortableTableProps = BaseTableProps & SortableProps

// フル機能テーブル: 全部載せ（必要なら）
// type FullTableProps = BaseTableProps & SortableProps & FilterableProps & PaginationProps

// -------------------------------------------------------
// 基本テーブルコンポーネント: BaseTableProps だけで動く
// 機能を追加したい場合はラッパーコンポーネントで拡張
// -------------------------------------------------------
function SimpleTable({ columns, data }: BaseTableProps) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
      <thead>
        <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
          {columns.map((col) => (
            <th key={col.key} style={{ textAlign: 'left', padding: 8 }}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid #e5e7eb' }}>
            {columns.map((col) => (
              <td key={col.key} style={{ padding: 8 }}>
                {String(row[col.key] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// -------------------------------------------------------
// ソート付きテーブル: BaseTableProps & SortableProps
// ソート機能だけを追加したラッパー
// FilterableProps や PaginationProps は不要 → 渡さなくてよい
// -------------------------------------------------------
function SortableTable({
  columns,
  data,
  sortColumn,
  sortDirection,
  onSort,
}: SortableTableProps) {
  // ソート済みデータを計算
  const sortedData = sortColumn
    ? [...data].sort((a, b) => {
        const aVal = a[sortColumn] ?? ''
        const bVal = b[sortColumn] ?? ''
        const cmp = String(aVal).localeCompare(String(bVal))
        return sortDirection === 'asc' ? cmp : -cmp
      })
    : data

  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
      <thead>
        <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
          {columns.map((col) => (
            <th
              key={col.key}
              style={{ textAlign: 'left', padding: 8, cursor: 'pointer' }}
              onClick={() => onSort(col.key)}
            >
              {col.label}
              {/* ソート方向のインジケーター */}
              {sortColumn === col.key && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedData.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid #e5e7eb' }}>
            {columns.map((col) => (
              <td key={col.key} style={{ padding: 8 }}>
                {String(row[col.key] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// -------------------------------------------------------
// フィルタ付きテーブル例: BaseTableProps & FilterableProps
// 必要に応じて作れる。SortablePropsは不要なら含めない
// -------------------------------------------------------
function FilterableTable({
  columns,
  data,
  filterValue,
  onFilterChange,
}: BaseTableProps & FilterableProps) {
  const filteredData = filterValue
    ? data.filter((row) =>
        columns.some((col) =>
          String(row[col.key] ?? '').toLowerCase().includes(filterValue.toLowerCase())
        )
      )
    : data

  return (
    <div>
      <input
        placeholder="フィルタ..."
        value={filterValue}
        onChange={(e) => onFilterChange(e.target.value)}
        style={{ padding: 6, marginBottom: 12, width: '100%' }}
      />
      <SimpleTable columns={columns} data={filteredData} />
    </div>
  )
}

// -------------------------------------------------------
// 使う側: 必要な機能に応じたコンポーネントを選ぶだけ
// ダミーpropsは一切不要
// -------------------------------------------------------

const sampleColumns: ColumnDef[] = [
  { key: 'name', label: '名前' },
  { key: 'role', label: '役割' },
  { key: 'department', label: '部署' },
]

const sampleData = [
  { name: '田中太郎', role: 'エンジニア', department: '開発部' },
  { name: '鈴木花子', role: 'デザイナー', department: 'デザイン部' },
  { name: '佐藤次郎', role: 'PM', department: '企画部' },
]

export function Solution() {
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [filterValue, setFilterValue] = useState('')

  return (
    <div>
      <h3>ISP達成: 必要な機能のpropsだけを受け取る</h3>

      <div style={{ marginBottom: 24 }}>
        <h4 style={{ fontSize: 14, marginBottom: 8 }}>ソート付きテーブル（SortableTableProps のみ）</h4>
        {/* ソート機能だけ必要 → SortableTableProps だけ渡せばOK
            ダミーの onFilterChange, onPageChange 等は不要！ */}
        <SortableTable
          columns={sampleColumns}
          data={sampleData}
          sortColumn={sortCol}
          sortDirection={sortDir}
          onSort={(col) => {
            setSortCol(col)
            setSortDir((d) => d === 'asc' ? 'desc' : 'asc')
          }}
        />
      </div>

      <div>
        <h4 style={{ fontSize: 14, marginBottom: 8 }}>フィルタ付きテーブル（FilterableProps のみ）</h4>
        {/* フィルタ機能だけ必要 → FilterableProps だけ渡せばOK */}
        <FilterableTable
          columns={sampleColumns}
          data={sampleData}
          filterValue={filterValue}
          onFilterChange={setFilterValue}
        />
      </div>
    </div>
  )
}

// -------------------------------------------------------
// 未使用だが型定義の参考用にエクスポート
// PaginationProps を使うテーブルが必要になったら同様に作れる
// -------------------------------------------------------
export type { BaseTableProps, SortableProps, FilterableProps, PaginationProps }
