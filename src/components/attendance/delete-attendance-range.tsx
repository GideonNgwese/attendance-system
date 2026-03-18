"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import { Trash2, Loader2, CalendarRange } from "lucide-react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { deleteAttendanceHistoryInRange } from "@/actions/attendance-actions"

export function DeleteAttendanceRange() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const router = useRouter()

  const isValid = useMemo(() => {
    if (!startDate) return false
    if (!endDate) return true // treat as single date
    return new Date(startDate) <= new Date(endDate)
  }, [startDate, endDate])

  const rangeLabel = useMemo(() => {
    if (!startDate) return "—"
    if (!endDate || endDate === startDate) return startDate
    return `${startDate} → ${endDate}`
  }, [startDate, endDate])

  const onDelete = async () => {
    if (!isValid) {
      toast.error("Please select a valid date or date range")
      return
    }

    const start = new Date(startDate)
    const end = new Date(endDate || startDate)

    setIsLoading(true)
    try {
      const result = await deleteAttendanceHistoryInRange({
        startDate: start,
        endDate: end,
      })

      if (result.error) {
        toast.error(result.error)
        return
      }

      toast.success(
        `Deleted ${result.deletedRecords} record(s) across ${result.deletedSessions} session(s)`
      )
      setOpen(false)
      router.refresh()
    } catch {
      toast.error("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <CalendarRange className="h-4 w-4" />
          Delete by Date/Range
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete attendance for a date range?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete attendance records only for the selected date (or
            range). Other dates will not be affected.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="startDate">Start date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="endDate">End date (optional)</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to delete a single date.
            </p>
          </div>
          <div className="text-sm">
            Selected: <span className="font-semibold">{rangeLabel}</span>
          </div>
          {!isValid && (
            <p className="text-sm text-red-600">
              End date must be the same as or after the start date.
            </p>
          )}
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault()
              onDelete()
            }}
            className="bg-red-600 hover:bg-red-700"
            disabled={isLoading || !startDate || !isValid}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Confirm Delete
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

