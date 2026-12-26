import { StronaJsonLd } from '@/components/JsonLd';
import { KreatorKarty } from '@/components/wnioski/KreatorKarty';
import { metadaneStrony } from '@/lib/strony';

export const metadata = metadaneStrony('/wnioski/zus-emp');

export default function Page() {
  return (
    <>
      <StronaJsonLd sciezka="/wnioski/zus-emp" />
      <KreatorKarty id="zus-emp" />
    </>
  );
}
