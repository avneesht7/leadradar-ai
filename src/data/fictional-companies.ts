import { qualifyCompany, scoreBaseByLeadStatus } from "../lib/company-qualification";
import {
  fundingRoundOrder,
  type Company,
  type FundingRound,
  type Industry,
  type WikipediaVerificationStatus,
} from "../types/company";

const namePrefixes = [
  "Avenqel", "Brenuvo", "Cindrava", "Doventra", "Elunari",
  "Fenvori", "Glimora", "Halvuno", "Ivorani", "Jorenza",
  "Kavurel", "Lunavex", "Meruvel", "Nolavik", "Orvessa",
  "Perenqo", "Quoravi", "Renvula", "Selyvron", "Tavunel",
];

const sectors: readonly {
  industry: Industry;
  count: number;
  nameSuffixes: readonly [string, string];
  products: readonly [string, string];
}[] = [
  {
    industry: "Artificial Intelligence",
    count: 20,
    nameSuffixes: ["Querilon", "Sentavri"],
    products: [
      "tools for testing support chatbots",
      "software for detecting drift in forecasting models",
    ],
  },
  {
    industry: "SaaS",
    count: 17,
    nameSuffixes: ["Tabrivo", "Flowvani"],
    products: [
      "approval workflows for small agencies",
      "subscription reporting for software teams",
    ],
  },
  {
    industry: "Fintech",
    count: 14,
    nameSuffixes: ["Credulon", "Ledgeravi"],
    products: [
      "invoice reconciliation tools for retailers",
      "cash-flow planning software for small businesses",
    ],
  },
  {
    industry: "Healthtech",
    count: 11,
    nameSuffixes: ["Medravia", "Clinavex"],
    products: [
      "appointment scheduling for community clinics",
      "inventory planning software for medical supplies",
    ],
  },
  {
    industry: "Edtech",
    count: 3,
    nameSuffixes: ["Lexovari", "Didavon"],
    products: [
      "interactive practice tools for language instructors",
      "lab assignment software for technical colleges",
    ],
  },
  {
    industry: "Cybersecurity",
    count: 9,
    nameSuffixes: ["Warduvo", "Cipheravi"],
    products: [
      "access review tools for IT teams",
      "software that checks device configuration against company policies",
    ],
  },
  {
    industry: "CleanTech",
    count: 7,
    nameSuffixes: ["Solunexa", "Verdivon"],
    products: [
      "energy monitoring for commercial buildings",
      "battery maintenance planning for electric fleets",
    ],
  },
  {
    industry: "E-commerce",
    count: 6,
    nameSuffixes: ["Cartavix", "Tradavri"],
    products: [
      "returns management software for online shops",
      "catalog tools for independent sellers",
    ],
  },
  {
    industry: "Logistics",
    count: 5,
    nameSuffixes: ["Routavon", "Freightavo"],
    products: [
      "capacity planning for regional delivery fleets",
      "shipment visibility tools for warehouses",
    ],
  },
  {
    industry: "Enterprise Software",
    count: 8,
    nameSuffixes: ["Operiqo", "Workavex"],
    products: [
      "asset management software for factory operators",
      "procurement workflow tools for distributed teams",
    ],
  },
];

const countries = [
  "United States", "Canada", "United Kingdom", "Germany", "France",
  "India", "Singapore", "Australia", "Netherlands", "Sweden",
];

const fundingProfiles: Record<FundingRound, { count: number; minUsd: number; maxUsd: number }> = {
  "Pre-Seed": { count: 12, minUsd: 250_000, maxUsd: 1_500_000 },
  Seed: { count: 30, minUsd: 1_500_000, maxUsd: 6_000_000 },
  "Series A": { count: 26, minUsd: 6_000_000, maxUsd: 20_000_000 },
  "Series B": { count: 15, minUsd: 15_000_000, maxUsd: 43_000_000 },
  "Series C": { count: 9, minUsd: 30_000_000, maxUsd: 80_000_000 },
  "Series D": { count: 5, minUsd: 55_000_000, maxUsd: 130_000_000 },
  "Growth Stage": { count: 3, minUsd: 75_000_000, maxUsd: 200_000_000 },
};

