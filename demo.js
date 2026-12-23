import {seedStructured} from './seed.js'
import {seedMarriage} from './marseed.js'
import {seedGovernance} from './govseed.js'
import {seedFinance} from './finseed.js'
import {seedOps} from './opsseed.js'
import {seedSpiritual} from './spiseed.js'
import {seedHealth} from './hseed.js'
import {seedFood} from './nseed.js'
import {seedCalendar} from './cseed.js'
import {seedHR} from './hrseed.js'
import {seedDocs} from './dseed.js'
import {seedSafety} from './sfseed.js'
import {seedLegal} from './lseed.js'
import {seedProjects} from './pseed.js'
import {seedExtended} from './xseed.js'
import {seedHospitality} from './qseed.js'
import {seedTravel} from './tseed.js'
import {seedCulture} from './useed.js'
import {seedCare} from './wseed.js'
import {seedBirth} from './bseed.js'
import {seedProperty} from './zseed.js'
import {seedNewMembers} from './famseed.js'
// Fictional household. Runs entirely in memory, independent of local profiles.
const stories=`Every voice at Sunday council|Even the youngest can put an item on the agenda. We added a quiet vote after Tobi asked to write her ideas down.
A home with room at the table|We want the children to know their cousins and feel comfortable asking for help. Leave one Sunday free each month.
Generosity without pressure|Offer time before money. The children chose to pack pantry boxes this term.
Our family greeting|Grandma recorded the Yoruba greeting the cousins use when they arrive. Amara added the translation.
Phones away at dinner|Leave phones in the hall basket until the dishes are done. The adult on call keeps theirs nearby.
Rotating council chair|Kemi chairs the first meeting each month. Amara hosts the short Sunday check-in.
Saturday jobs chart|Tobi sorts recycling. Amara waters the herbs. Mum and Dad alternate the shopping run.
Replacing the second car|We voted to keep the hatchback another year and put the difference toward the kitchen.
Reunion planning council|Grandma asked for a quiet room. We chose the garden venue and gave Dami the guest list.
Fund the reading corner|Set aside $40 a month for books. Amara will bring a list to the library sale.
What changed after the move|The shorter school run gave us two evenings back. We are still overbooking Saturdays.
How we handle disagreements|No interruptions, no raised voices. Anyone can ask to pause and come back after a walk.
Our five-year home plan|Finish the kitchen, build a six-month reserve and record Grandma’s recipes with the children.
Year-end council summary|The move and kitchen are behind us. Next up are school costs and a visit with the cousins.

Protect one evening a week|We keep saying we will go out when things calm down. Thursday after bedtime is ours even when we stay in.
Listening after work|We both need a few minutes to settle before talking through the school messages. Try a walk first.
Sunday tea on the porch|Kemi needs a quieter morning. Dami will take the early Saturday swim run.
Anniversary at the old bookshop|Found a copy of the novel we shared on our first train ride. Kept the receipt as a bookmark.
Jazz in the garden|Two lawn tickets, $48. Auntie Bisi offered to stay with the kids. Take the picnic blanket.
The question I forgot to ask|I jumped straight to solving the timetable. Ask what felt hardest about this week.
The Sunday rota|We both thought the other person had called Grandma. Put one name beside each visit.
Listening session|We agreed to take turns summarising what we heard. Try it before next week’s conversation.
Visiting both sides of the family|Alternate the big holidays. Allow a day at home before school starts.
Small things that land well|Dami loves an unhurried breakfast. Kemi notices when somebody handles the evening cleanup.
Time to reconnect|We agreed to ask before planning a full weekend and make space for quiet time.
Thank you for the early train|You left before six to pick up Mum so I could be at Amara’s concert. I noticed.
A weekend by the lake|Two nights at the cabin. Bring the journal, leave work laptops behind and take the long trail.
Our Thursday walk|Twenty minutes after dinner. If it rains, tea and a puzzle instead.
Our year together|The porch conversations lasted longer than expected. We want to keep the habit even when term starts.

Two salaries and a design commission|Kemi’s freelance payment went straight into the kitchen fund. Keep it outside the regular monthly budget.
Our first zero-based plan|Separated fixed bills from flexible spending and gave the children a small outing allowance.
Unexpected plumbing call|The $185 repair came out of home maintenance. Kept the receipt with the sink warranty.
Shared account transfers|Both transfers now land before the mortgage payment. Review the split after the next pay change.
A separate travel pot|Moved the picnic sale proceeds into the reunion travel account.
Quarterly statement check|Matched deposits to both brokerage statements. One transfer appeared on the next statement.
Last hatchback payment|The final $285 cleared. Redirect next month’s amount to the emergency fund.
Three months of essentials|Reserve reached $12,600. We agreed to keep a separate buffer for repairs.
Kitchen savings target|Our ceiling is $8,400 including fitting. No new appliances unless the old ones fail.
Cancel the unused sports package|Saved $19 each month. Keep the children's audiobook subscription.
Tax folder handoff|Sent both income summaries and the donation receipts to our preparer.
Compare the home renewal|The new quote includes the extension. Ask about the changed deductible.
Home equity snapshot|Used the latest valuation and mortgage statement. Left personal keepsakes out of the total.
Workplace contributions|Both year-end statements arrived. Added a reminder for the next benefits window.
Grandma’s ride fund|The siblings each put in $60 for rides and errands. Bisi keeps the receipts.
Approve the cabinet quote|Both agreed to $4,900 for cabinets. Fitting and counters remain separate.
Saturday food pantry|The children chose rice and beans for our $75 grocery donation.
Annual spending notes|Travel came in under plan. Home repairs exceeded the envelope after the pipe leak.

Who empties the dishwasher?|Amara takes mornings and Tobi puts away cutlery after school.
A fairer Saturday|Dami takes the market and Kemi handles the beds. Switch next Saturday.
Upstairs deep clean|Move the guest room to Friday before Grandma arrives.
School uniform reset|Wash sports kit after practice instead of waiting for Sunday.
The seven o’clock launch|Bags by the door, lunches packed, water bottles filled. Tobi checks the list.
Market run with Grandma|Buy plantains at different stages of ripeness and one sack of rice.
Last box of detergent|Two refills left. Add one to the next bulk order.
Bin night changed|The new collection is Wednesday. Move the kitchen reminder to Tuesday.
Electricity meter comparison|The dryer was running twice on most weekends. Test the outdoor line in summer.
Friday help with the house|Agreed with Rosa to start downstairs while the children are at school.
Mika’s plumbing service|The plumber who fixed the sink also services the outdoor tap. Ask for a written estimate.
New vacuum belt|Spent $23 on the part and kept the old machine.
Closing up for a trip|Check windows and bins, leave keys with Bisi and water the herbs.
Repeating filter change|Put a three-month reminder beside the utility meter reading.
The spring maintenance weekend|Split the garage, garden and guest room across two mornings.

Our Maple Street home|Three bedrooms, a small garden and a downstairs room Grandma can use.
Family garden plot|Bisi and Dami walked the boundary with the surveyor and saved the sketch.
Blue hatchback log|The odometer crossed 62,000 miles. Replaced the rear tyres together.
Kitchen appliance inventory|Recorded the oven model and where we stored the spare rack.
Grandpa’s camera|Amara photographed the case and lenses for the household inventory.
Closing packet indexed|The deed and settlement paperwork are in the blue home folder.
Maple Street valuation|Updated the estimate using the lender’s latest statement.
Boiler service visit|Engineer checked the boiler and left a service card in the cupboard.
Kitchen handover|The final cost was $8,150. The fitter returned to align one drawer.
Oven cover extension|Filed the extra year of cover alongside the installation receipt.
Property tax statement|Compared the bill with escrow and flagged a small difference for the lender.
Old sofa collection|Donated the sofa to a neighbour and kept the delivery slot for the new one.
First mortgage anniversary|Checked the balance and the split between principal and interest.
Grandma’s former flat|The family agreed on a fresh coat of paint before the new tenancy.
Camera added to contents cover|Sent the inventory picture to the broker and filed the confirmation.

Faith around the table|We chose hospitality as our theme and invited a new family to lunch.
Morning reading basket|The children picked a short reading each and put their choices in the basket.
Wednesday prayer partners|Take turns naming one person we want to remember this week.
For Auntie Bisi’s interview|She asked us to pray before her final conversation on Friday.
A call from Bisi|She got the role and starts after the school break. We celebrated over dinner.
The good neighbour|Read the story together and asked who might need help on our street.
A verse for the fridge|Tobi wrote out the first line and Amara illustrated the rest.
Quiet reflection day|The adults set aside a Friday for reflection and an evening meal together.
Grandma’s notebook|Copied her favourite words of encouragement into the family journal.
Parish weekend|Booked the family room and volunteered for Saturday breakfast.
Books for the younger cousins|Labelled the illustrated stories and started a lending list.
Choir rehearsal rota|Kemi takes Amara to rehearsal while Dami collects the pantry boxes.
Pantry packing morning|Our family packed twelve boxes with the youth group.
Amara’s first choir solo|Grandma sat in the front row. We saved the programme.
A hymn from childhood|Recorded Grandma singing the Yoruba chorus and explaining the words.

School health forms|Checked both children’s contact details before returning the forms.
Tobi’s wrist follow-up|Filed the discharge note from the playground fall.
Family dental morning|Booked consecutive slots so the children miss only one morning of school.
Travel medication list|Reviewed the current list with the pharmacy before the trip.
School record request|Received the updated clinic printout for the school office.
New dental network|Checked that our dentist appears in the new directory.
Annual checkup calendar|Kemi reserved a morning appointment before the busy season.
Grandma’s family notes|She chose which details to pass on to the clinic. The paper copy stayed with her.
A calmer Sunday evening|Amara said Monday felt easier after packing her bag before dinner.
Our riverside loop|Tobi completed the whole route on her bike without a stop.
Local clinic directory|Added the new practice and its weekend hours to the family folder.
School emergency cards|Bisi confirmed she can still be the backup pickup contact.
Meal train for a new parent|Coordinated two dinners and a shopping run after Bisi’s baby arrived.
Grandma’s appointment rota|Dami drives on Tuesdays. Bisi handles the return trip when her shift allows.
Dental reimbursement|The $84 claim arrived. Matched it to the family account.

A week of quick dinners|Stew on Monday, rice bowls Tuesday and freezer soup on choir night.
Grandma’s jollof rice|She toasts the tomato base first. Amara measured the rice and wrote down her notes.
Tobi’s lunch preferences|Pack the dressing separately and keep the fruit in a small box.
Guest allergy check|Asked reunion guests to confirm dietary requirements directly with the caterer.
Rice and beans count|One full rice sack and four jars of beans remain after the pantry drive.
Soup for a rainy day|Labelled six portions of pepper soup for the freezer.
Saturday market list|Fresh tomatoes, peppers, onions, plantains and enough fruit for lunches.
Reunion picnic receipts|Spent $132 of the $150 food allowance. Bisi supplied the drinks.
Use the yoghurt first|Moved the older tubs to the front for breakfast.
Sunday chopping hour|Dami handles vegetables. Kemi portions sauces for the week.
More colour at lunch|The children picked carrots, mangoes and cucumber for school lunches.
The farm stall near choir|Thursday pickup works well after rehearsal. Bring the empty crate.
Friday family table|Leave the evening clear for dinner together even in concert week.
Fewer forgotten leftovers|Two portions were wasted this week instead of five. Keep the labels.

One calendar on the fridge|Colour-coded school, work, choir and Grandma’s visits on the weekly printout.
Amara’s rehearsal block|She chose Thursday after school to practise before choir.
Grandma’s birthday lunch|Hold the afternoon for a garden lunch with the cousins.
Winter music concert|Amara sings second. Meet by the hall doors before the school opens.
Kemi’s late shift|Dami covers pickup and dinner on the last Wednesday.
Clinic lift for Grandma|Bisi confirmed the return journey after lunch.
First Sunday council|Bring the budget notebook and one suggestion for family time.
Choir and pantry weekend|Move the food boxes to the car before rehearsal.
Lake cabin dates|Both adults secured leave for the short summer break.
School photo morning|Put clean uniforms out the previous evening.
Friday library stop|Renew the books after school before heading home.
Swim lesson versus concert|Moved the swim lesson to the earlier session so everyone can attend.
A free weekend for once|Declined two invitations and reserved Saturday for the garden.
Backup pickup plan|Bisi can cover Wednesday if Dami’s train is late.
A screen-free afternoon|Walk to the bridge and take the camera Grandpa left us.

Interview for Friday support|Rosa suggested a trial morning before we agreed on regular hours.
After-school care handover|Nia walked through the school collection routine with both parents.
Rosa’s weekly schedule|Friday mornings downstairs, with the guest room added before visits.
Airport transfer booking|Agreed a return fare with the local car service for Grandma.
Companion visits|Grandma chose a Wednesday afternoon slot for errands with Jo.
Rosa’s contact preferences|She prefers a text about timing and a call for urgent changes.
Updated hours agreement|Both sides signed the revised Friday schedule and kept a copy.
Reference confirmations|Two references responded. Recorded the dates without retaining personal correspondence.
Friday support payment|Checked the approved hours against the timesheet before payment.
Extra hour before the reunion|Rosa stayed to help with the spare room. Logged the additional hour.
Summer leave cover|The family will handle cleaning during Rosa’s two weeks away.
Quarterly conversation|Rosa asked for a lighter vacuum upstairs. Added it to the supplies list.
New appliance walkthrough|Dami demonstrated the oven controls after the renovation.
Reunion day assignments|Jo accompanies Grandma. Dami coordinates the car service.
Backup contact review|Confirmed everyone knows whom to reach if the family is delayed.
Nia’s last school pickup|Returned the spare key and settled final hours when the after-school club opened.

School registration copies|Both certified copies returned to the red folder after enrolment.
Marriage certificate index|The original is in the family box. The travel folder holds a copy.
Passport photo envelopes|Collected the children’s pictures and checked the renewal checklist.
Licence copies filed|Returned the originals to their owners after the appointment.
Grandma’s travel paperwork|She kept the originals and asked Bisi to record the appointment date.
Amara’s music certificate|Saved the recital award with her school reports.
Clinic summary index|Added the visit date and practice name to the confidential folder.
New work agreement|Kemi filed the signed schedule change with her employment records.
Maple Street closing papers|Linked the closing checklist to the property register.
Home and car policy pack|Replaced the old summary in the emergency binder.
Mortgage statements archive|Sorted statements by year and marked the missing April copy.
Garden venue agreement|Filed the signed booking terms with the reunion deposit.
Renewal window for Tobi|Set a family reminder ahead of the school trip.
Passport application follow-up|Photo accepted and the receipt filed. Check the delivery notice next.
Copies for the school office|Only the requested documents went to the registrar.
Annual folder review|Moved old school forms out of the travel folder and reviewed who needs them.

Storm day meeting point|The family practised meeting at the library if the road closes.
Call tree review|Bisi calls Grandma. Dami checks in with the neighbours.
Back gate latch|The latch now closes properly after the carpenter’s visit.
Reunion guest arrivals|Sent the host a list of expected arrival times.
Spare key return|Nia handed back the key after her final pickup.
Kitchen alarm test|Recorded the test date and booked a replacement for the older unit.
Two ways out|The children drew the routes from the upstairs rooms.
Family account review|Reviewed device sign-ins and removed the retired tablet.
A suspicious delivery message|Amara spotted the strange message and brought it to us before opening it.
Lost wallet follow-up|Confirmed the replacement cards arrived and filed the case reference.
Storm cupboard refresh|Replaced the torch batteries and checked the radio.
Cabin arrival check|Shared the itinerary and arrival window with Bisi.
Loose paving by the gate|Marked the uneven stone for the contractor and logged the repair.
Weekend contact plan|Everyone confirmed the backup meeting spot before the festival.
Torch and radio inventory|Two working torches and a spare battery pack are in the hall cupboard.

Certified marriage copy|Collected a copy for the family paperwork review.
Will review appointment|Both adults met our adviser after the move and listed follow-up questions.
Grandma’s chosen representative|At her request we logged where she keeps the signed copy.
Conversation with Bisi|She agreed to meet our adviser to discuss the children’s arrangements.
Travel document appointment|Grandma confirmed the date with her adviser.
Tax filing confirmation|The preparer sent the filing receipt. Archived it with both income statements.
Garden plot boundaries|The siblings reviewed the survey together before the appointment.
Rosa’s paperwork review|Matched the agreed hours to the updated employment file.
Return the venue agreement|The garden venue needs our signed copy before releasing the booking.
Annual beneficiary check|Both adults confirmed their forms with their providers.
Adviser contact list|Recorded the firm’s current office hours and booking process.
Letter from the conveyancer|The final property packet is ready for collection.
Cabinet installation terms|The fitter agreed to return for adjustments within the quoted price.
Grandpa’s keepsakes|The family recorded who received the camera and the handwritten notebooks.

Our three priorities|Kitchen first, then the reading corner and finally the family recipe book.
Raised garden beds|Built two cedar frames with Uncle Bode and let the children choose herbs.
Kitchen update complete|Cabinets $4,900, counters $1,850 and fitting $1,400. Total $8,150.
Moving weekend|Bisi took the children to the library while we unpacked beds and kitchen boxes.
Kemi’s print stall|The first batch of greeting cards sold at the school fair.
Garden plot survey|Compared two survey quotes and agreed to split the cost with Bisi.
Cousins’ book bursary|Paid for the first term’s books from the family education pot.
Pantry shelf build|Femi donated timber. The children labelled the shelves.
Kitchen budget closeout|The $8,400 allowance left $250 for the reading corner.
Cabinets fitted|The installer returned to align the drawer before sign-off.
Recipe book deadlines|Gather stories by spring, test the dishes in summer and print before the holidays.
Who owns the cookbook?|Amara handles photographs, Grandma checks recipes and Kemi lays out the pages.
Countertop delivery delay|Kept the portable hob for another week and postponed hosting.
Kitchen project review|Finished six days late and $250 under budget. Keep the fitter’s number.
Before and after album|Saved the cabinet drawings and photos in the home project folder.

The cousins’ contact list|Bisi collected preferred names and checked who wanted reunion updates.
Three branches on one page|Grandma helped Amara connect her siblings to their children.
Who is Uncle Bode?|Tobi labelled the cousins by household on the family chart.
School holiday hosting rota|The cousins will stay with us for the first weekend.
Monthly transport contributions|Dami and Bisi each set aside $60 for Grandma’s rides.
Grandma’s Tuesday visits|Dami drives to the appointment and Bisi joins for lunch.
Garden reunion headcount|Twenty-four people confirmed. Two guests asked for step-free access.
Cousins’ planning call|Agreed to keep speeches short and put the photo table by the entrance.
Family support envelope|Femi logged the grocery contribution and shared the running total.
Bisi’s new job lunch|Everyone brought a dish to celebrate her first week.
Storm weekend backup|The cousins offered a spare room if the power stayed off.
Agreeing on holiday dates|We chose alternating weekends after two households had travel conflicts.
Grandma’s recording hour|Amara brings the microphone and Tobi asks one question at a time.

The Friday table list|Added the neighbours we met at the pantry opening.
Femi’s arrival window|He will bring the folding chairs after lunch on Friday.
Quiet room for Grandma|Set aside the downstairs room and keep the path clear of bags.
Garden reunion programme|Lunch at one, cousin games at three and the group photo before sunset.
Sunday stew for eight|Grandma showed us how to scale up the tomato base.
Twenty-four confirmed guests|Two late replies came in after the venue call. The count is final.
A framed family photograph|The children chose a picture of Grandma with all the cousins.
Neighbourhood picnic|Signed up for fruit cups and two folding tables.
Library book drive|Collected thirty-two books from the street and delivered them on Saturday.
Welcome basket next door|Included plantain chips and the local library timetable.
Picnic food allowance|The $132 shop left $18 from our $150 cap.
Guest comfort notes|Grandma prefers the quiet corner. The children want a table near the lawn.
Anniversary supper|The cousins kept the children overnight so we could go out.
Food pantry volunteers|Four family members helped pack the Saturday boxes.

Lake cabin weekend|Booked two nights near the walking path and chose the smaller cabin.
Train to the coast|Meet Bisi at the station at nine. Picnic on the south beach.
Cabin weekend budget|Lodging $340, fuel $68 and food $96. Total $504.
Grandma’s return flight|Confirmed the aisle seat and arranged for a driver to meet her.
Travel appointment folder|Bisi checked the document list with Grandma before the appointment.
Children’s passport review|Tobi’s document needs attention before the next school trip.
Trip cover paperwork|Saved the provider’s contact details in the travel folder.
Two bags and a cooler|Amara packs books. Tobi checks towels, hats and the kite.
Pre-trip vehicle check|The garage checked the tyres and recorded the new mileage.
Hatchback registration|Renewal confirmation is in the glovebox folder.
Station pickup|Femi will bring the larger car for the suitcases.
After-school club pickup|The club confirmed Bisi as the backup for Wednesday.
Cabin contact card|Printed the host details and route for the adults.
Our first coastal train trip|The children voted the beach walk the best part of the day.

First Sunday stories|Each person brings one memory or a photograph to lunch.
Birthday breakfast song|Grandma calls before school to sing the Yoruba chorus.
Ride the overnight train|The children added a sleeper train to our travel list.
Riverside cycling loop|Tobi made it to the bridge without asking for a push.
Friday dominoes|Grandma won three rounds. Amara insists on a rematch.
Museum day|The textile room held everyone’s attention longer than the dinosaurs.
Holiday recipe exchange|Each household brought a handwritten card and a dish.
Library challenge|Tobi finished her first chapter book and chose the next one herself.
Photography with Grandpa’s camera|Amara learned to focus on the garden flowers.
The story of our cloth|Grandma explained which fabric she wore for the naming ceremony.
Yoruba at breakfast|Practised greetings and the names of three fruits.
Cook together Saturday|Tobi stirred the rice and Amara photographed each stage.
The day the kite disappeared|Femi rescued it from a dune. We still have sand in the string bag.
Birthday garden games|The cousins picked relay races and a treasure hunt.
Reunion album shortlist|Chose twelve pictures and printed a set for Grandma.

Grandma’s first home|She described the courtyard where the whole family ate together.
Names behind the photographs|Femi helped identify five relatives in the oldest album.
Our cooking story|Grandma’s jollof recipe now includes the story of her first market stall.
What Adeyemi means to us|Each person wrote one sentence about carrying the family name.
The open-book emblem|Amara drew a book beneath a tree to represent learning.
A library for the next generation|We want every cousin to leave school with a small library of their own.
Leave the table longer|Our family statement opens with Grandma’s invitation to make space for one more guest.
Education fund conversation|The adults agreed to review contributions together each spring.
Recipe archive handover|Kemi will keep the original cards. Amara will maintain the index.
Learning to mend a hem|Grandma showed both children how to thread a needle.
Grandpa’s favourite advice|Tobi wrote down the story behind “measure twice” after the garden project.
Letters for graduation day|Sealed two notes with photographs from the first school morning.
The cousins’ book fund|The first bursary bought a term of books. Keep the receipts with the family story.
Digitising the red album|Scanned the first twenty pictures and labelled them by household.
Saturday photography lesson|Femi and Amara planned a walk to practise using Grandpa’s camera.
A song in Grandma’s voice|Saved the hymn recording beside her account of joining the choir.

Care calendar summary|The dental appointments and Grandma’s rota are on one calendar now.
Annual review themes|Keep the Friday dinners and reduce the number of weekend errands.
Kitchen spending variance|Actual $8,150 against $8,400 planned. The remaining $250 went to books.
Three household goals|The kitchen and reading corner are complete. The cookbook is still in progress.
Fewer trips to the market|Planning meals on Sunday cut the midweek trips from three to one.
Time together review|Thursday walks were easier to keep than restaurant bookings.
Pantry and choir recap|Combining the two trips freed up a Saturday afternoon.
Protected family time|Three Friday dinners stayed clear this month. The fourth was concert night.
Kitchen timeline summary|A delayed counter pushed handover back six days without raising the final bill.
Pickup cover gap|Wednesday still depends on one train. Confirm Bisi’s availability.
Renewal watchlist|Check Tobi’s travel documents before the next school trip.
Use what we have|Grandpa’s camera and library books kept the photography project under budget.
A pattern in our diary|The weeks with choir and a late shift tend to lose their family dinner.
Try Sunday batch cooking|Move chopping to Sunday before the next concert week and see whether Friday stays free.
Year in the family archive|Amara chose the reunion picture for the cover. Include the pantry opening and Grandma’s song.`.split('\n\n').map(block=>block.split('\n').map(row=>row.split('|')))
const next=`8|Next term’s family council|Agree which evenings to leave free before adding any new clubs.
4|A courtyard dinner for two|Bisi offered to watch the children. Confirm the reservation after work.
1|Next month’s budget|Check the new electricity rate and set aside $150 for school supplies.
5|Market run for the cousins|Pick up plantains and the tea Grandma likes.
7|Boiler service|Confirm the engineer’s time and find last year’s service card.
11|Saturday pantry shift|Bring six boxes and the new labels.
13|Grandma’s next appointment|Dami will drive. Confirm the return journey with Bisi.
0|Five school lunches|Tobi wants wraps twice. Check the freezer before shopping.
3|Choir rehearsal change|Call Amara’s teacher about pickup before changing the family calendar.
10|Rosa’s leave cover|Split the next two Friday mornings between Kemi and Dami.
13|Passport follow-up|Look for the delivery notice and file the tracking receipt.
2|Back door hinge|Femi offered to bring a replacement screw. Check the door after the repair.
9|Benefits review|Compare both confirmation letters with our copy of the form.
10|Cookbook proof deadline|Amara needs to choose a cover before the printer can send the proof.
5|Mum’s visiting rota|Bisi is away next weekend. Femi offered to take Sunday.
5|Cousins’ brunch|Check the last three replies before ordering bread.
2|Coastal train fares|Compare a group ticket with separate fares.
4|Friday dominoes rematch|Tobi will keep score. Ask Grandma to bring her set.
9|Record the last recipe|Grandma wants to show us how she chooses plantains by colour.
1|Yearbook review|Ask everyone for one thing to keep and one thing to change.`.split('\n').map(row=>row.split('|'))
const years=[
 ['Moving to Maple Street','The children picked the downstairs room for Grandma’s visits. We got two evenings back with the shorter commute.'],
 ['A kitchen for everyone','We came in $250 under the $8,400 plan. The six-day delay taught us to leave a buffer before hosting.'],
 ['Building a pantry','The shelves are up. We packed twelve boxes on our first Saturday and decided to volunteer monthly.'],
 ['The garden reunion','Twenty-four relatives came. Grandma won at dominoes and the children began interviewing the elders.'],
 ['Grandma’s cookbook','Amara is photographing the dishes. Tobi asks the questions. Kemi is collecting the pages for a first proof.']
]
const schedule=[
 [0,7,'Choose the cookbook cover','Two options from Amara. Grandma prefers the worn recipe card.',3,2],
 [0,9,'Send the proof to the cousins','Collect comments before paying for the print run.',14,0],
 [0,12,'Finish the family recipe archive','Six recipes checked. Three still need photos and translations.',42,2],
 [0,6,'Back up the interview audio','Copy the new recordings to the family drive and check each file.',-2,1],
 [0,4,'Family photo permissions','Ask the cousins which pictures can be included in the book.',5,0],
 [1,0,'Make Thursdays ours again','Keep the next four evenings free of errands and work calls.',24,0],
 [1,2,'Tea on the porch','How is the new pickup routine going? What would make next week easier?',2,1],
 [1,3,'Our wedding anniversary','Return to the bookshop where we spent our first anniversary.',48,0],
 [1,13,'Trade Saturday lie-ins','Dami covers this weekend. Kemi takes the next swim practice.',6,1],
 [1,12,'Lake retreat deposit','Compare the two cottages near the trail before booking.',28,0],
 [2,15,'Approve first print run','Forty copies at $9 each. Check the $360 quote with Dami.',4,1],
 [3,2,'Guest room reset','Change the linen and bring the reading lamp downstairs.',-1,1],
 [4,2,'Hatchback inspection','Ask the garage about the noise on the left side.',15,1],
 [6,2,'Dental follow-up','Confirm the school release time before leaving work.',12,0],
 [8,6,'Cookbook cover vote','Bring Amara’s two samples to Sunday council.',3,2],
 [13,8,'First print run · $360','Forty copies for the extended family. Payment awaits the cover decision.',14,0],
 [14,7,'Cousins’ cookbook call','Ask each household to confirm the spellings on their page.',9,5],
 [17,8,'Photograph the last three dishes','Set up Grandpa’s camera by the kitchen window after lunch.',7,2],
 [18,13,'Label Grandma’s recipe cards','Give each recording the same number as its handwritten card.',18,2],
 [19,10,'Review missed deadlines','Audio backup is still open. Check available storage with Dad.',1,0]
]
const highlights=`The Sunday council|Kemi and Dami take turns chairing. Amara keeps the cookbook on the agenda and Tobi asks for quiet votes.
Time for two|Kemi and Dami use Thursday walks and Sunday tea to stay connected. The next big occasion is their wedding anniversary.
Five years of family finances|The Adeyemis track income, bills and groceries every month. The next spending decision is a $360 print run for Grandma’s cookbook.
Sharing the load|Dami shops, Amara helps with the dishes and Tobi sorts recycling. Rosa helps the family on Fridays.
Life on Maple Street|The family’s first major renovation cost $8,150. The next jobs are the boiler service and a check on the hatchback.
From Sunday choir to Saturday service|Amara sings in the choir. The family volunteers at the pantry they helped build.
Caring across generations|Kemi keeps the school forms together while Dami and Bisi take turns driving Grandma to appointments.
From market to table|The grocery envelope connects to the monthly cash-flow report. Grandma’s handwritten recipes are becoming a family cookbook.
Fitting the week together|Choir, swimming and work shifts all compete for time. Friday dinner stays protected whenever possible.
The people who help at home|Rosa handles Friday mornings, Jo helps with errands and the family covers holidays together.
A home for the paperwork|School forms, home ownership papers and travel documents are indexed here. Tobi’s passport is the next follow-up.
The family backup plan|Bisi is the backup pickup contact. The library is the family meeting point on storm days.
Keeping agreements current|The family keeps track of household employment, property agreements and annual benefits paperwork.
From cabinets to cookbooks|The kitchen finished $250 under budget. Now the family is pricing forty copies of Grandma’s recipe book.
Three generations, one calendar|Bisi and Femi help coordinate visits with Grandma. Twenty-four relatives made it to the last reunion.
Making room at the table|A quiet room for Grandma and some lawn games for the children made the reunion work for everyone.
Train rides and school runs|The family tracks everyday pickups alongside bigger trips, including their first coastal train journey.
A family of storytellers|Dominoes, Yoruba songs and Grandpa’s camera bring the generations together.
Grandma’s voice, in her own words|Amara takes the pictures, Tobi interviews Grandma and Kemi matches the recordings to each recipe.
Five years in review|The family moved house, renovated the kitchen, helped build a pantry and brought twenty-four relatives together. Their next milestone is a cookbook.`.split('\n').map(row=>row.split('|'))
const names=['Kemi','Dami','Amara','Tobi','Grandma Sade','Auntie Bisi','Uncle Bode']
const recurring=[
 ['Library day','Renew the books before choir and let Tobi choose the next story.'],
 ['Half-term plans','Leave one afternoon unplanned and invite the cousins for a walk.'],
 ['Spring clear-out','Take the outgrown uniforms to the exchange and keep one spare set.'],
 ['A birthday lunch','Amara will make the invitations and Dami will check the seating.'],
 ['Garden jobs','Start the herbs in pots. Tobi agreed to water them after school.'],
 ['Last week of school','Add the concert and sports day to the shared calendar.'],
 ['Summer rail trip','Compare off-peak tickets before confirming the visit with Bisi.'],
 ['Uniform check','Try on school shoes and exchange any unopened supplies.'],
 ['Back to school','Agree on pickup cover before the first full week of clubs.'],
 ['Rainy day plan','Leave the camera at home and take the children to the museum.'],
 ['Pantry collection','Ask the neighbours about extra tins before the weekend drop-off.'],
 ['Holiday hosting','Confirm sleeping arrangements and ask Grandma to choose the menu.']
]

