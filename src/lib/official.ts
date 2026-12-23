// Firebase Auth UIDs of the Drum Score Lab operating account(s). Public
// scores owned by these accounts get an "Official" badge. Ownership of a
// public score is enforced by Firestore rules, so the badge cannot be faked.
export const OFFICIAL_UIDS: readonly string[] = ["4bibdRJXB0UdtkFraIlFSQOsAPx1"];

export const isOfficialOwner = (ownerUid: string | null | undefined) =>
  !!ownerUid && OFFICIAL_UIDS.includes(ownerUid);

export const officialBadgeLabel = (lang: string) =>
  lang === "ja" ? "公式サンプル" : "Official sample";
