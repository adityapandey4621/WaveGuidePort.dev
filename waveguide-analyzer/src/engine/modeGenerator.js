/**
 * Generates canonical TE and TM mode records.
 * Framework-agnostic contract for Phase 2.
 *
 * @param {{aMm:number,bMm:number,mMax:number,nMax:number}} input
 * @returns {Array<{id:string,type:"TE"|"TM",m:number,n:number}>}
 */
export function generateModes(input) {
  throw new Error("Mode generation is not implemented until Phase 2", { cause: input });
}
