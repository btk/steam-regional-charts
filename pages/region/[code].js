import Home from '../index';
import { loadPublishersFromCsv } from '@/lib/publishers';

export default function RegionPage({ initialRegion, topPublishers }) {
  return <Home initialRegion={initialRegion} topPublishers={topPublishers} />;
}

export async function getServerSideProps({ params }) {
  const code = params?.code?.toLowerCase() || '';

  if (code === 'us') {
    return {
      redirect: {
        destination: '/',
        permanent: true,
      },
    };
  }

  return {
    props: {
      initialRegion: code,
      topPublishers: loadPublishersFromCsv().slice(0, 10),
    },
  };
}
