import {PARK_HIGHLIGHTS} from './park-highlights.mjs';

// Outing IDs are saved in trip backups. Keep them stable across editorial changes.
// Sources support the places and activities. Day allowances are editorial.
const catalog=Object.create(null);
function park(parkId, rows){
 const highlights=PARK_HIGHLIGHTS[parkId].experiences;
 catalog[parkId]=rows.map(([id,title,days,start,plan,check,source=0])=>({
  id,title,days,start,plan,check,
  url:typeof source==='number'?highlights[source].url:new URL(source,'https://www.nps.gov/'+parkId+'/').href,
 }));
}

park('acad',[
 ['ocean-and-summit','Ocean cliffs and Cadillac Mountain',1,'Hulls Cove Visitor Center','Combine the Park Loop Road coast with time on Cadillac Mountain for a view across Frenchman Bay.','Check the Cadillac Summit Road vehicle reservation period and whether the road is open.'],
 ['carriage-roads','Jordan Pond and carriage roads',1,'Jordan Pond area','Spend the day by the pond and on a short carriage-road walk or ride through the wooded interior.','Check parking or island shuttle service and the rules for your bicycle.',1],
 ['schoodic-coast','Schoodic Peninsula coast',1,'Schoodic Institute Welcome Center at Rockefeller Hall','Spend a day on the mainland peninsula for granite ledges, open ocean and headland walks. A separate approach makes this a good choice when you want a day away from the Mount Desert Island circuit.','Check road, trail and center access. Stay back from surf on rock ledges.','planyourvisit/schoodic.htm'],
]);
park('arch',[
 ['windows','The Windows and Double Arch',1,'The Windows parking area','See Double Arch and the Windows on short walks. Leave room for photo stops and unhurried time among the sandstone openings.','Check entry requirements, parking and heat before setting out.',1],
 ['delicate-arch','Hike to Delicate Arch',1,'Wolfe Ranch trailhead','Give the exposed three-mile round-trip hike the focus of your visit. Use the separate Lower Viewpoint for a shorter outing.','The walk from Wolfe Ranch has exposed rock and little shade. Check heat, ice and parking.','planyourvisit/delicate-arch.htm'],
 ['devils-garden','Two days among the arches',2,'Devils Garden trailhead','Spend one day around Devils Garden, choosing how far to hike beyond Landscape Arch. Save a second for the Windows and Double Arch.','Check route difficulty before extending the hike, and leave time for parking at both areas.',2],
]);
park('badl',[
 ['loop-overlooks','Badlands Loop viewpoints',1,'Ben Reifel Visitor Center','Follow the paved loop road for layered ridges, overlooks and short walks, including the Fossil Exhibit Trail.','Check road conditions, heat and lightning exposure.'],
 ['fossil-landscape','Fossils and badlands on foot',1,'Fossil Exhibit Trail trailhead','Focus on the fossil displays and a short walk into badland terrain chosen for the conditions.','Stay within your group’s heat and terrain limits. Leave fossils where you find them.',1],
]);
park('bibe',[
 ['chisos-basin','Chisos Basin and Window View',1,'Chisos Basin visitor area','Focus on the Window View and the change from desert basin to mountain habitat. Add a longer outing only once the basin is accessible.','Check current basin construction, access and vehicle or trailer restrictions.'],
 ['castolon','Castolon and the Rio Grande country',1,'Castolon Historic District','Explore the human history and desert scenery along the river side of the park.','Check district access, heat and whether the services you need are open.',1],
]);
park('bisc',[
 ['boca-chita','Boca Chita lighthouse by boat',1,'Dante Fascell Visitor Center area','Set aside a day for a boat outing to the island, with time for the lighthouse grounds and shoreline.','Confirm the actual departure dock, operator, return sailing and water conditions.'],
 ['marine-outing','Shipwreck snorkeling',1,'Confirmed boat operator’s departure dock','Make a suitable guided in-water trip the main event and learn about the submerged Maritime Heritage Trail.','Confirm the specific reef or wreck, swimming requirements, weather policy and return trip.',1],
 ['jones-lagoon','Jones Lagoon paddle',1,'Confirmed paddling operator’s launch','Explore the mangrove and lagoon landscape from the water if conditions and your group’s experience suit it.','Confirm launch, route, gear, water conditions and return arrangements.',2],
]);
park('blca',[
 ['south-rim','South Rim overlooks',1,'South Rim Visitor Center','Follow the South Rim overlooks for several perspectives on the narrow gorge, adding a short rim walk if open.','Check South Rim road, overlook and facility status.'],
 ['north-rim','North Rim viewpoints',1,'North Rim Ranger Station area','Choose the quieter, separately approached rim for views back across the gorge.','Confirm seasonal road and surface conditions. Allow separate travel time between the rims.',1],
 ['south-rim-short','Gunnison Point and a short rim walk',1,'South Rim Visitor Center, when reachable','Spend time at the visitor-center overlook and choose a short rim walk if conditions allow. This is a focused choice when you have limited time or prefer a single view to the full rim drive.','Check current South Rim road and trail access before choosing this approach.','planyourvisit/placestogo.htm'],
]);
park('brca',[
 ['amphitheater','Bryce Amphitheater from the rim',1,'Bryce Canyon Visitor Center','See the hoodoo amphitheater from several overlooks and choose a comfortable piece of the Rim Trail.','Check lookout, shuttle and Rim Trail conditions.'],
 ['hoodoo-loop','Down among the hoodoos',1,'Sunrise Point or Sunset Point','Make the Queen’s Garden and Navajo trails your focus, with time left to see the amphitheater from above.','Check which branches are open and choose a route suited to ice, heat and your group.',1],
]);
park('cany',[
 ['island-in-sky','Island in the Sky overlooks',1,'Island in the Sky Visitor Center','Explore the paved mesa-top drive for broad views of river-carved canyons and short overlook walks.','Check heat, exposed edges and road status.'],
 ['needles','Hike among the Needles',2,'The Needles Visitor Center','Use the separate Needles approach for sandstone spires. Spend one day orienting and one on a hike matched to the group.','Allow a separate approach from Island in the Sky. Check trail length, heat and road surfaces.',1],
]);
park('care',[
 ['fruita','Fruita and the developed corridor',1,'Capitol Reef National Park Visitor Center','Spend time in the historic orchard district and around the cliffs and roadside stops of the developed corridor.','Check Scenic Drive and orchard access for your dates.'],
 ['waterpocket','Waterpocket Fold country',2,'Capitol Reef visitor center for road advice','Spend a day in Fruita and a second in the Waterpocket District if road and vehicle conditions support it.','Verify the intended access road, recent storms and vehicle suitability with the park.',1],
 ['cathedral-valley','Cathedral Valley landscapes',1,'Capitol Reef visitor center for road advice','Use the available driving day for the northern district’s sandstone monoliths and wide desert setting.','Confirm the exact route, wash conditions, vehicle requirements and turnaround plan.',2],
]);
park('cave',[
 ['big-room','Big Room cavern visit',1,'Carlsbad Caverns Visitor Center','Concentrate on the immense Big Room. Choose the elevator approach if it suits your group and operating conditions.','Verify cavern entry reservations, elevator status and the last entry time.'],
 ['natural-entrance','Natural Entrance to the Big Room',1,'Natural Entrance above the visitor center','Enter on foot to experience the transition from desert light into the caverns, then explore the Big Room if time allows.','Confirm the entrance trail is open and that the descent and return plan suit your group.',1],
]);
park('chis',[
 ['santa-cruz','Santa Cruz Island and Cavern Point',1,'Scorpion Anchorage, Santa Cruz Island','Use a confirmed island day trip for a cliff-top walk and time around Scorpion Ranch.','Book and verify both boat legs. Check landing, trail, weather and water conditions.'],
 ['anacapa','Anacapa and Inspiration Point',1,'East Anacapa landing','Spend the shore time on the island plateau and the view along the island chain.','Confirm operator service, landing and stair access, nesting-related restrictions and return time.',1],
]);
park('chir',[
 ['massai-point','Bonita Canyon Drive and Massai Point',1,'Chiricahua Visitor Center','Drive up through the rock formations and choose short walks around Massai Point.','Check road status and the park’s guidance for long vehicles.','planyourvisit/hiking.htm'],
 ['echo-canyon','Echo Canyon among the rock towers',1,'Echo Canyon trailhead','Make a walk below the rim the main event. Choose how far to continue through the formations based on conditions.','Confirm trail access and carry water for the descent and climb back.','planyourvisit/hiking.htm'],
]);
park('cong',[
 ['boardwalk','Old-growth forest boardwalk',1,'Harry Hampton Visitor Center','Follow the boardwalk into the floodplain for large trees and a close view of the forest floor.','Check flooding, trail closures and insect conditions.'],
 ['cedar-creek','Cedar Creek by paddle',1,'Confirmed Cedar Creek launch','Explore the floodplain from the creek rather than from the boardwalk.','Check water levels, obstructions, equipment and the launch or retrieval plan.',1],
 ['bluff-trail','Bluff Trail and the upland pines',1,'Harry Hampton Visitor Center','Try the upland trail north of the visitor center for a different forest from the floodplain. Check whether this section is open when flooding affects the boardwalk or paddling.','Confirm the trail and the short boardwalk connection are open. Check heat and insect conditions.','planyourvisit/trail-information.htm'],
]);
park('crla',[
 ['rim-village','Rim Village and first lake views',1,'Rim Village','Spend the visit around a developed rim area with short walks and broad views into the caldera when visibility allows.','Check the approach road, snow, visibility and open services.',1],
 ['rim-drive','Crater Lake’s open rim viewpoints',2,'Steel Information Center for the road report','Use a fuller allowance to explore the open portions of the lake’s rim, changing the plan as road access allows.','Confirm which sections are open and whether detours are needed.'],
]);
park('cuva',[
 ['towpath','Canal Towpath walk or ride',1,'Boston Mill Visitor Center','Follow a manageable length of the Ohio & Erie Canal Towpath and stop to learn the history of the canal corridor.','Check trail interruptions and bike rules.'],
 ['scenic-railroad','The valley by scenic railroad',1,'Confirmed scenic railroad boarding station','Use a train trip to see the valley and add a short walk near the stations when the schedule fits.','Verify the operator’s schedule, exact departure station and return trip.',1],
]);
park('deva',[
 ['basin-and-badlands','Salt flats and badland viewpoints',1,'Furnace Creek Visitor Center','Combine Badwater Basin with a stop at Zabriskie Point for two very different desert landscapes.','Check heat and road closures. Keep low-elevation walking brief when conditions are hot.'],
 ['zabriskie','Zabriskie Point and a short desert walk',1,'Zabriskie Point parking area','Spend a focused visit looking across eroded badlands, then choose a short walk only in suitable conditions.','Check heat, daylight and trail access. No off-trail route is assumed.',1],
]);
park('drto',[
 ['fort-jefferson','Fort Jefferson on Garden Key',1,'Garden Key arrival area','Use your shore time to explore the fort, historic harbor and island setting.','Confirm your outbound and return boat or plane, services and what you need to bring.'],
 ['fort-and-reef','Fort Jefferson and nearshore snorkeling',1,'Garden Key arrival area','Split a suitable landing day between the fort and nearshore water time if weather, swimming ability and the return time permit.','Verify which water areas are open, gear needs and your actual time on the island.',1],
]);
park('ever',[
 ['royal-palm','Anhinga Trail and the freshwater glades',1,'Royal Palm visitor area','Walk the Anhinga Trail for a close look at freshwater habitat. Allow time to stop and watch for wildlife.','Check trail access and sun exposure. Give all wildlife space.'],
 ['shark-valley','Shark Valley loop',1,'Shark Valley Visitor Center','Choose a tram ride or suitable bike outing through the sawgrass landscape.','Check tram reservations, bike availability, parking and heat.',1],
 ['flamingo','Flamingo and Florida Bay',2,'Ernest F. Coe Visitor Center, then Flamingo','Allow a separate day for the drive and shoulder-season or morning coastal exploration around Flamingo. Keep the freshwater stops on another day.','Check Flamingo road access, insects, marine conditions and operator schedules if taking a boat.',2],
]);
park('jeff',[
 ['arch-tram','Arch tram and riverfront',1,'Gateway Arch Visitor Center','Pair the tram to the top with the museum below and a walk on the riverfront grounds.','Check ticket timing, security and tram accessibility.'],
 ['old-courthouse','Old Courthouse and the Arch grounds',1,'Old Courthouse','Focus on the historic courthouse and the view of the Gateway Arch from the grounds.','Check courthouse hours, exhibit access and the walking route between the sites.',1],
]);
park('glac',[
 ['logan-pass','Going-to-the-Sun Road and Logan Pass',1,'Apgar or St. Mary Visitor Center, depending on direction','Use the open transmountain road to see the change from lake forest to alpine country, leaving time for Logan Pass if reachable.','Check road opening, vehicle limits, access requirements and shuttle availability.'],
 ['apgar','Lake McDonald at Apgar',1,'Apgar Visitor Center','Take a lower-elevation day along the lake and nearby forest paths.','Check West Glacier access, seasonal services and any shoreline or boating rules.',1],
 ['two-medicine','Two Medicine lakeshore',1,'Two Medicine developed area, when its road is open','Make a separate day on the park’s east side for mountain and lakeshore views. Choose a walk or linger near the water according to conditions.','Check the Two Medicine approach, road work, parking, and any services you plan to use.','planyourvisit/placestogo.htm'],
]);
park('grca',[
 ['south-rim','South Rim highlights',1,'Grand Canyon Visitor Center, South Rim','Start with Mather Point and the Rim Trail. Add the Historic District if walking or shuttle time allows.','Check South Rim shuttles, parking and which overlooks are accessible.','planyourvisit/placestogo.htm'],
 ['south-rim-two-days','A longer South Rim visit',2,'Grand Canyon Visitor Center, South Rim','Walk a longer stretch of rim on the first day. Spend the second on Desert View Drive and its overlooks.','Check shuttle operations, Desert View road and facility status, and winter walking conditions.','planyourvisit/desert-view-drive.htm'],
 ['north-rim','A day on the North Rim',1,'North Rim visitor area via the north approach, when open','Plan a separate trip to the opposite rim for a different view of the canyon, using whichever overlooks the park has open.','Check the current North Rim notice for fire recovery, seasonal road access, water and facility limits. Allow the separate drive to this rim.','/grca/northrimstatus.htm'],
 ['desert-view-day','Desert View overlooks',1,'Desert View or the open east end of the South Rim drive','Give the east end of the South Rim its own day, with stops for Colorado River views and time to explore the Desert View area. This is a practical option when you prefer a scenic drive to a longer rim walk.','Verify which viewpoints, parking areas and Watchtower services are open.','planyourvisit/desert-view-drive.htm'],
]);
park('grte',[
 ['jenny-lake','Jenny Lake and mountain views',1,'Jenny Lake area','Explore the lake shore and choose a walk with views into the Tetons. Add a boat crossing only if it fits your time.','Check trail conditions, boat schedules and parking.'],
 ['scenic-wildlife','Scenic drives and wildlife watching',2,'Craig Thomas Discovery & Visitor Center','Use two mornings or evenings at different viewpoints and riverside areas to see the range and look for wildlife without rushing.','Check roads and viewing rules. Wildlife sightings are variable.',1],
 ['colter-bay','Colter Bay and Jackson Lake',1,'Colter Bay Visitor Center','Set aside a quieter-paced lakeshore day on Jackson Lake, with time to look across the water toward the Tetons.','Check the northern approach, shoreside trails and seasonal services. Confirm any boat trip separately.','planyourvisit/cbvc.htm'],
]);
park('grba',[
 ['lehman-caves','Lehman Caves tour',1,'Lehman Caves Visitor Center','Give the guided cavern tour and nearby surface stops their own day.','Verify which tours are operating, ticket availability and group requirements.'],
 ['wheeler-peak','Wheeler Peak drive and bristlecones',1,'Lehman Caves Visitor Center for road conditions','Use the scenic drive and choose a suitable high-elevation walk to see the mountain environment.','Check road limits, snow, altitude and trail access.',1],
 ['baker-creek','Baker Creek trail day',1,'An open trailhead on Baker Creek Road','Choose a suitable walk near Baker Creek when you want to spend the day above ground. Use the trail guide to set a distance for your group.','Check the gravel approach and seasonal conditions and bring the water you need.','planyourvisit/hiking-information.htm'],
]);
park('grsa',[
 ['dune-field','Dune walking and sand sledding',1,'Dunes Parking Area','Spend the early or late part of the day exploring the dunefield and try sand sledding if conditions are suitable.','Check sand temperature, storms and equipment.'],
 ['creek-and-night','Medano Creek and a dark-sky evening',2,'Great Sand Dunes Visitor Center','Leave room for the creek when it is flowing and for a separate evening in the dunes landscape.','Check creek conditions, weather and darkness. Confirm your post-dark return plan.',1],
 ['montville','Montville Nature Trail and foothills',1,'Montville trailhead','Spend part of the day walking in the foothills for views back toward the dunes. Pair it with the visitor center when the sand or the weather makes a dune outing less suitable.','Confirm trail access, weather and heat conditions.','planyourvisit/hiking.htm'],
]);
park('grsm',[
 ['ridge-and-dome','Newfound Gap and Kuwohi',1,'Sugarlands Visitor Center','Follow the high ridge when accessible and see the range from two different high-country viewpoints.','Check seasonal road status, weather and trail access.'],
 ['oconaluftee','Oconaluftee history and valley wildlife',1,'Oconaluftee Visitor Center','Explore the historic farm setting, find a short valley walk and watch for wildlife from a safe distance.','Check facility and road access. Allow time to get there from a different district.',1],
 ['deep-creek','Deep Creek waterfalls',1,'Deep Creek trailhead','Choose a trail distance that lets you spend time at the streams and waterfalls in this separate park area.','Check weather, trail conditions and parking.',2],
 ['cades-cove','Cades Cove history and wildlife',1,'Cades Cove Loop Road entrance near Townsend','Spend a day in the valley, stopping at historic buildings and watching the fields from designated pullouts. This outing trades a summit forecast for a low-country scenic loop.','Check loop access, vehicle-free dates and delays. Give wildlife space.','planyourvisit/cadescove.htm'],
]);
park('gumo',[
 ['pine-springs','Pine Springs foothills',1,'Pine Springs Visitor Center','Pick a foothills trail and take in the limestone range without committing to a summit.','Check heat, water and trail difficulty.',1],
 ['mckittrick','McKittrick Canyon',1,'McKittrick Canyon trailhead','Focus on the canyon and choose an out-and-back that fits your group and gate hours.','Confirm the separate approach, gate hours, heat and weather.'],
 ['frijole-ranch','Frijole Ranch and desert spring walks',1,'Frijole Ranch trailhead','Explore the ranch setting and choose one of the shorter trails toward the desert springs. Leave time to enjoy the change in vegetation near water.','Check ranch access, trail difficulty, heat and water supplies.','planyourvisit/hiking.htm'],
]);
park('hosp',[
 ['bathhouse-row','Bathhouse Row and Fordyce',1,'Fordyce Bathhouse Visitor Center and Museum','Walk Bathhouse Row and explore the historic interiors to see how the springs shaped the city.','Check museum hours and accessibility.'],
 ['thermal-springs','Thermal springs and hillside paths',1,'Fordyce Bathhouse Visitor Center and Museum','Look for the spring displays and choose a nearby hillside walk for a different side of the park.','Check where water access is permitted. Verify separately if you want to book a bath.',1],
]);
park('indu',[
 ['west-beach','West Beach dunes and lake shore',1,'West Beach visitor area','Combine a look at Lake Michigan with the Dune Succession Trail if the conditions fit.','Check beach conditions, parking, fees and stair difficulty.',1],
 ['miller-woods','Miller Woods habitats',1,'Paul H. Douglas Center area','Explore a forest and wetland route and go farther toward the lake only if it fits your day.','Check trail and facility access, and confirm your planned turnaround.',2],
]);
park('isro',[
 ['rock-harbor','Rock Harbor and Scoville Point',2,'Rock Harbor Visitor Center','After arrival, use your island time to explore Rock Harbor and take a shoreline walk out toward Scoville Point.','Plan ferry or seaplane trips separately. Confirm return availability and island services.'],
 ['greenstone','Greenstone Ridge and Mount Franklin',3,'Rock Harbor Visitor Center','Allow time for an inland hike and a separate shorter shore outing so the trip can adapt to weather.','Confirm trail distance, seasonal access, gear, lodging or campground plans and return transport.',1],
]);
park('jotr',[
 ['central-joshua-tree','Skull Rock and Keys View',1,'Joshua Tree Visitor Center, west approach','Pair a close look at rock formations and Joshua trees with a broad view of the surrounding desert.','Check road restrictions, heat and exposure.'],
 ['black-rock','Black Rock Canyon walks',1,'Black Rock Canyon developed area','Choose a shorter trail from the northwestern park area to see a different set of hills and Joshua trees.','Confirm the separate approach, trail access and heat conditions.',2],
]);
park('kica',[
 ['grant-grove','Grant Grove sequoias',1,'Kings Canyon Visitor Center at Grant Grove','Take a focused grove walk for the General Grant Tree and time in the surrounding giant sequoia forest.','Check grove trail and road status, including winter conditions.'],
 ['cedar-grove','From Grant Grove to Cedar Grove',2,'Grant Grove, then Cedar Grove on the open approach','Split the sequoia grove and the canyon floor into separate days for time to explore both.','Check seasonal canyon access and the condition of the connecting road before counting on Cedar Grove.',1],
]);
park('lavo',[
 ['thermal-areas','Thermal features and lakeside stops',1,'Kohm Yah-mah-nee Visitor Center','See Sulphur Works and add Bumpass Hell if that trail is open and suits your group.','Check the seasonal highway and trail closures. Stay on designated routes.'],
 ['manzanita','Manzanita Lake and mountain reflections',1,'Loomis Museum area','Make the lake shore and nearby forest a lower-effort outing with views toward Lassen Peak.','Check northwest entrance access, weather and trails.',1],
 ['lassen-peak','Lassen Peak on foot',1,'Lassen Peak trailhead','Use a full day for a high-elevation hike if everyone is prepared. Keep a low-elevation outing in reserve.','Check the road and trail, snow, storms and altitude before attempting it.',2],
 ['sulphur-works','Sulphur Works and the southwest visitor area',1,'Kohm Yah-mah-nee Visitor Center','Focus on the roadside hydrothermal features at Sulphur Works and the southwest visitor area when a longer thermal trail is unavailable.','Verify the road, visitor center and Sulphur Works access. Stay on designated paths.'],
]);
park('maca',[
 ['cave-tour','A guided Mammoth Cave tour',1,'Mammoth Cave Visitor Center','Build the visit around one cave tour selected for distance, steps and what you want to see.','Confirm tour availability, accessibility, entry requirements and arrival time.'],
 ['river-and-cave','Cavern and river country',2,'Mammoth Cave Visitor Center','Use one day for a cave tour and the other for a surface trail or an independently arranged river outing.','Confirm separate cave tickets, water conditions, launch access and retrieval.',1],
]);
park('meve',[
 ['cliff-palace','Cliff Palace and mesa overlooks',1,'Mesa Verde Visitor and Research Center, then Chapin Mesa','Build the day around a Cliff Palace tour if available. Include time for the drives between the park entrance and the mesa.','Check tour dates, tickets, ladders, exposure and the exact meeting point.'],
 ['mesa-top','Mesa Top Loop and viewpoints',1,'Mesa Top Loop on Chapin Mesa','Choose the surface sites and cliff-dwelling viewpoints for a visit that can work without a cliff-dwelling tour.','Check the loop road, viewpoint and trail closures and allow travel time on the mesa.',1],
]);
park('mora',[
 ['paradise','Paradise meadows and mountain views',1,'Henry M. Jackson Memorial Visitor Center at Paradise','Choose a meadow or viewpoint walk suited to conditions and spend time looking toward the snowfields.','Check road opening, snow, weather and parking.'],
 ['sunrise','Sunrise alpine views',1,'Sunrise Visitor Center','Plan a separate trip to the northeast approach for broad alpine views and a suitable high-country walk.','Check seasonal access, entry rules and exposed trail conditions.',1],
 ['longmire','Longmire forests and history',1,'Longmire Museum','Spend the day among forest trails and the historic visitor area at lower elevation.','Check road conditions and which trails and services are open.',2],
]);
park('neri',[
 ['canyon-rim','Canyon Rim and the gorge bridge',1,'Canyon Rim Visitor Center','Take in the bridge and the gorge from the rim and add a nearby walk if time allows.','Check viewpoint and walkway access.'],
 ['grandview-and-falls','Grandview and Sandstone Falls',2,'Grandview visitor area, then Sandstone’s separate approach','Spend separate days looking into the gorge from Grandview and seeing the river at Sandstone Falls.','Check each approach and parking location. Avoid assuming a direct route along the river.',1],
]);
park('noca',[
 ['highway-overlooks','North Cascades Highway and lake overlooks',1,'North Cascades Visitor Center near Newhalem','Use the open highway to see the valley and reservoirs, with short stops rather than a remote backcountry commitment.','Check state highway and overlook closures, smoke and weather.'],
 ['stehekin','Stehekin Valley at lake pace',2,'Stehekin Landing area','Explore the valley from Stehekin, allowing time after arrival for local trips and the return connection.','Verify the ferry or other access, overnight arrangements and valley transport. Budget travel separately.',1],
]);

