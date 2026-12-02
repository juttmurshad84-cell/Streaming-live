/** A country flag is shown only where team/source metadata actually gives a country. */
const aliases: Record<string,string> = {
  "united states":"US", "united states of america":"US",usa:"US",american:"US",
  "united kingdom":"GB",uk:"GB","great britain":"GB",england:"GB",scotland:"GB",wales:"GB", "northern ireland":"GB",
  pakistan:"PK",india:"IN",bangladesh:"BD",afghanistan:"AF",srilanka:"LK","sri lanka":"LK",nepal:"NP",
  australia:"AU",canada:"CA","new zealand":"NZ",ireland:"IE",france:"FR",germany:"DE",spain:"ES",italy:"IT",portugal:"PT",
  netherlands:"NL",belgium:"BE",brazil:"BR",argentina:"AR",mexico:"MX",chile:"CL",peru:"PE",uruguay:"UY",
  nigeria:"NG",ghana:"GH",senegal:"SN",morocco:"MA",egypt:"EG",algeria:"DZ",tunisia:"TN",turkey:"TR","türkiye":"TR",
  "south africa":"ZA",zimbabwe:"ZW",kenya:"KE",uganda:"UG",japan:"JP","south korea":"KR",korea:"KR",china:"CN",taiwan:"TW",
  indonesia:"ID",malaysia:"MY",thailand:"TH",vietnam:"VN",philippines:"PH",singapore:"SG",mongolia:"MN", "saudi arabia":"SA",uae:"AE", "united arab emirates":"AE",qatar:"QA",kuwait:"KW",iraq:"IQ",iran:"IR",
  poland:"PL",sweden:"SE",norway:"NO",denmark:"DK",finland:"FI",croatia:"HR",serbia:"RS",greece:"GR",switzerland:"CH",austria:"AT",ukraine:"UA",russia:"RU",
};
export function flagForCountry(value: string | null | undefined): string | null {
  if(!value)return null;
  const cleaned=value.trim().toLowerCase();
  const code=aliases[cleaned] ?? (/^[a-z]{2}$/.test(cleaned)?cleaned.toUpperCase():null);
  if(!code || !/^[A-Z]{2}$/.test(code))return null;
  return String.fromCodePoint(...code.split("").map(s=>127397+s.charCodeAt(0)));
}
