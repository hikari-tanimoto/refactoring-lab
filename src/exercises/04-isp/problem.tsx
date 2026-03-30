import { useState } from 'react'

// ============================================================
// ISP違反: DataTable が巨大な Props インターフェースを要求
//
// DataTableProps にソート・フィルタ・ページネーション・行編集・
// 行選択・エクスポート機能の全propsが詰め込まれている。
//
// 問題点:
// - 読み取り専用テーブルを作りたいだけなのに、全propsの型を満たす必要がある
// - 使わない機能のpropsを空実装で埋めるダミーコードが発生
// - 1つの機能変更で全利用箇所に影響が出る可能性
//
// 課題: インターフェースを分離し、必要な機能だけを利用できる設計にせよ
// ============================================================

type ColumnDef = {
  key: string
  label: string
  width?: number
}

// ISP違反: 太ったインターフェース
// すべての利用者がこの全propsを満たさなければならない
type DataTableProps = {
  columns: ColumnDef[]
  data: Record<string, string | number>[]

  // ソート機能
  sortable: boolean
  sortColumn: string | null
  sortDirection: 'asc' | 'desc'
  onSort: (column: string) => void

  // フィルタ機能
  filterable: boolean
  filterValue: string
  onFilterChange: (value: string) => void

  // ページネーション機能
  paginated: boolean
  currentPage: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void

  // 行選択機能
  selectable: boolean
  selectedRows: Set<number>
  onRowSelect: (index: number) => void
  onSelectAll: () => void

  // 行編集機能
  editable: boolean
  editingRow: number | null
  onEditStart: (index: number) => void
  onEditSave: (index: number, data: Record<string, string | number>) => void
  onEditCancel: () => void

  // エクスポート機能
  exportable: boolean
  onExportCsv: () => void
  onExportJson: () => void
}

// ISP違反: 全機能を1コンポーネントで実装
function DataTable(props: DataTableProps) {
  const {
    columns, data, sortable, sortColumn, sortDirection, onSort,
    filterable, filterValue, onFilterChange,
    paginated, currentPage, pageSize, totalItems, onPageChange,
    selectable, selectedRows, onRowSelect, onSelectAll,
    editable, editingRow, onEditStart, onEditSave, onEditCancel,
    exportable, onExportCsv, onExportJson,
  } = props

  const displayData = paginated
    ? data.slice((currentPage - 1) * pageSize, currentPage * pageSize)
    : data

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {filterable && (
          <input
            placeholder="フィルタ..."
            value={filterValue}
            onChange={(e) => onFilterChange(e.target.value)}
            style={{ padding: 6, flex: 1 }}
          />
        )}
        {exportable && (
          <>
            <button onClick={onExportCsv}>CSV出力</button>
            <button onClick={onExportJson}>JSON出力</button>
          </>
        )}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
            {selectable && (
              <th style={{ padding: 8, width: 40 }}>
                <input type="checkbox" onChange={onSelectAll} />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                style={{ textAlign: 'left', padding: 8, cursor: sortable ? 'pointer' : 'default' }}
                onClick={() => sortable && onSort(col.key)}
              >
                {col.label}
                {sortable && sortColumn === col.key && (sortDirection === 'asc' ? ' ↑' : ' ↓')}
              </th>
            ))}
            {editable && <th style={{ padding: 8, width: 80 }}>操作</th>}
          </tr>
        </thead>
        <tbody>
          {displayData.map((row, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #e5e7eb' }}>
              {selectable && (
                <td style={{ padding: 8 }}>
                  <input
                    type="checkbox"
                    checked={selectedRows.has(i)}
                    onChange={() => onRowSelect(i)}
                  />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.key} style={{ padding: 8 }}>
                  {editingRow === i ? (
                    <input defaultValue={String(row[col.key] ?? '')} style={{ width: '100%' }} />
                  ) : (
                    String(row[col.key] ?? '')
                  )}
                </td>
              ))}
              {editable && (
                <td style={{ padding: 8 }}>
                  {editingRow === i ? (
                    <>
                      <button onClick={() => onEditSave(i, row)}>保存</button>
                      <button onClick={onEditCancel}>取消</button>
                    </>
                  ) : (
                    <button onClick={() => onEditStart(i)}>編集</button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {paginated && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'center' }}>
          <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1}>前</button>
          <span>{currentPage} / {Math.ceil(totalItems / pageSize)}</span>
          <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage >= Math.ceil(totalItems / pageSize)}>次</button>
        </div>
      )}
    </div>
  )
}

// ISP違反の被害者: 読み取り専用テーブルなのに全propsを渡す必要がある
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

export function Problem() {
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  return (
    <div>
      <h3>ISP違反: 読み取り専用なのに全機能のpropsが必要</h3>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 16 }}>
        下のテーブルはソート機能だけ使いたいのに、使わない機能の空実装を渡している
      </p>

      {/* 読み取り+ソートだけなのに、全propsをダミーで埋める必要がある */}
      <DataTable
        columns={sampleColumns}
        data={sampleData}
        // 使いたい機能
        sortable={true}
        sortColumn={sortCol}
        sortDirection={sortDir}
        onSort={(col) => {
          setSortCol(col)
          setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
        }}
        // 使わないのに渡さなければならないprops（ダミー実装）
        filterable={false}
        filterValue=""
        onFilterChange={() => {}}
        paginated={false}
        currentPage={1}
        pageSize={10}
        totalItems={0}
        onPageChange={() => {}}
        selectable={false}
        selectedRows={new Set()}
        onRowSelect={() => {}}
        onSelectAll={() => {}}
        editable={false}
        editingRow={null}
        onEditStart={() => {}}
        onEditSave={() => {}}
        onEditCancel={() => {}}
        exportable={false}
        onExportCsv={() => {}}
        onExportJson={() => {}}
      />
    </div>
  )
}