park('olym',[
 ['hoh-rain-forest','Hoh Rain Forest loops',1,'Hoh Rain Forest Visitor Center','Spend the day among mossy trees and the river floodplain. Start with Hall of Mosses and choose another short forest walk if time allows.','Check the Hoh approach road and which trails or facilities are open.'],
 ['ridge','Hurricane Ridge mountain views',1,'Hurricane Ridge visitor area','Use an open weather window for Olympic Mountain views and a ridge walk that fits your group.','Check seasonal access, capacity, weather and open facilities.',1],
 ['forest-and-coast','Rain forest and Rialto Beach',2,'Hoh Rain Forest Visitor Center and Rialto Beach’s separate approach','Spend one day in the rain forest and the second walking the coast at Rialto Beach.','Confirm both road approaches and check tides before planning shoreline travel.',2],
 ['lake-crescent','Lake Crescent and a forest walk',1,'Lake Crescent lodge area or the Storm King trailhead area','Spend a day on the wooded shore of Lake Crescent. Choose a short shoreline outing or a walk to Marymere Falls if the trail fits your group.','Check the US 101 approach, parking and the trail status. Confirm seasonal services.','planyourvisit/visiting-lake-crescent.htm'],
]);
park('pefo',[
 ['painted-desert','Painted Desert overlooks',1,'Painted Desert Visitor Center','Make the scenic drive and the layered desert overlooks the heart of the day.','Check road access, posted gate hours and heat.'],
 ['blue-mesa-and-forest','Blue Mesa and Crystal Forest',1,'Blue Mesa turnout, then Crystal Forest','Pair a walk among the sculpted blue badlands with petrified wood in Crystal Forest.','Allow time to reach each trailhead and check heat and footing on Blue Mesa.',1],
]);
park('pinn',[
 ['talus-caves','Talus caves and rock formations',1,'The trailhead for the specific open cave','Choose Bear Gulch or Balconies based on access and your group. Fit a short surrounding trail into the same day if conditions allow.','Verify which cave sections are open, what lighting is needed, and the correct entrance side.'],
 ['condor-country','Rocky spires and condor country',1,'The trailhead for your chosen rock-spire route','Choose a trail or viewpoint for the rock formations and leave time to scan the sky.','Check steep or exposed sections, heat and water. Condor sightings vary.',1],
 ['west-side-spires','West-side spires and condor watching',1,'West Pinnacles Visitor Contact Station','Use the western approach for rocky scenery and time to look for condors without making a cave opening the centerpiece. Choose a walk based on heat and available parking.','Confirm West Pinnacles hours and road limits. The east and west entrances have no connecting road.','learn/nature/condor.htm'],
]);
park('redw',[
 ['lady-bird','Lady Bird Johnson Grove',1,'Lady Bird Johnson Grove trailhead','Spend an unhurried part of the day in the upland redwood forest.','Confirm the approach road and parking suitability for your vehicle.'],
 ['prairie-creek','Fern Canyon and the coastal redwoods',1,'Confirmed Fern Canyon or Gold Bluffs Beach approach','Focus the day on the fern-lined canyon and the surrounding coast and forest.','Check permit rules, creek crossings, water levels and vehicle limits.',1],
 ['stout-grove','Stout Grove and the northern redwoods',1,'Stout Grove trailhead, using the open approach','Walk among the large trees along the Smith River and add time for a nearby stop if it fits.','Check road and bridge access and whether your vehicle can use the approach.',2],
]);
park('romo',[
 ['bear-lake','Bear Lake corridor walks',1,'Bear Lake trailhead or the park’s designated shuttle stop','Choose a lake walk or an extended hike with time for the mountain scenery.','Check whether the corridor needs timed entry, parking or a shuttle and whether trails are clear.',1],
 ['trail-ridge','Trail Ridge Road alpine day',1,'Beaver Meadows or Kawuneeche Visitor Center, depending on direction','Spend the day crossing or exploring the open part of Trail Ridge Road and stopping at alpine overlooks.','Verify the seasonal road status, weather and entry rules.'],
 ['moraine-park','Moraine Park and the lower meadows',1,'Beaver Meadows Visitor Center, then the Bear Lake Road corridor','Spend the day in the valley landscape, stopping for meadow views and adding a low-elevation walk that fits the weather and your group.','Confirm corridor access and timed-entry rules. Watch for wildlife from permitted stops.','planyourvisit/exploring-the-bear-lake-road-corridor.htm'],
]);
park('sagu',[
 ['west-district','Tucson Mountain District',1,'Red Hills Visitor Center','Choose a scenic drive and a short walk through dense saguaros on the west side.','Check road surfaces, heat and suitable vehicles.'],
 ['east-district','Rincon Mountain District',1,'Rincon Mountain Visitor Center','Explore the east district’s cactus forest and foothills instead of crossing town to the west side.','Check the loop road, trail access and heat.',1],
]);
park('sequ',[
 ['giant-forest','Giant Forest and General Sherman',1,'Giant Forest Museum area','Make the large sequoias and paths of Giant Forest the focus of a day, with time to reach the General Sherman Tree area.','Check road restrictions, parking, shuttles, snow or reported closures.'],
 ['mineral-king','Mineral King alpine valley',2,'Mineral King, via its separate approach when suitable','Allow time for the slow approach and a day devoted to the high valley and a suitable hike.','Verify seasonal road access, vehicle suitability, supplies and overnight plans.',1],
]);
park('shen',[
 ['skyline-drive','Skyline Drive and Big Meadows',1,'Harry F. Byrd Sr. Visitor Center','Use short walks and selected overlooks around Big Meadows to experience the Blue Ridge at a relaxed pace.','Check road status, fog and facility hours.'],
 ['old-rag','Hike Old Rag',1,'Old Rag trailhead on the separate approach','Set aside a day for the strenuous circuit if your group is ready for scrambling and exposure.','Check the current ticket rules, weather and route difficulty before committing.',2],
]);
park('thro',[
 ['south-unit','South Unit scenic drive and wildlife',1,'South Unit Visitor Center in Medora','Visit badland viewpoints and make room to stop for wildlife at a safe distance.','Check open road sections and viewing guidance.'],
 ['north-unit','North Unit badlands',1,'North Unit Visitor Center','Take the separate drive into the North Unit and choose a suitable walk or overlook.','Check road status and allow the separate drive from Medora.',1],
]);
park('voya',[
 ['rainy-lake','Rainy Lake by boat',1,'Rainy Lake Visitor Center area','Explore the lake and its islands on a boat outing chosen for the weather and water conditions.','Confirm the operator, launch, bookings and return trip.'],
 ['kabetogama-paddle','Kabetogama or Ash River by canoe',2,'Kabetogama Lake or Ash River Visitor Center, whichever serves the launch','Choose one launch area and leave a spare day for a shorter paddle or change of plan if wind limits access.','Confirm equipment, route, life jacket requirements and water conditions.',1],
 ['blind-ash','Blind Ash Bay from Ash River',1,'Blind Ash Bay Trail near Ash River Visitor Center','Walk through the forest toward lake and bay views. This gives you a land-based day in the park if wind limits boat plans.','Check the Ash River approach, trail conditions and daylight for your turnaround.','planyourvisit/hiking-trails.htm'],
]);
park('whsa',[
 ['scenic-drive','White Sands scenic drive',1,'White Sands Visitor Center','Drive into the gypsum dunefield and choose short stops to see the landscape at different viewpoints.','Check park alerts for road closures and weather.'],
 ['dune-walk','Dune walking and sand sledding',1,'A designated dune-use area along Dunes Drive','Set aside time on the sand for a suitable walk or sledding, with enough daylight to return to the car.','Check heat, wind, navigation and closure notices before walking away from the road.',1],
]);
park('wica',[
 ['cave-tour','Ranger-led Wind Cave tour',1,'Wind Cave Visitor Center','Build the day around a cave tour that suits the group’s pace, stairs and interests.','Confirm tour and elevator availability, tickets and meeting time.'],
 ['prairie','Prairie trails and surface wildlife',1,'Wind Cave Visitor Center for the right trailhead','Explore the surface grasslands and make time to watch for wildlife from a safe distance.','Check weather and trail access, and keep distance from bison.',1],
]);
park('yell',[
 ['geyser-country','Old Faithful and geyser country',2,'Old Faithful Visitor Education Center','Spend time at Old Faithful and the Upper Geyser Basin. Use the other day for Grand Prismatic Spring and nearby boardwalks if accessible.','Check entrance roads, boardwalk closures and current geyser information. Allow time between basins.'],
 ['canyon','Grand Canyon of the Yellowstone',1,'Canyon Visitor Education Center','Choose viewpoints on the open rims to see the canyon and waterfalls from different angles.','Check rim road and trail closures and allow time for parking.',2],
 ['lamar','Lamar Valley wildlife watching',1,'Tower Junction or the northeast approach, depending on road status','Give yourself time at overlooks and pullouts to watch the valley without rushing from one sighting to the next.','Verify the approach and wildlife distances. Keep stops on designated pullouts.',3],
 ['mammoth-terraces','Mammoth Hot Springs terraces',1,'Mammoth Hot Springs and the Albright Visitor Center area','Give the terraces and historic district a day of their own. Choose the open boardwalk sections and take time to notice how different these features are from the geyser basins.','Check the approach road, terrace boardwalks, ice and wildlife guidance.','planyourvisit/explore-mammoth.htm'],
]);
park('yose',[
 ['valley','Yosemite Valley highlights',2,'Yosemite Valley Welcome Center','Use one day around the valley’s meadows and waterfalls and another for a longer walk or more viewpoints.','Check entry rules, parking, shuttles, trails and seasonal water flow.'],
 ['glacier-and-grove','Glacier Point and Mariposa Grove',2,'Glacier Point on one day and the Mariposa Grove approach on another','Separate the high viewpoint and the giant sequoia grove so each gets enough time.','Check the seasonal road, shuttle and trail access before relying on this combination.',1],
 ['tuolumne','Tuolumne Meadows high country',1,'Tuolumne Meadows area via the open Tioga Road','Spend a day in the granite-and-meadow landscape with a short walk matched to elevation and weather.','Confirm Tioga Road is open and check high-country weather and services.',3],
 ['valley-in-a-day','One day on the Yosemite Valley floor',1,'Yosemite Valley Welcome Center','Focus on the valley floor. Pick a meadow viewpoint and a short walk near Yosemite Falls, with time to pause for cliff views. This works as a shorter visit when high-country roads are unavailable.','Check valley entry rules, road and parking access, shuttle service and seasonal water flow.','planyourvisit/yv.htm'],
]);
park('zion',[
 ['canyon-shuttle','Zion Canyon shuttle and riverside walks',1,'Zion Canyon Visitor Center','Ride into the main canyon when the shuttle operates. Choose an open trail and spend time among the canyon walls.','Check the current shuttle schedule, last shuttle and trail access.','planyourvisit/zion-canyon-shuttle-system.htm'],
 ['narrows','The Narrows from the bottom up',1,'Temple of Sinawava','Set aside the day for a river walk if conditions and group experience support it. Turn around with enough time for the return.','Check flash-flood risk, river flow, water advisories and equipment needs.',1],
 ['kolob','Kolob Canyons viewpoints',1,'Kolob Canyons Visitor Center','Use the separate northwest entrance for the red-rock canyons and a short viewpoint walk.','Check the Kolob road and trails and allow the separate approach.',2],
 ['parus-trail','Pa’rus Trail and the lower canyon',1,'Zion Canyon Visitor Center','Follow the paved Pa’rus Trail beside the Virgin River for views of the Watchman. It gives you a lower-canyon outing without taking the shuttle farther into the canyon or entering the river.','Check trail conditions, heat and shade. Confirm the current rules for bikes and pets if relevant.','planyourvisit/zion-canyon-trail-descriptions.htm'],
]);
park('dena',[
 ['park-road','Denali Park Road by bus',1,'Denali Bus Depot or your confirmed bus meeting point','Give the bus excursion most of the day and use current route options to decide how far into the park to go.','Check how far buses can travel, reservations and weather.'],
 ['kennels','Kennels and entrance-area walks',1,'Denali Visitor Center','Explore the entrance area and include the sled dog kennels if the visit arrangements fit.','Confirm kennels access, transport and any demonstration hours.',1],
]);
park('gaar',[
 ['arrigetch','Arrigetch backcountry',7,'Landing or drop-off agreed with a qualified operator','Make the wilderness trip the purpose of the visit and allow multiple field days for terrain and weather.','Build an independent route, risk and pickup plan. Confirm permits, air access and emergency arrangements.'],
 ['wild-river','Wild river trip',7,'Put-in confirmed with your river operator','Allow a multi-day river outing with a route and timing decided separately from the road trip.','Confirm river experience, water levels, equipment, air or ground pickup and contingency days.',1],
]);
park('glba',[
 ['day-boat','Glacier Bay day boat',1,'Bartlett Cove dock, per your operator','Set aside a day for a boat trip farther into the bay to see glaciers, shorelines and wildlife.','Verify the actual boarding point, timetable, weather policy and return.'],
 ['bartlett-cove','Bartlett Cove forest and shore',1,'Glacier Bay National Park Visitor Center at Bartlett Cove','Stay near the cove for forest and shoreline walks and visitor programs when available.','Confirm travel to Bartlett Cove, local opening hours and bear guidance.',1],
]);
park('katm',[
 ['brooks-camp','Brooks Camp bear viewing',2,'Brooks Camp Visitor Center','Give yourself time for orientation and bear viewing around Brooks Camp, with flexibility for weather and movement around the site.','Confirm the actual access leg, lodging or campground, opening rules and bear safety.'],
 ['ten-thousand-smokes','Valley of Ten Thousand Smokes',1,'Brooks Camp, per the confirmed outing','Use a full day for the volcanic valley if a suitable trip is operating.','Check the operator, weather, walking requirements, available seats and return logistics.',1],
]);
park('kefj',[
 ['exit-glacier','Exit Glacier and its approaches',1,'Exit Glacier Nature Center','Choose a short walk in the glacier valley and look for changes in the landscape left by retreating ice.','Check road and trail access and any seasonal limits.'],
 ['coastal-fjords','Coastal fjords by boat',1,'Confirmed Seward harbor departure point','Give a boat outing the day for coastal mountains, fjords and marine wildlife.','Check operator, route, boarding time, sea conditions and weather policy.',1],
 ['harding-icefield','Harding Icefield Trail',1,'Exit Glacier trailhead','Plan for a full, strenuous day above the glacier valley when weather and trail conditions allow.','Verify snow, route conditions and the group’s capacity for a steep hike.',2],
]);
park('kova',[
 ['kobuk-dunes','Great Kobuk Sand Dunes',2,'Landing point agreed with the air operator','Plan an air-supported outing for time in the dunes and flexibility once on the ground.','Confirm the aircraft and landing plan, camp arrangements, weather and pickup.'],
 ['kobuk-river','Kobuk River float',5,'Put-in agreed with your float operator','Use multiple field days for a planned segment of the river with its own take-out and logistics.','Ask an operator about the required duration, river experience, weather and pickup.',1],
]);
park('lacl',[
 ['tanalian-falls','Tanalian Falls from Port Alsworth',1,'Port Alsworth trailhead','Take a day ashore to hike toward the falls if trail and weather conditions suit your group.','Confirm flights and local access, trail length, weather and bear guidance.'],
 ['twin-lakes','Twin Lakes and the cabin landscape',2,'Twin Lakes landing agreed with your operator','Allow time for the separate fly-in and for the lake and Proenneke cabin area if accessible.','Verify landing logistics, service and cabin access, emergency plan and pickup.',2],
]);
park('wrst',[
 ['kennecott','Kennecott Mill Town',1,'Kennecott Visitor Center','Focus on the mining town landscape and historic buildings, with a tour only if available.','Confirm the McCarthy approach, walking or shuttle connection and tour requirements.'],
 ['root-glacier','Kennecott and the Root Glacier area',2,'Kennecott Visitor Center','Keep a day for the mill town and a separate day for a suitable walk toward the glacier.','Consult qualified help before going onto ice. Confirm approach, weather and trail status.',1],
]);
park('hale',[
 ['summit-sunrise','Haleakalā summit sunrise',1,'Haleakalā summit district','Reserve the early part of the day for the summit and a short walk if cold, altitude and weather permit.','Verify the sunrise vehicle reservation rules, road status, warm layers and altitude.'],
 ['kipahulu','Kīpahulu’s coastal and forest trails',1,'Kīpahulu Visitor Center','Choose the separate coastal district for stream and forest scenery and a hike that suits the group.','Check the approach road, trail status, weather and water conditions.',2],
]);
park('havo',[
 ['kilauea-summit','Kīlauea summit and crater views',1,'Park entrance visitor information, then open summit overlooks','Visit the open summit overlooks and select a short walk among volcanic features.','Check closures, air quality and current volcanic conditions. No eruption viewing is assumed.'],
 ['chain-of-craters','Summit and Chain of Craters Road',2,'Park entrance visitor information for route status','Spend one day around the summit and another on the changing landscapes toward the coast.','Verify open road segments, weather, air quality and where water is available.',1],
 ['kahuku','Kahuku on a separate day',1,'Kahuku Unit entrance','Explore the separate unit’s landscapes at a pace suited to the available trails.','Verify days and hours of operation and the separate drive from Kīlauea.',2],
]);
park('npsa',[
 ['tutuila','Tutuila rainforest and coastal views',2,'National Park Visitor Center and Park Store for local advice','Choose suitable Tutuila viewpoints and a short rainforest or coastal hike. Leave time to reach separate trailheads.','Confirm village protocols, trail conditions and the transport needed for each stop.'],
 ['ofu','Ofu shore and coral habitat',3,'Ofu, after a confirmed island transfer','Allow a separate island visit for shore time and water activities only when conditions are appropriate.','Verify inter-island service, lodging, local access, water safety and the return connection.',1],
]);
park('viis',[
 ['trunk-bay','Trunk Bay snorkel and beach',1,'Trunk Bay developed area','Spend a day on the beach and try the snorkeling trail only in suitable water conditions.','Check surf, facilities, swimming ability and how you’ll get back to Cruz Bay.'],
 ['north-shore','Cinnamon Bay and the north shore',2,'Cinnamon Bay, with your return transport arranged','Use one day for Cinnamon Bay and an additional day for Hawksnest or another open shore outing.','Confirm ground transport, swimming conditions and local rules at each beach.',2],
]);

export const SIGNATURE_OUTINGS=catalog;
