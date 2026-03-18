import { db } from "@/lib/db/prisma"
import { format } from "date-fns"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export async function RecentStudents() {
  const students = await db.student.findMany({
    take: 5,
    orderBy: {
      createdAt: "desc",
    },
    where: { isDeleted: false },
  })

  return (
    <Card className="col-span-1 lg:col-span-4 rounded-xl shadow-md hover:shadow-lg transition">
      <CardHeader>
        <CardTitle>Recent Students</CardTitle>
        <CardDescription>The latest students added to the system.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {students.map((student) => (
          <div key={student.id} className="flex items-center space-x-4">
            <Avatar>
              <AvatarFallback>{student.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="text-sm font-medium leading-none">{student.fullName}</p>
              <p className="text-sm text-muted-foreground">{student.department}</p>
            </div>
            <div className="text-sm text-muted-foreground">
              {format(student.createdAt, "MMM dd, yyyy")}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
