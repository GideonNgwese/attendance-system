import { PrismaClient, AttendanceStatus } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import pg from "pg"
import bcrypt from "bcrypt"

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool as any)
const prisma = new PrismaClient({ adapter })

async function main() {
  // 1. Create Admin & Super Admin
  const hashedPassword = await bcrypt.hash("admin123", 10)
  const hashedSuperPassword = await bcrypt.hash("superadmin123", 10)
  // Ensure a default organization exists
  const org = await prisma.organization.upsert({
    where: { slug: "default-org" },
    update: {},
    create: {
      id: "org_default",
      name: "Default Organization",
      slug: "default-org",
      plan: "FREE",
    },
  })

  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      password: hashedPassword,
      role: "ADMIN",
      organizationId: org.id,
    },
  })
  console.log("Admin user created:", admin.email)

  const superAdmin = await prisma.user.upsert({
    where: { email: "superadmin@example.com" },
    update: {},
    create: {
      email: "superadmin@example.com",
      password: hashedSuperPassword,
      role: "SUPER_ADMIN",
      organizationId: org.id,
    },
  })
  console.log("Super admin user created:", superAdmin.email)

  // 2. Delete all existing students (as requested)
  await prisma.attendanceRecord.deleteMany({})
  await prisma.attendanceSession.deleteMany({})
  await prisma.student.deleteMany({})
  console.log("All old students and attendance cleared")

  // 3. Insert new students provided by the user
  const newStudents = [
    { fullName: 'NKENGACHA SERGIO TATU', phone: '681012409' },
    { fullName: 'NDENGWE RODRIGUE KAMENI', phone: '681064980' },
    { fullName: 'MBAH MIDIAN', phone: '652577685' },
    { fullName: 'EKWOGE PROSPER EKWOGE', phone: '683825970' },
    { fullName: 'NSAME RUDRICK', phone: '672216796' },
    { fullName: 'ETAH JANE KELLY EKUME', phone: '673584946' },
    { fullName: 'NJEI FABRICE MBAH', phone: '682083602' },
    { fullName: 'SARM RAPHAEL EHU', phone: '672983278' },
    { fullName: 'AGBOR OBI PERPETUA ASU', 'phone': '678018578' },
    { fullName: 'NGU ANITA NEH', phone: '654008285' },
    { fullName: 'EKEH MESHACK', phone: '653189619' },
    { fullName: 'JOSHUA IFANYI CHUKWU', phone: '674952806' },
    { fullName: 'AMBEIGWEH PETULA ASOMANDE', phone: null },
    { fullName: 'LIBEN LIBEN', phone: null },
    { fullName: 'MAXWELL', phone: null },
  ]

  for (let i = 0; i < newStudents.length; i++) {
    const student = newStudents[i]
    const studentId = `STU${(i + 1).toString().padStart(3, "0")}`
    await prisma.student.create({
      data: {
        studentId,
        fullName: student.fullName,
        phone: student.phone,
        department: "General", // Default department
        organization: { connect: { id: org.id } },
      },
    })
  }
  console.log(`${newStudents.length} new students created`)

  // 4. Create some attendance sessions and records for these new students
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const sessions = []

  for (let i = 0; i < 3; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() - i)
    
    const session = await prisma.attendanceSession.upsert({
      where: {
        organizationId_date: {
          organizationId: org.id,
          date,
        },
      },
      update: {},
      create: { date, organizationId: org.id },
    })
    sessions.push(session)
  }

  const allStudents = await prisma.student.findMany()
  const statuses: AttendanceStatus[] = ["PRESENT", "ABSENT", "LATE", "EXCUSED"]

  for (const session of sessions) {
    for (const student of allStudents) {
      const randomStatus = Math.random() > 0.1 ? "PRESENT" : statuses[Math.floor(Math.random() * statuses.length)]
      
      await prisma.attendanceRecord.upsert({
        where: {
          sessionId_studentId: {
            sessionId: session.id,
            studentId: student.id,
          },
        },
        update: {},
        create: {
          sessionId: session.id,
          studentId: student.id,
          status: randomStatus as AttendanceStatus,
          organizationId: org.id,
        },
      })
    }
  }
  console.log("Attendance records for 3 sessions created")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