const demoEndDate = Date.parse("2026-12-04T00:00:00Z");
const demoDays = 30;
const millisecondsPerDay = 24 * 60 * 60 * 1000;

function dateBeforeDemoEnd(days: number): string {
  return new Date(demoEndDate - days * millisecondsPerDay).toISOString().slice(0, 10);
}

export const demoDiscoveryPeriod = {
  startDate: dateBeforeDemoEnd(demoDays - 1),
  endDate: dateBeforeDemoEnd(0),
};

// The fixed daily counts run from oldest to newest, including four quiet days.
const discoveryCounts = [
  2, 4, 3, 0, 2, 6, 3, 1, 5, 0,
  4, 7, 2, 3, 5, 1, 0, 6, 3, 4,
  2, 8, 5, 0, 3, 2, 6, 3, 5, 5,
];

function seededRandom(seed: number) {
  return () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
}

function shuffle<Value>(values: readonly Value[], seed: number): Value[] {
  const shuffled = [...values];
  const random = seededRandom(seed);

  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }

  return shuffled;
}

const companyProfiles = sectors.flatMap((sector, sectorIndex) =>
  Array.from({ length: sector.count }, (_, index) => {
    const prefix = namePrefixes[(index + sectorIndex * 7) % namePrefixes.length];
    const variant = (index + sectorIndex) % 2;
    return {
      name: `${prefix} ${sector.nameSuffixes[variant]}`,
      industry: sector.industry,
      product: sector.products[variant],
    };
  }),
);

const rounds = fundingRoundOrder.flatMap((round) =>
  Array<FundingRound>(fundingProfiles[round].count).fill(round),
);

const verificationStatuses = [
  ...Array<WikipediaVerificationStatus>(40).fill("No Page Found"),
  ...Array<WikipediaVerificationStatus>(45).fill("Existing Page"),
  ...Array<WikipediaVerificationStatus>(15).fill("Needs Review"),
];

const discoveryDates = discoveryCounts.flatMap((count, day) =>
  Array<string>(count).fill(dateBeforeDemoEnd(demoDays - 1 - day)),
);

// Independent shuffles preserve totals while mixing industries, rounds, dates, and statuses.
const shuffledRounds = shuffle(rounds, 937);
const shuffledDates = shuffle(discoveryDates, 1_387);
const shuffledStatuses = shuffle(verificationStatuses, 2_953);

const recordRandom = seededRandom(17_179);

export const initialCompanies: readonly Company[] = shuffle(companyProfiles, 4_883).map(
  ({ name, industry, product }, index) => {
    const fundingRound = shuffledRounds[index];
    const { minUsd, maxUsd } = fundingProfiles[fundingRound];
    const fundingStep = 25_000;
    const fundingSteps = (maxUsd - minUsd) / fundingStep;
    const fundingAmountUsd = minUsd + fundingStep * Math.floor(recordRandom() * (fundingSteps + 1));
    const country = countries[Math.floor(recordRandom() * countries.length)];
    const discoveryDate = shuffledDates[index];
    const daysSinceAnnouncement = Math.floor(recordRandom() * 9);
    const fundingAnnouncementDate = new Date(
      Date.parse(discoveryDate) - daysSinceAnnouncement * millisecondsPerDay,
    ).toISOString().slice(0, 10);
    const wikipediaVerificationStatus = shuffledStatuses[index];
    const leadStatus = qualifyCompany(wikipediaVerificationStatus);
    const leadScore = scoreBaseByLeadStatus[leadStatus] + Math.floor(recordRandom() * 21);

    return {
      id: `demo-company-${String(index + 1).padStart(3, "0")}`,
      name,
      industry,
      description: `${name} is a fictional company that builds ${product}.`,
      country,
      fundingRound,
      fundingAmountUsd,
      fundingAnnouncementDate,
      discoveryDate,
      wikipediaVerificationStatus,
      leadStatus,
      leadScore,
    };
  },
);
