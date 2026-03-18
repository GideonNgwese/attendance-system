"use client"

import { useState } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { useDebouncedCallback } from "use-debounce"

export function HistorySearch() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { replace } = useRouter()

  const handleSearch = useDebouncedCallback((term: string) => {
    const params = new URLSearchParams(searchParams)
    if (term) {
      params.set("q", term)
    } else {
      params.delete("q")
    }
    replace(`${pathname}?${params.toString()}`)
  }, 300)

  return (
    <div className="relative flex-1 max-w-sm">
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder="Search student or ID..."
        className="pl-8"
        onChange={(e) => handleSearch(e.target.value)}
        defaultValue={searchParams.get("q")?.toString()}
      />
    </div>
  )
}

export function DepartmentFilter() {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { replace } = useRouter()

  const handleFilter = (dept: string) => {
    const params = new URLSearchParams(searchParams)
    if (dept) {
      params.set("dept", dept)
    } else {
      params.delete("dept")
    }
    replace(`${pathname}?${params.toString()}`)
  }

  return (
    <div className="flex-1 max-w-sm">
      <Input
        placeholder="Filter by Department..."
        onChange={(e) => handleFilter(e.target.value)}
        defaultValue={searchParams.get("dept")?.toString()}
      />
    </div>
  )
}
