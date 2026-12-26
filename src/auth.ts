import NextAuth, { CredentialsSignin } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { callApi } from '@/lib/api';

class ApiUnavailable extends CredentialsSignin {
  code = 'api_unavailable';
}

const expiryOf = (jwt: string): number =>
  JSON.parse(Buffer.from(jwt.split('.')[1], 'base64url').toString()).exp * 1000;

export const { handlers, auth } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt', maxAge: 60 * 60 },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: { username: {}, password: {} },
      async authorize({ username, password }) {
        const response = await callApi('/auth/login', { method: 'POST', body: { username, password } }).catch(() => {
          throw new ApiUnavailable();
        });
        if (response.status >= 500) throw new ApiUnavailable();
        if (!response.ok) return null;
        const { accessToken, user } = await response.json();
        return { id: user.id, name: user.name ?? user.username, role: user.role, accessToken };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
        token.accessTokenExpiresAt = expiryOf(user.accessToken);
      }
      // A session that outlives its API token would fail on every call, so end it.
      return Date.now() < (token.accessTokenExpiresAt ?? 0) ? token : null;
    },
    session({ session, token }) {
      session.user.role = token.role!;
      return session;
    },
  },
});
