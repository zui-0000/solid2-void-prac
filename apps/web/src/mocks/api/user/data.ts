import type { User, UserStatus } from "@solid2-void/contract";

import { departments } from "../department/data";

const familyNames = [
  ["青木", "あおき", "aoki"],
  ["石田", "いしだ", "ishida"],
  ["上原", "うえはら", "uehara"],
  ["江口", "えぐち", "eguchi"],
  ["岡田", "おかだ", "okada"],
] as const;
const givenNames = [
  ["春", "はる", "haru"],
  ["夏希", "なつき", "natsuki"],
  ["秋人", "あきと", "akito"],
  ["冬子", "ふゆこ", "fuyuko"],
  ["凪", "なぎ", "nagi"],
] as const;

const statusOf = (index: number): UserStatus => {
  if (index % 8 === 7) return "retired";
  if (index % 6 === 5) return "onLeave";
  return "active";
};

// 画面を作るための架空の社員 25 人。1 ページ 10 件なので、ページ送りも試せる。
// 本物の BE（apps/server）のデータは読まず、契約の形だけを見て作る
export const users: readonly User[] = familyNames.flatMap(([family, familyKana, familyRoman], i) =>
  givenNames.map(([given, givenKana, givenRoman], j) => {
    const index = i * givenNames.length + j;
    const number = String(index + 1).padStart(3, "0");
    return {
      id: `usr-${number}`,
      employeeNumber: `M10${number}`,
      name: `${family} ${given}`,
      nameKana: `${familyKana} ${givenKana}`,
      email: `${givenRoman}.${familyRoman}@example.com`,
      department: departments[index % departments.length] ?? departments[0],
      title: j === 0 ? "マネージャー" : "",
      status: statusOf(index),
      joinedOn: `${2010 + (index % 15)}-04-01`,
    };
  }),
);
