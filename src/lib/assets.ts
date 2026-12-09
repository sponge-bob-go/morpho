// The prerendered HTML and all client entry pages share the same directory.
const art = './assets/art/';

export const artwork = {
  wingLeft: `${art}morpho-wing-left.webp`,
  wingRight: `${art}morpho-wing-right.webp`,
  body: `${art}morpho-body.webp`,
  valley: `${art}morpho-valley.webp`,
  valleyHills: `${art}morpho-valley-hills.webp`,
  valleyCanopy: `${art}morpho-valley-canopy.webp`,
  paintedValley: `${art}morpho-painted-valley.webp`,
  fern: `${art}botanical-fern.webp`,
  magnolia: `${art}botanical-magnolia.webp`,
  flax: `${art}botanical-flax.webp`,
  branch: `${art}botanical-branch.webp`,
} as const;
