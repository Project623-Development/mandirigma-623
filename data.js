const LEVELS=['Beginner','Beginner / Intermediate','Intermediate','Intermediate / Advanced','Advanced'];
const CAT=['Courtesy & Safety','Stances & Footwork','Coordination & Rhythm','Forms & Performance','Instructor Review'];
const VID={intro:{title:'PE 7: Fundamental skills and stances',url:'https://www.youtube.com/watch?v=Ft2A7JuRXc4',credit:'Cheong Kim, PE lesson'},culture:{title:'Nature and background of Arnis',url:'https://lrmds.deped.gov.ph/detail/22527',credit:'Philippines Department of Education'},guide:{title:'Ang Pananandata: Basics in Arnis Coaching',url:'https://lrmds.deped.gov.ph/detail/19890',credit:'Philippines Department of Education'}};
const raw=[
['Pagpugay · Salutation',0,0,'Class courtesy and respectful opening.','intro'],
['Handa · Ready stance',0,0,'Review the ready posture taught by your instructor.','intro'],
['Attention stance',0,0,'Practice standing attentively before and after instruction.','intro'],
['Training-space check',0,0,'Check the floor, clear personal space, and confirm teacher approval.',null],
['Training equipment check',0,0,'Inspect instructor-approved practice equipment before class.',null],
['Warm-up routine',0,0,'Use the class warm-up assigned by your instructor.',null],
['Forward stance',1,0,'Review balance and alignment from your class.','intro'],
['Side stance',1,0,'Review your posture and balance without equipment.','intro'],
['Back stance',1,1,'Review balance and posture with instructor feedback.','intro'],
['Oblique stance',1,1,'Review diagonal stance awareness.','intro'],
['Straddle stance',1,0,'Practice stable posture as demonstrated in class.','intro'],
['Step-and-return',1,0,'Noncontact stepping exercise, without training equipment.',null],
['Four-direction mobility',1,1,'Follow a marked floor path slowly with empty hands.',null],
['Balance reset',1,0,'Pause, find comfortable balance, and reset posture.',null],
['Triangle floor pattern',1,2,'Trace a triangle on the floor without equipment; focus on smooth movement.',null],
['Mirror footwork',1,2,'Follow a teacher-led movement pattern with no contact or equipment.',null],
['Clap the count',2,0,'Clap a comfortable four-count rhythm and repeat.',null],
['Alternate hand taps',2,0,'Alternate tapping your own thighs gently in time with a beat.',null],
['Hand-eye coordination',2,1,'Use an instructor-approved soft ball activity.',null],
['Tempo change',2,1,'Practice an empty-hand coordination task at two comfortable tempos.',null],
['Rhythm recall',2,2,'Repeat a teacher-assigned rhythm, focusing on consistency.',null],
['Left and right awareness',2,1,'Review direction cues in a noncontact coordination game.',null],
['Cross-body rhythm',2,2,'Follow an empty-hand timing exercise taught in class.',null],
['Sequence memory',2,3,'Recall a coach-approved movement phrase without equipment.',null],
['Anyo · Forms introduction',3,1,'Review the concept of an organized form with your instructor.','guide'],
['Anyo · Opening and closing',3,1,'Recall your class etiquette and start/end positions.','guide'],
['Anyo · Form recall',3,2,'Review a teacher-approved form in a supervised setting.','guide'],
['Anyo · Timing review',3,3,'Review the timing of your assigned form with feedback.',null],
['Anyo · Presentation review',3,4,'Reflect on posture, consistency, and instructor notes.',null],
['Culture and terminology',4,0,'Learn the names Arnis, Eskrima, Kali and regional terminology.','culture'],
['Lineage appreciation',4,2,'Discuss your school’s traditions and teachers; record what you learned.',null],
['Coach feedback recap',4,1,'Record the feedback your instructor gave you today.',null],
['Skill reflection',4,3,'Identify a strength and one area to review next class.',null],
['Instructor assessment',4,4,'Schedule a review with your instructor; no self-awarded rank.',null],
['Teaching etiquette',4,4,'Reflect on safe, respectful coaching and ways to preserve tradition.',null]
];
const SKILLS=raw.map((r,i)=>({id:'m'+(i+1),name:r[0],cat:CAT[r[1]],level:LEVELS[r[2]],levelIndex:r[2],description:r[3],source:r[4]}));
const HISTORY=[
{title:'Living Filipino heritage',body:'Arnis is a living martial art and sport rooted in the Philippines. Communities and schools preserve distinct practices, teaching traditions and terminology. Avoid assuming that every school follows one uniform curriculum.',links:[['National law: Republic Act No. 9850','https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/17260']]},
{title:'Arnis, Eskrima and Kali',body:'Philippine law recognizes Arnis alongside Eskrima, Kali, Garrote and regional terminology. These names can overlap; a name alone does not define an entire lineage. Ask your teacher which tradition and terminology your school follows.',links:[['Read the official law','https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/17260']]},
{title:'Regional names',body:'The law also lists Pananandata (Tagalog), Pagkalikali (Ibanag), Kabaraon and Kalirongan (Pangasinan), Kaliradman (Bisaya), and Didja (Ilokano). These names reflect the linguistic diversity of the Philippines.',links:[['Official text, section 2','https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/17260']]},
{title:'11 December 2009 · National recognition',body:'Republic Act 9850 was approved on December 11, 2009, officially recognizing Arnis as the national martial art and sport of the Philippines.',links:[['Senate legislative record','https://ldr.senate.gov.ph/bills/house-bill-no-6516-14th-congress-republic']]},
{title:'Learning through sport and education',body:'Arnis is included in Philippine physical education learning materials. Contemporary sport and cultural education create opportunities to learn about discipline, fitness, courtesy and national identity.',links:[['DepEd PE module','https://lrmds.deped.gov.ph/detail/22527'],['DepEd teacher guide','https://lrmds.deped.gov.ph/detail/19890']]},
{title:'Honor the teachers',body:'Every training community has its own teachers, traditions and stories. Preserve those stories with permission, listen to elders and instructors, and welcome different schools with respect.',links:[]}
];
