const nameOrder = new Intl.Collator("en", { sensitivity: "base" });
const honorifics = /^(?:(?:professor|prof|doctor|dr|mrs|mr|ms|miss)\.?\s+)+/i;

function lecturerSortKey(displayName: string) {
  const name = displayName.trim();
  const rank = /^(?:professor|prof)\.?\s/i.test(name)
    ? 0
    : /^(?:doctor|dr)\.?\s/i.test(name)
      ? 1
      : 2;

  return { rank, name: name.replace(honorifics, "") };
}

export function compareLecturerNames(first: { name: string }, second: { name: string }) {
  const a = lecturerSortKey(first.name);
  const b = lecturerSortKey(second.name);
  return a.rank - b.rank || nameOrder.compare(a.name, b.name);
}

export function unadornedStaffName(name: string) {
  return lecturerSortKey(name).name;
}
