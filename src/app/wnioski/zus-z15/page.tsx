import { StronaJsonLd } from '@/components/JsonLd';
import { KreatorKarty } from '@/components/wnioski/KreatorKarty';
import { metadaneStrony } from '@/lib/strony';

export const metadata = metadaneStrony('/wnioski/zus-z15');

export default function Page() {
  return (
    <>
      <StronaJsonLd sciezka="/wnioski/zus-z15" />
      <KreatorKarty id="zus-z15" />
    </>
  );
}