export function demoHousehold(catalog){
 const today=new Date(),base=today.getFullYear()-4,records=[]
 const date=(y,m,d)=>new Date(y,m,d,12)
 const stamp=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const relative=days=>date(today.getFullYear(),today.getMonth(),today.getDate()+days)
 function add(category,m,title,notes,d,owner,extra={}){
 if(!catalog[category])return
 const spec=catalog[category][m],time=Math.min(+d,+today)
 const r={category,m,title,notes,feature:spec.features[(m+d.getDate())%spec.features.length],time,date:stamp(d),files:[],owner:names[owner],access:category===1?'Private':'Can view',remind:false,status:'Complete',...extra}
  const history=[]
 if(category===0&&m===8||category===13&&m===0){
 history.push({...r,time:time-7*86400000,status:'Draft',notes:'Prepare for '+title.toLowerCase()+'. Bring the calendar, costs and any questions for the family.'})
 }
 history.push(r);records.push(history)
 return r
 }
 const anchors=[/moving|move|maple|closing|deed|sofa|new house|conveyancer/i,/kitchen|cabinet|counter|appliance|oven|fitter|renovation/i,/pantry|books|library|bursary|shelf|education fund/i,/reunion|venue|guest|picnic|garden lunch/i,/recipe|cookbook|recording|jollof/i]
 const owners=[0,1,0,1,1,0,0,0,1,0,1,1,0,0,5,0,1,2,4,0]
 stories.forEach((group,c)=>{
 if(!catalog[c])return
 if(c>4&&c!==5&&c!==6&&c!==7&&c!==8&&c!==9&&c!==10&&c!==11&&c!==12&&c!==13&&c!==14&&c!==15&&c!==16&&c!==17&&c!==18&&c!==19&&group.length!==catalog[c].length)throw Error('Demo catalogue mismatch in '+c)
 group.slice(0,catalog[c].length).forEach(([title,notes],m)=>{
 const anchor=anchors.findIndex(rx=>rx.test(title))
 const y=anchor<0?(c+m*3)%5:anchor
 const month=(m*7+c*3)%11
 let d=date(base+y,month,3+(m*3+c)%23)
 if(d>today)d=relative(-m-1)
 const r=add(c,m,title,notes,d,owners[c])
 if(c===1&&[3,11].includes(m))r.access='Together'
 if(c===1&&m===1)r.rating='4'
 })
 // Make every year accessible even in quieter categories.
 years.forEach(([project,summary],y)=>{
 if(records.some(h=>h.at(-1).category===c&&h.at(-1).date.startsWith(String(base+y))))return
 const m=(c+y)%group.length
 add(c,m,project+' · '+catalog[c][m].title,summary+' '+group[m][1],date(base+y,0,1),owners[c])
 })
 const [m,title,notes]=next[c]
 add(c,+m,title,notes,relative(1+c%7),owners[c],{status:c%3?'Active':'In review',remind:true,time:+today-c*60000})
 })
 const reflections=['Thursday walks are back. Keep the first few minutes free of logistics.','We both felt heard this month. The quiet weekend helped.','We need a backup pickup plan so work calls stop spilling into dinner.','The move to Sunday planning helped. We still need more time without screens.','An evening on the porch was better than trying to find a free Saturday.','We took turns with the early starts. Both of us felt less rushed.']
 for(let n=0;n<60;n++){
 const d=date(today.getFullYear(),today.getMonth()-n,1)
 const month=d.toLocaleDateString('en-US',{month:'long',year:'numeric'})
 const [topic,note]=recurring[d.getMonth()]
 const income=6100+Math.max(0,d.getFullYear()-base)*220
 const groceries=530+(n*37)%155
 const extras=190+(n*41)%320
 const saved=income-3950-groceries-extras
 add(2,17,month+' · Cash flow',`Take-home $${income} · bills and regular costs $3,950 · food $${groceries} · other spending $${extras}.\nAvailable for savings and projects: $${saved}.`,d,0)
 add(7,7,month+' · Grocery envelope',`$${groceries} for the month, including $${groceries-420} at the market and $420 at the supermarket.`,d,1)
 add(0,8,month+' · '+topic,`Chair: ${names[n%3]}. ${note}\nProject check: ${years[Math.max(0,d.getFullYear()-base)][0]}. We have $${saved} available for savings and projects.`,d,n%3)
 if(n%3===0)add(1,1,month+' · A moment to reflect',reflections[(n/3)%reflections.length],d,n%2,{rating:String([4,5,4,3,4,3,3,4,5,3][n/3%10])})
 }
 years.forEach(([title,summary],i)=>{
 const d=i===4?relative(-1):date(base+i,11,16)
 add(19,14,(base+i)+' · '+title,summary,d,0)
 add(0,10,'Family review · '+(base+i),summary,d,1)
 })
 schedule.forEach(([c,m,title,note,offset,owner],i)=>add(c,m,title,note,relative(offset),owner,{status:i%4===0?'In review':'Active',remind:true,time:+today-(i+1)*3600000}))
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===1)records.splice(i,1)
 seedStructured(records,catalog,{today,stamp,offset:n=>relative(n)})
 seedMarriage(records,{today,stamp,offset:n=>relative(n)})
 seedGovernance(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===2)records.splice(i,1)
 seedFinance(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===3)records.splice(i,1)
 seedOps(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===5)records.splice(i,1)
 seedSpiritual(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===6)records.splice(i,1)
 seedHealth(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===7)records.splice(i,1)
 seedFood(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===8)records.splice(i,1)
 seedCalendar(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===9)records.splice(i,1)
 seedHR(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===10)records.splice(i,1)
 seedDocs(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===11)records.splice(i,1)
 seedSafety(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===12)records.splice(i,1)
 seedLegal(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===13)records.splice(i,1)
 seedProjects(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===14)records.splice(i,1)
 seedExtended(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===15)records.splice(i,1)
 seedHospitality(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===16)records.splice(i,1)
 seedTravel(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===17)records.splice(i,1)
 seedCulture(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===18)records.splice(i,1)
 seedCare(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===19)records.splice(i,1)
 seedBirth(records,{today,stamp,offset:n=>relative(n)})
 for(let i=records.length-1;i>=0;i--)if(records[i].at(-1).category===4)records.splice(i,1)
 seedProperty(records,{today,stamp,offset:n=>relative(n)})
 seedNewMembers(records,{today,stamp,offset:n=>relative(n)})
 return {demo:true,years,highlights,base,data:{household:'The Adeyemis',photo:'images/family/family-portrait.jpg',partners:['Kemi','Dami'],records,members:[{name:'Kemi',photo:'images/family/kemi.jpg',full:'Kemi Adeyemi',role:'Parent',vote:true,relation:'Mother',dob:'1985-03-14',phone:'555-0101',email:'kemi@adeyemi.example',address:'14 Maple Close',work:'Product designer',blood:'O+',health:'Penicillin allergy',emergency:'Dami · 555-0102'},{name:'Dami',photo:'images/family/dami.jpg',full:'Dami Adeyemi',role:'Parent',vote:true,relation:'Father',dob:'1982-09-02',phone:'555-0102',email:'dami@adeyemi.example',address:'14 Maple Close',work:'Civil engineer',blood:'A+',health:'None',emergency:'Kemi · 555-0101'},{name:'Amara',photo:'images/family/amara.jpg',full:'Amara Adeyemi',role:'Teen',vote:true,relation:'Daughter',dob:'2009-06-21',phone:'555-0103',address:'14 Maple Close',work:'Year 11, Hillcrest School',blood:'O+',health:'Mild hay fever',emergency:'Kemi · 555-0101',notes:'Plays violin and sings in the youth choir.'},{name:'Tobi',photo:'images/family/tobi.jpg',full:'Tobi Adeyemi',role:'Child',vote:false,relation:'Daughter',dob:'2016-11-05',address:'14 Maple Close',work:'Year 3, Maple Primary',blood:'A+',health:'Peanut allergy',emergency:'Dami · 555-0102',notes:'Loves football and drawing.'},{name:'Grandma Sade',photo:'images/family/sade.jpg',full:'Sade Adeyemi',role:'Elder',vote:true,relation:'Grandmother',dob:'1952-01-28',phone:'555-0110',address:'Flat 2, Ibadan Court',work:'Retired teacher',blood:'B+',health:'Blood pressure medication',emergency:'Dami · 555-0102',notes:'Visits Sundays. Keeps the family stories.'},{name:'Grandpa Femi',photo:'images/family/femi.jpg',full:'Femi Adeyemi',role:'Elder',vote:true,relation:'Grandfather',dob:'1949-07-19',phone:'555-0111',address:'Flat 2, Ibadan Court',work:'Retired civil servant',blood:'O+',health:'Mild arthritis',emergency:'Dami · 555-0102',notes:'Tends the garden and tells the best stories at the dinner table.'},{name:'Kunle',photo:'images/family/kunle.jpg',full:'Kunle Adeyemi',role:'Child',vote:false,relation:'Son',dob:'2013-02-09',address:'14 Maple Close',work:'Year 6, Maple Primary',blood:'O+',health:'None',emergency:'Kemi · 555-0101',notes:'Loves science and chess.'},{name:'Ife',photo:'images/family/ife.jpg',full:'Ife Adeyemi',role:'Child',vote:false,relation:'Daughter',dob:'2019-04-12',address:'14 Maple Close',work:'Reception, Maple Primary',blood:'A+',health:'None',emergency:'Dami · 555-0102',notes:'Dances everywhere and collects stickers.'}]},save:async()=>{}}
}

