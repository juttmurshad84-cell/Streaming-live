import {OfficialVideoHighlights} from "@/components/OfficialVideoHighlights";
import {PmgcChannel} from "@/components/PmgcChannel";
import {PmgcDays} from "@/components/PmgcDays";
export const metadata={title:"PMGC 2026 broadcast & schedule"};
export default function Watch(){
  return <div className="container-page space-y-6 py-8"><h1 className="text-3xl font-bold">PUBG Mobile Esports broadcast</h1><PmgcChannel/><OfficialVideoHighlights initialSport="pubg-mobile"/><PmgcDays/></div>;
}
