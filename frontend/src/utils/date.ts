export function formatDate(input: string | Date): string {
  const date = input instanceof Date ? input : new Date(input);
  const day = date.getDate();

  return date
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    .replace(/\d+/, `${day}${getOrdinalSuffix(day)}`);
}

function getOrdinalSuffix(day: number): string {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}
