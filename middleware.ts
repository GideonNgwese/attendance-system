import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      if (!token) return false
      const role = token.role as string | undefined
      const pathname = req.nextUrl.pathname

      // Super admin area
      if (pathname.startsWith("/super-admin")) {
        return role === "SUPER_ADMIN"
      }

      // Settings available to any authenticated user
      if (pathname.startsWith("/settings")) return true

      // Attendance area: ADMIN or STAFF
      if (pathname.startsWith("/attendance")) {
        return role === "ADMIN" || role === "STAFF" || role === "SUPER_ADMIN"
      }

      // Students / reports / dashboard: ADMIN or SUPER_ADMIN
      if (
        pathname.startsWith("/students") ||
        pathname.startsWith("/reports") ||
        pathname.startsWith("/dashboard")
      ) {
        return role === "ADMIN" || role === "SUPER_ADMIN"
      }

      return true
    },
  },
  pages: {
    signIn: "/login",
  },
})

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/students/:path*",
    "/attendance/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/super-admin/:path*",
  ],
}

