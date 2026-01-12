import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { SessionProvider } from 'next-auth/react';
import Layout from '../components/Layout';

const DEV_AUTH = process.env.NEXT_PUBLIC_DEV_AUTH === 'true';

export default function App({ Component, pageProps: { session, ...pageProps } }: AppProps) {
  if (DEV_AUTH) {
    // Dev auth mode: do not wrap in SessionProvider (we will fake session in Layout)
    return (
      <Layout>
        <Component {...pageProps} />
      </Layout>
    );
  }
  return (
    <SessionProvider session={session}>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </SessionProvider>
  );
}