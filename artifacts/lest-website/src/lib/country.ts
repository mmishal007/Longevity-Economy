const REGION_CODES = "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(" ");
const normalize = (value: string) => value.trim().toLowerCase().normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "").replace(/[\u200b-\u200d\ufeff]/g, "").replace(/[.,;:]+$/g, "").trim();
const countryCodes = new Map<string, string>();
try {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  for (const code of REGION_CODES) {
    countryCodes.set(code.toLowerCase(), code);
    const name = names.of(code);
    if (name) countryCodes.set(normalize(name), code);
  }
} catch {
  // An older browser can still render the country name without a flag.
}
const aliases: Record<string, string> = {
  uk: "GB", "u.k.": "GB", usa: "US", "u.s.a.": "US", "united states of america": "US",
  uae: "AE", "u.a.e.": "AE", "south korea": "KR", "north korea": "KP",
  "czech republic": "CZ", turkey: "TR", russia: "RU", vietnam: "VN",
  "ivory coast": "CI", "cape verde": "CV", palestine: "PS",
  china: "CN", "mainland china": "CN", "china (mainland)": "CN",
  "people's republic of china": "CN", prc: "CN",
};

/** Exact country names or codes only; unknown locations keep their text without a guessed flag. */
export function countryFlag(value: string): string | null {
  const key = normalize(value.split(",").at(-1) ?? value);
  const code = aliases[key] ?? countryCodes.get(key);
  if (!code) return null;
  return [...code].map(letter => String.fromCodePoint(127397 + letter.charCodeAt(0))).join("");
}
