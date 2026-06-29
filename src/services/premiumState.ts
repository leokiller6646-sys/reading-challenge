let isPremiumActive = false;

export function getIsPremium(): boolean {
  return isPremiumActive;
}

export function setIsPremium(active: boolean): void {
  isPremiumActive = active;
}
