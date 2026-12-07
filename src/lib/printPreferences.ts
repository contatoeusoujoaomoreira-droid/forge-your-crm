export type PrintPreferences = { paper: '58'|'80'; autoPos: boolean; autoOrders: boolean; kind: 'receipt'|'packing' };
export const defaultPrintPreferences:PrintPreferences={paper:'80',autoPos:false,autoOrders:false,kind:'packing'};
export function readPrintPreferences(userId?:string):PrintPreferences {
 try { const value=JSON.parse(localStorage.getItem(`omni-print-${userId}`)||'{}');return {...defaultPrintPreferences,...value,paper:value.paper==='58'?'58':'80',kind:value.kind==='receipt'?'receipt':'packing'}; } catch {return {...defaultPrintPreferences};}
}
export function savePrintPreferences(userId:string,value:PrintPreferences) {localStorage.setItem(`omni-print-${userId}`,JSON.stringify(value));window.dispatchEvent(new Event('omni-print-settings'));}