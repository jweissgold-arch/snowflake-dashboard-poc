"use client"

import { useEffect, useState, useMemo } from "react"
import { useAppStore, type DatasetMeta } from "@/store"
import { getSocket } from "@/lib/socket"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Download, Search, ChevronLeft, ChevronRight } from "lucide-react"
import { toast } from "sonner"

export default function DataExplorerPage() {
  const { state, dispatch, requestDatasets, requestDatasetData, requestCsvDownload } = useAppStore()
  const { datasets, datasetsLoading, currentDataset, datasetLoading } = state

  const [selectedId, setSelectedId] = useState<string>("")
  const [searchTerm, setSearchTerm] = useState("")
  const [csvLoading, setCsvLoading] = useState(false)

  // Load datasets on mount
  useEffect(() => {
    if (datasets.length > 0) return
    requestDatasets()

    const socket = getSocket()
    const handler = (data: DatasetMeta[]) => {
      dispatch({ type: "SET_DATASETS", datasets: data })
    }
    socket.on("server:datasets", handler)
    return () => {
      socket.off("server:datasets", handler)
    }
  }, [datasets.length, requestDatasets, dispatch])

  // Auto-select first dataset
  useEffect(() => {
    if (!selectedId && datasets.length > 0) {
      setSelectedId(datasets[0].datasetId)
    }
  }, [datasets, selectedId])

  // Listen for dataset data
  useEffect(() => {
    const socket = getSocket()
    const handler = (data: typeof currentDataset) => {
      if (data) dispatch({ type: "SET_DATASET_DATA", data })
    }
    socket.on("server:dataset_data", handler)
    return () => {
      socket.off("server:dataset_data", handler)
    }
  }, [dispatch])

  // Fetch data when selection changes
  useEffect(() => {
    if (!selectedId) return
    setSearchTerm("")
    requestDatasetData(selectedId, 1, 100)
  }, [selectedId, requestDatasetData])

  // Listen for CSV download
  useEffect(() => {
    const socket = getSocket()
    const handler = (data: { dataset_id: string; csv_data: string }) => {
      setCsvLoading(false)
      const blob = new Blob([data.csv_data], { type: "text/csv;charset=utf-8;" })
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = `${data.dataset_id}.csv`
      link.style.visibility = "hidden"
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      toast.success(`Downloaded ${data.dataset_id}.csv`)
    }
    const errorHandler = (data: { event: string; error: string }) => {
      if (data.event === "csv_download") {
        setCsvLoading(false)
        toast.error(data.error)
      }
    }
    socket.on("server:csv_download_data", handler)
    socket.on("server:error", errorHandler)
    return () => {
      socket.off("server:csv_download_data", handler)
      socket.off("server:error", errorHandler)
    }
  }, [])

  const handleDownload = () => {
    if (!selectedId) return
    setCsvLoading(true)
    requestCsvDownload(selectedId)
  }

  const handlePageChange = (newPage: number) => {
    if (!selectedId) return
    requestDatasetData(selectedId, newPage, currentDataset?.pageSize || 100)
  }

  // Client-side search filter
  const filteredRows = useMemo(() => {
    if (!currentDataset?.rows) return []
    if (!searchTerm.trim()) return currentDataset.rows
    const term = searchTerm.toLowerCase()
    return currentDataset.rows.filter((row) =>
      Object.values(row).some((v) => String(v).toLowerCase().includes(term))
    )
  }, [currentDataset?.rows, searchTerm])

  const selectedMeta = datasets.find((d) => d.datasetId === selectedId)

  return (
    <div className="flex flex-col w-full space-y-4 p-4 pt-0 min-h-0 flex-1">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Data Explorer</h2>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <CardTitle>Datasets</CardTitle>
              <CardDescription>
                {selectedMeta?.description || "Select a dataset to browse and download."}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedId} onValueChange={setSelectedId} disabled={datasetsLoading}>
                <SelectTrigger className="w-[220px]">
                  <SelectValue placeholder="Select dataset..." />
                </SelectTrigger>
                <SelectContent>
                  {datasets.map((ds) => (
                    <SelectItem key={ds.datasetId} value={ds.datasetId}>
                      {ds.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                disabled={!selectedId || csvLoading}
              >
                <Download className="mr-2 h-4 w-4" />
                {csvLoading ? "Generating..." : "CSV"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          {currentDataset && (
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search within results..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          )}

          {/* Table */}
          {datasetLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : !currentDataset ? (
            <div className="text-center py-12 text-muted-foreground">
              Select a dataset to view its data.
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              {searchTerm ? "No rows match your search." : "No data available."}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      {currentDataset.columns.map((col) => (
                        <th
                          key={col}
                          className="px-4 py-3 text-left font-semibold text-xs uppercase tracking-wider text-muted-foreground whitespace-nowrap"
                        >
                          {col.replace(/_/g, " ")}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row, i) => (
                      <tr key={i} className="border-b hover:bg-muted/30 transition-colors">
                        {currentDataset.columns.map((col) => (
                          <td key={col} className="px-4 py-2.5 whitespace-nowrap">
                            {formatCell(row[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                <span>
                  {searchTerm
                    ? `${filteredRows.length} matching rows`
                    : `${currentDataset.totalRows} total rows | Page ${currentDataset.page} of ${currentDataset.totalPages}`}
                </span>
                {!searchTerm && currentDataset.totalPages > 1 && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentDataset.page <= 1}
                      onClick={() => handlePageChange(currentDataset.page - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentDataset.page >= currentDataset.totalPages}
                      onClick={() => handlePageChange(currentDataset.page + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function formatCell(value: unknown): string {
  if (value == null) return "—"
  if (typeof value === "number") {
    if (Number.isInteger(value)) return value.toLocaleString()
    return value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  return String(value)
}
