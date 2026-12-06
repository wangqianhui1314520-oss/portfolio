// Authored LOD changes file/geometry detail only. It must not masquerade as a
// mobile viewport or dynamically replace the mounted scene during a flight.
export function coldModelDetail({preference='auto',tier='cinematic',compact=false}={}){
 if(preference==='full')return 'full';
 return compact||preference==='low'||tier==='balanced'||tier==='light'?'lod':'full';
}
