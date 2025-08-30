import NextAuth from "next-auth"
import GitHubProvider from "next-auth/providers/github"
import GoogleProvider from "next-auth/providers/google"
import User from "../models/User"

export const authConfig = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID,
      clientSecret: process.env.GITHUB_SECRET,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_ID,
      clientSecret: process.env.GOOGLE_SECRET,
    })
  ],
  callbacks: {
    async signIn({ user, account }) {
      try {
        if (account?.provider === 'github' || account?.provider === 'google') {
          const existingUser = await User.findByEmail(user.email)
          
          if (!existingUser) {
            await User.createUser({
              email: user.email,
              name: user.name,
              image: user.image,
              provider: account.provider,
              providerId: account.providerAccountId || user.id,
            })
          } else {
            existingUser.name = user.name
            existingUser.image = user.image
            existingUser.provider = account.provider
            await existingUser.save()
          }
          
          return true
        }
        return false
      } catch (error) {
        console.error('Sign in error:', error)
        return false
      }
    },
    
    async session({ session }) {
      try {
        if (session?.user?.email) {
          const dbUser = await User.findByEmail(session.user.email)
          if (dbUser) {
            session.user.id = dbUser._id.toString()
            session.user.plan = dbUser.plan
            session.user.collectionsCount = dbUser.collectionsCount
            session.user.remainingCollections = dbUser.getRemainingCollections()
            session.user.canAddCollection = dbUser.canAddCollection()
          }
        }
        return session
      } catch (error) {
        console.error('Session error:', error)
        return session
      }
    },
    
    async jwt({ token, account, user }) {
      if (account) {
        token.provider = account.provider
      }
      if (user) {
        token.id = user.id
      }
      return token
    }
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
}