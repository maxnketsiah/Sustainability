// // app/auth.config.js

// export const authConfig = {
//   pages: {
//     signIn: "/login",
//   },
//   providers: [],
//   callbacks: {
//     authorized({ auth, request: { nextUrl } }) {
//       const isLoggedIn = !!auth?.user
//       const path = nextUrl.pathname

//       const publicPaths = ["/login", "/register", "/invite"]
//       const isPublic = publicPaths.some((p) => path.startsWith(p))

//       if (isPublic) return true
//       if (!isLoggedIn) return false
//       return true
//     },
//   },
// }



// // src/auth.config.js
// export const authConfig = {
//   pages: {
//     signIn: "/login",
//   },
//   providers: [],
//   callbacks: {
//     authorized({ auth, request: { nextUrl } }) {
//       const isLoggedIn = !!auth?.user
//       const path = nextUrl.pathname

//       const publicPaths = ["/login", "/register", "/invite"]
//       const isPublic = publicPaths.some((p) => path.startsWith(p))

//       if (isPublic) return true
//       if (!isLoggedIn) return false
//       return true
//     },
//   },
// }


export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const path = nextUrl.pathname

      // Public routes — always allowed
      const publicPaths = ["/", "/login", "/register", "/invite"]
      if (publicPaths.some((p) => path === p || path.startsWith(p + "/"))) {
        return true
      }

      // Everything else requires login
      return isLoggedIn
    },
  },
}