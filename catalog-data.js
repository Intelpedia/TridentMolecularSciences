// Real catalog and document records remain empty until independently verified.
// Demo records are display-only, never treated as verified or available.
const exampleNames = [
  'BPC-157', 'TB-500', 'GHK-Cu', 'KPV', 'Thymosin Alpha-1',
  'Semax', 'Selank', 'DSIP', 'Epithalon', 'MOTS-c',
  'CJC-1295', 'Ipamorelin', 'Sermorelin', 'GHRP-2', 'GHRP-6',
  'Tesamorelin', 'AOD-9604', 'Follistatin 344', 'Follistatin 315', 'SNAP-8',
  'NAD+', 'Glutathione', 'Oxytocin', 'Vasopressin', 'Kisspeptin-10',
  'Pinealon', 'Vilon', 'Carnosine', 'LL-37', 'Thymalin'
];
window.TMS_CATALOG = Object.freeze({
  products: [],
  documents: [],
  examples: exampleNames.map((name, i) => ({
    id: 'example-' + String(i + 1).padStart(2, '0'),
    identifier: 'DEMO-' + String(i + 1).padStart(2, '0'),
    name,
    area: 'Example materials',
    format: 'Vial concept',
    description: 'Illustrative catalog entry. Material specifications, packaging and documentation have not been verified.',
    published: false,
    verified: false,
    available: false
  }))
});
