"use client"

import React, { createContext, useContext, useReducer, useCallback, type ReactNode } from "react"
import { getSocket } from "@/lib/socket"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type AppRole = "executive" | "analyst"

export interface DatasetMeta {
  datasetId: string
  displayName: string
  description: string
  requiredRole: string
}

export interface DatasetPage {
  datasetId: string
  displayName: string
  columns: string[]
  rows: Record<string, unknown>[]
  totalRows: number
  page: number
  pageSize: number
  totalPages: number
}

export interface OverviewData {
  totalRevenue: number
  totalProfit: number
  totalUnits: number
  weeksOfData: number
  profitMarginPct: number
  weeklyTrend: { date: string; revenue: number; profit: number; units: number }[]
}

interface AppState {
  user: string | null
  role: AppRole | null
  datasets: DatasetMeta[]
  datasetsLoading: boolean
  currentDataset: DatasetPage | null
  datasetLoading: boolean
  overview: OverviewData | null
  overviewLoading: boolean
}

type Action =
  | { type: "SET_USER"; user: string; role: AppRole }
  | { type: "SET_DATASETS"; datasets: DatasetMeta[] }
  | { type: "SET_DATASETS_LOADING"; loading: boolean }
  | { type: "SET_DATASET_DATA"; data: DatasetPage }
  | { type: "SET_DATASET_LOADING"; loading: boolean }
  | { type: "SET_OVERVIEW"; data: OverviewData }
  | { type: "SET_OVERVIEW_LOADING"; loading: boolean }

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

const initialState: AppState = {
  user: null,
  role: null,
  datasets: [],
  datasetsLoading: false,
  currentDataset: null,
  datasetLoading: false,
  overview: null,
  overviewLoading: false,
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_USER":
      return { ...state, user: action.user, role: action.role }
    case "SET_DATASETS":
      return { ...state, datasets: action.datasets, datasetsLoading: false }
    case "SET_DATASETS_LOADING":
      return { ...state, datasetsLoading: action.loading }
    case "SET_DATASET_DATA":
      return { ...state, currentDataset: action.data, datasetLoading: false }
    case "SET_DATASET_LOADING":
      return { ...state, datasetLoading: action.loading }
    case "SET_OVERVIEW":
      return { ...state, overview: action.data, overviewLoading: false }
    case "SET_OVERVIEW_LOADING":
      return { ...state, overviewLoading: action.loading }
    default:
      return state
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface AppStore {
  state: AppState
  dispatch: React.Dispatch<Action>
  requestDatasets: () => void
  requestDatasetData: (datasetId: string, page?: number, pageSize?: number) => void
  requestCsvDownload: (datasetId: string) => void
  requestOverview: () => void
}

const AppStoreContext = createContext<AppStore | null>(null)

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const requestDatasets = useCallback(() => {
    dispatch({ type: "SET_DATASETS_LOADING", loading: true })
    const socket = getSocket()
    socket.emit("client:request_datasets")
  }, [])

  const requestDatasetData = useCallback(
    (datasetId: string, page = 1, pageSize = 100) => {
      dispatch({ type: "SET_DATASET_LOADING", loading: true })
      const socket = getSocket()
      socket.emit("client:request_dataset_data", { dataset_id: datasetId, page, page_size: pageSize })
    },
    []
  )

  const requestCsvDownload = useCallback((datasetId: string) => {
    const socket = getSocket()
    socket.emit("client:request_csv_download", { dataset_id: datasetId })
  }, [])

  const requestOverview = useCallback(() => {
    dispatch({ type: "SET_OVERVIEW_LOADING", loading: true })
    const socket = getSocket()
    socket.emit("client:request_overview")
  }, [])

  const store: AppStore = {
    state,
    dispatch,
    requestDatasets,
    requestDatasetData,
    requestCsvDownload,
    requestOverview,
  }

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>
}

export function useAppStore(): AppStore {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error("useAppStore must be used within AppStoreProvider")
  return ctx
}
