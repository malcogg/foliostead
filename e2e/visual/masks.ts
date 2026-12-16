export type Mask = {
  route: string;
  selector: string;
  reason: string;
};

export const masks: Mask[] = [];

export function masksFor(route: string) {
  return masks.filter((mask) => mask.route === route);
}
