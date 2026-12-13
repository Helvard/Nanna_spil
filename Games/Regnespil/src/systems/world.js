// To verdener i samme spil: Regneland (standard) og Stave-land (index.html?verden=stave).
// De har hver sit hovedkort, sine zoner og sit gemte fremskridt.

const param = new URLSearchParams(window.location.search).get('verden');
export const WORLD = param === 'stave' ? 'stave' : 'regne';
