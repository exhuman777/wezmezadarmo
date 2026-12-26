import { StronaJsonLd } from '@/components/JsonLd';
import { KreatorKarty } from '@/components/wnioski/KreatorKarty';
import { metadaneStrony } from '@/lib/strony';

export const metadata = metadaneStrony('/wnioski/zus-zas53');

export default function Page() {
  return (
    <>
      <StronaJsonLd sciezka="/wnioski/zus-zas53" />
      <KreatorKarty id="zus-zas53" />
    </>
  );
}
