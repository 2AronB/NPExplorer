// National park recreation visits, 2025 NPS Statistical Abstract, Table 4.
export const VISITATION_SOURCE='https://irma.nps.gov/DataStore/DownloadFile/759491';
export const VISITATION_YEAR=2025;
export const MOST_VISITED_PARKS={
 grsm:11527939,zion:4984525,yell:4762988,grca:4430653,yose:4278413,
 romo:4171431,acad:4079318,grte:3800648,olym:3584187,glac:3136557,
};

// Each selected park recorded fewer than 550,000 visits in 2025.
// The visit numbers are NPS estimates. The reasons to go are editorial.
export const HIDDEN_GEM_PARKS={
 grba:{visits:161210,reason:'Pair a guided cave tour with high-elevation bristlecones or choose a lower valley walk.'},
 voya:{visits:206326,reason:'Lakes, islands and rocky shorelines reward a slow visit. Pick a shore walk if a boat outing falls through.'},
 gumo:{visits:206423,reason:'Trade summit ambition for quiet limestone canyons, desert springs and short walks with big views.'},
 blca:{visits:250086,reason:'A short rim outing can reveal the scale of the gorge. Start with a single rim and give it time.'},
 cong:{visits:287833,reason:'See old-growth floodplain forest up close. Choose between the boardwalk, paddling and upland trail conditions.'},
 pinn:{visits:343208,reason:'Rock spires, talus caves and condor habitat make even a short walk rewarding.'},
 grsa:{visits:432498,reason:'Combine dunes, mountain views and a dark-sky evening. A shaded foothill walk can break up a hot sand day.'},
 lavo:{visits:504777,reason:'Thermal features, forest lakes and volcanic trails give you distinct outings in one park.'},
};

export const outingCollection=(id)=>id==='popular'?Object.keys(MOST_VISITED_PARKS):
 id==='hidden-gems'?Object.keys(HIDDEN_GEM_PARKS):null;
