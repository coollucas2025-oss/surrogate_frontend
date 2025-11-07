import Head from 'next/head';

interface NoIndexProps {
  enabled?: boolean;
}

export const NoIndex: React.FC<NoIndexProps> = ({ enabled = true }) => {
  if (!enabled) return null;
  
  return (
    <Head>
      <meta name="robots" content="noindex, nofollow" />
    </Head>
  );
};

export default NoIndex;
