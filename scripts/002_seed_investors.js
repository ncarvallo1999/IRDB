import { createClient } from "@supabase/supabase-js"
import { randomBytes } from "crypto"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("Missing Supabase environment variables")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

// Generate a 16-char magic token
function generateMagicToken() {
  return "inv-" + randomBytes(6).toString("hex")
}

// Parse currency string to number
function parseCurrency(str) {
  if (!str) return 0
  const cleaned = str.replace(/[$,]/g, "")
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

// Parse number string
function parseNumber(str) {
  if (!str) return 0
  const cleaned = str.replace(/,/g, "")
  const num = parseFloat(cleaned)
  return isNaN(num) ? 0 : num
}

// CSV data embedded directly.
const CSV_DATA = `Name,Last Name,Email,#Total Tokens,Inv. Amount,Token Value,Companies Invested
Ron,Brouillette,relaunchconsulting@comcast.net,"980,000.00",$0.00,"$200,000.00",True I/O
Alex,Barron,alexjbarron33@gmail.com,"675,000.00","$135,000.00","$135,000.00",True I/O
Amit,Srivastava,dramit1@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Amortized Energy Solutions,LLC,johnlouiscrouch@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Anthony,Falco,afalco@helpingelders.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Beau,Vore,beau.a.vore@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Benjamin,Viola,b.viola@comcast.net,"57,000.00","$5,000.00","$11,400.00",True I/O
Bob,Feys,bob@putterseye.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Brent,Engstrom,brent@engstromgroup.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Carl,Berman,cberman09@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Charles T & Mary J,Perkins,charlie.tperkins@gmail.com,"375,000.00","$75,000.00","$75,000.00",True I/O
Christopher,Konlian,ckonlian@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Craig,Miller,craigrmiller@comcast.net,"125,000.00","$25,000.00","$25,000.00",True I/O
Daniel,Campaigne,danielcampaigne@cox.net,"250,000.00","$50,000.00","$50,000.00",True I/O
David,Nelson,dcnelsoncpa56@gmail.com,"500,000.00","$100,000.00","$100,000.00",True I/O
David,Parker,dparker@tampabayproperty.net,"25,000.00","$5,000.00","$5,000.00",True I/O
David,Socks,david@socksconstruction.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Delicia,Smalls,dsmallsrdh@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Dustin McDermott,McDermott,dmcdermott42@yahoo.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Eric,Acheson,achesoneric@yahoo.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Eric,Ludwig,whosyourdenturist@gmail.com,"600,000.00","$100,000.00","$120,000.00",True I/O
Corrine,Flushman,dancingdogtrading@comcast.net,"125,000.00","$25,000.00","$25,000.00",True I/O
Gary and Kathleen,Bracy,bracyg@hotmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Gary,Bourland,gvbourland@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Gary,Drango,gdrango@stunsl.net,"500,000.00","$100,000.00","$100,000.00",True I/O
Gregg,Summerville,b3141@hotmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Hiro,Isogawa,isogawa@twomiles.net,"250,000.00","$50,000.00","$50,000.00",True I/O
Jack,Fry,jack.fry1960@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
James,Heerema,jgh34103@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
James M.,Jones,snookjones02@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Jay,Calnan,jcalnan@jcalnan.com,"750,000.00","$150,000.00","$150,000.00",True I/O
Jill,Nelson,jillnelson25@gmail.com,"400,000.00","$80,000.00","$80,000.00",True I/O
Jim,Evans,j.evans@big.life,"125,000.00","$25,000.00","$25,000.00",True I/O
John,Heerema,j.heerema@big.life,"125,000.00","$25,000.00","$25,000.00",True I/O
Jordan,Jakubov,jordan.jakubov@gmail.com,"7,500.00","$1,500.00","$1,500.00",True I/O
Katherine,West,kwest050@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Kwok Ming Au-Yeung,Benjamin,benjamin@auyeungfamily.com,"749,885.00","$149,977.00","$149,977.00",True I/O
Kyle Jones,Jones,kyjones@vintonpackaging.com,"50,000.00","$10,000.00","$10,000.00",True I/O
L. Alan and Brenda C.,Hardee JTWROS,alanh1964@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Lon,Moeller,ldmoelle@comcast.net,"250,000.00","$50,000.00","$50,000.00",True I/O
Mark and Linda,Mellor,lkmellor@hotmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Matthew,Daniels,matt.daniels@am.jll.com,"500,000.00","$100,000.00","$100,000.00",True I/O
McCarthy,Trust,tom@tommccarthy.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Michael,Evers,michael310evers@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Michael,Kelly,kelly10356@aol.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Michael,Kirkpatrick,aseg02@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Moe,Malek,moemalek53@gmail.com,"750,000.00","$150,000.00","$750,000.00",True I/O
Nick,Bet,nicholas.lodovico.bet@gmail.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Otto,Enterprises,johnotto26@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
George,Sasko,michaelsasko@icloud.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Ryan and Amy Neading,Neading,neadingryan@gmail.com,"900,000.00","$180,000.00","$180,000.00",True I/O
Jeffrey,Kennedy,hisav8r@vivaldi.net,"425,000.00","$85,000.00","$85,000.00",True I/O
Shane,Short,shane.short@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Monica,Moore,monica_moore8@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Ray,Wesley,r_wesley@charter.net,"375,000.00","$75,000.00","$75,000.00",True I/O
Robert,Collison,rcollison@live.com,"450,000.00","$150,000.00","$150,000.00",True I/O
Robert and Anna,Reich,rereich@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Robert,McCollough,rmccollough55@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Tony,Reardon,treardon14@yahoo.com,"3,000,000.00","$600,000.00","$600,000.00",True I/O
Paul Akin,Paul,pakin@colliergroup.com,"2,825,000.00","$525,000.00","$565,000.00",True I/O
RJ,Dailey,rjjack52@yahoo.com,"2,575,000.00","$475,000.00","$475,000.00",True I/O
Joel,Yanowitz,jyanowitz@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Alan,Cunningham,rkhound1@aol.com,"590,000.00","$118,000.00","$118,000.00",True I/O
Scott,Rosenblum,srosenblum@rsflawfirm.com,"10,000.00","$2,000.00","$2,000.00",True I/O
Chris,Dunk,chris.dunk@gmail.com,"160,000.00","$32,000.00","$32,000.00",True I/O
Jasie,Dunk,jasiepdunk@gmail.com,"110,000.00","$22,000.00","$22,000.00",True I/O
Thomas,Goettle,zztopp@aol.com,"35,000.00","$7,000.00","$7,000.00",True I/O
Todd,Zang,drtzang@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Deane,Rhodes,deanerhodes1@gmail.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Mohammed,Rais,raism@bellsouth.net,"50,000.00","$10,000.00","$10,000.00",True I/O
Steve,Behrens,sbehrens1057@gmail.com,"190,000.00","$38,000.00","$38,000.00",True I/O
Andy,Dol,gregdoijr@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Barry,Taylor,drbarry@drbarrytaylor.com,"600,000.00","$100,000.00","$100,000.00",True I/O
Clark,Akin,clark11akin@yahoo.com,"475,000.00","$95,000.00","$95,000.00",True I/O
Cole,Franklin,colesfranklin@yahoo.com,"100,000.00","$20,000.00","$20,000.00",True I/O
David,Freund,davidjfreund@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
James,Crowe,jim@crowemade.com,"550,000.00","$100,000.00","$110,000.00",True I/O
Jimmy,Monaghan,jimmymonaghan3@gmail.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Kelly,Collins,kriverdog@yahoo.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Leslie,Kavanagh,katwalkfashion@aol.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Louis,Doggett,louisdoggett@comcast.net,"300,000.00","$60,000.00","$60,000.00",True I/O
Michael,Mellano,mmmellano@gmail.com,"600,000.00","$50,000.00","$120,000.00",True I/O
Rich,Gostanian,rkg1945j@gmail.com,"225,000.00","$45,000.00","$45,000.00",True I/O
Richard,Armusewicz,rich.armusewicz@comcast.net,"220,000.00","$44,000.00","$44,000.00",True I/O
Shayne,Mann,shaynemann@yahoo.com,"185,000.00","$37,000.00","$37,000.00",True I/O
Stephen,Dirking,sdirking@comcast.net,"250,000.00","$50,000.00","$50,000.00",True I/O
Stephen,Polinsky,sap5641@hotmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Susan,Oh,susan.oh@comcast.net,"250,000.00","$50,000.00","$50,000.00",True I/O
Tim,Jones,timjonesmd@gmail.com,"1,000,000.00","$200,000.00","$200,000.00",True I/O
Timothy,Laskowski,angrylonewolf@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Michael,Semel,mike@semelconsulting.com,"1,500,000.00","$300,000.00","$300,000.00",True I/O
Ann Doggett,Doggett,drann@wholebodysolutions.org,"975,000.00","$145,000.00","$195,000.00",True I/O
RJ,Valentine,rjv@rjvalentine.com,"3,000,000.00","$480,000.00","$600,000.00",True I/O
Steven,Wilson,swilson@earthsafeca.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Mike,Littledike,mike@capitamail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Jeffrey,Walters,walters8416@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Gairin,Smith,gsmith_72@icloud.com,"675,000.00","$135,000.00","$135,000.00",True I/O
Amber,Chan,amber2008w@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Altergott Family Trust,,stillbubbly@gmail.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Andrew,Mesquita,riosideservicesllc@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Austin,Bond,autbond@gmail.com,"30,000.00","$6,000.00","$6,000.00",True I/O
Brad,Billington,bradb@mirageent.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Brendan,Gill,gill.brendan@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Charlie,Kao,charliek@mirageent.com,"25,000.00","$5,000.00","$5,000.00",True I/O
David,Rossi,rossi.dbr@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Chris,Pulley,chris.pulley@ccpdigital.com,"1,000,000.00","$200,000.00","$200,000.00",True I/O
Christy Ann,Akin,christyann@colliergroup.com,"175,000.00","$35,000.00","$35,000.00",True I/O
Craig,Musick,thesigncompanyaz@gmail.com,"206,250.00","$41,250.00","$41,250.00",True I/O
Danny,Clark,dannyclark1975@yahoo.com,"200,000.00","$40,000.00","$40,000.00",True I/O
Noel,Dolbier,noeldolbier@gmail.com,"70,000.00","$14,000.00","$14,000.00",True I/O
Michael,Wiener,mjgroupmike@gmail.com,"45,000.00","$9,000.00","$9,000.00",True I/O
Elliot,Sloan,elliotsloan88@gmail.com,"250,000.00",$0.00,"$50,000.00",True I/O
Eric,Leitzke,leitzke.eric@gmail.com,"950,000.00","$190,000.00","$190,000.00",True I/O
ET,Cali,iambenefit@gmail.com,"40,000.00","$8,000.00","$8,000.00",True I/O
Frank,Lewis,frank@lewisfinch.com,"40,000.00","$8,000.00","$8,000.00",True I/O
Fred,Flanagan,fastfreddys@rogers.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Hefin,Roberts,hefinr83@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Ernesto,Cunamay,glee316@icloud.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Jeff,Keller,jk@boxminer.io,"100,000.00","$20,000.00","$20,000.00",True I/O
Jeff,Maier,jeff@rapidreleasetech.com,"102,500.00","$20,500.00","$20,500.00",True I/O
Jeff,Rabe,rabefarms@midlands.net,"156,250.00","$31,250.00","$31,250.00",True I/O
Joe,Santos,jsantos@wlgore.com,"12,500.00","$2,500.00","$2,500.00",True I/O
Ken,Konecki,ken@dlbx.io,"500,000.00","$100,000.00","$100,000.00",True I/O
Ken,Thompson,ken@ktts.us,"250,000.00","$50,000.00","$50,000.00",True I/O
Kristina,Vaughan,sbaesthetics760@gmail.com,"15,000.00","$3,000.00","$3,000.00",True I/O
Leo,Cadenazzi,leocadenazzi@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Lisa B.,Koufman,lbkrealty@comcast.net,"250,000.00","$50,000.00","$50,000.00",True I/O
Marshall,Faulk,faulkmarshall8@gmail.com,"20,000.00","$4,000.00","$4,000.00",True I/O
Martin P.,Abelar,mpabelar@yahoo.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Michael,Broneau,mike.broneau@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Julian,Spaan,dv8tattoo@yahoo.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Nick,Cinelli,ncinelli22@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Paul,Lyons,paul.lyons904@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Paul,Wayne,paul@pwconsultinggroup.com,"33,500.00","$6,700.00","$6,700.00",True I/O
Pete,Cich,petecich@gmail.com,"15,000.00","$3,000.00","$3,000.00",True I/O
Ray,Mead,ray_mead@cox.net,"75,000.00","$15,000.00","$15,000.00",True I/O
Rodney,Lee,rod@prjkt-vet.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Scott,Contival,contivals@hotmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Scott,Norris,sn@lsjops.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Steven,Leach,sven720@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Steven,Schnall,schnall@onticholdings.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Steven,Scott,sscott49@gmail.com,"75,000.00","$15,000.00","$15,000.00",True I/O
Tom,Keenan,tfk481@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Justin,Walton,justin@letsgrowhemp.com,"550,000.00","$110,000.00","$110,000.00",True I/O
Warren,Clark,warrenbeijing@yahoo.com,"150,000.00","$30,000.00","$30,000.00",True I/O
Wesley,Campbell,beahero@shaw.ca,"150,000.00","$30,000.00","$30,000.00",True I/O
William,Hedden,adjustbill@aol.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Kathleen,Irwin,kathleen@teamvalor.com,"15,000.00","$3,000.00","$3,000.00",True I/O
Chad,Kirby,chad@kirbymgmt.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Joey,Pigg,millards99@comcast.net,"25,000.00","$5,000.00","$5,000.00",True I/O
Mark,Chester,chetkim@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Jeff,Maier,jeff50mil@gmail.com,"102,500.00","$20,500.00","$20,500.00",True I/O
Gary,McAdam,mcadamgary@gmail.com,"500,000.00","$100,000.00","$50,000.00",True I/O
Bill,Bostick,bosticklandservices@yahoo.com,"500,000.00","$100,000.00","$500,000.00",True I/O
Marie Elena,Teraskiewicz,met968@aol.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Elizabeth Fuller,Foundation,patrick.carlin@comcast.net,"500,000.00","$100,000.00","$100,000.00",True I/O
Patrick,Carlin,patrick@carlinassoc.com,"1,905,000.00","$268,000.00","$381,000.00",True I/O
John,James,john@venturestudioservices.com,"125,000.00",$0.00,"$25,000.00",True I/O
Nick,Twomey,ntwomail@gmail.com,"875,000.00","$175,000.00","$175,000.00",True I/O
Archie,Foor,afoor@foorconcrete.com,"85,000.00","$17,000.00","$17,000.00",True I/O
Hugh,Burnham,hugh@luminapr.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Thomas,Carter,thomas@dlbx.io,"5,000,000.00","$1,000,000.00","$1,000,000.00",True I/O
Bruce,Cook,wbcook@centurylink.net,"1,500,000.00","$100,000.00","$300,000.00",True I/O
Charles,Voltron,galactictourist@gmail.com,"100,000.00",,"$20,000.00",True I/O
Deal Box,Demo,demo@dealbox.io,"1,000,000.00","$200,000.00","$200,000.00",True I/O
Donna,Hashim,dmastra3@yahoo.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Eric,Girard,egirard27@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Joel,Comm,joelcomm@gmail.com,"275,000.00","$55,000.00","$55,000.00",True I/O
Debbie,Wapensky,d.wapensky@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Peter,Johnson,peter@capitaladvisornetwork.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Travis,Wright,tw@traviswright.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Jeff,Brusseau,jbrusseau@newportnational.biz,"15,000,000.00","$200,000.00","$300,000.00",True I/O
William,Holly,wholly@pattonre.com,"750,000.00","$150,000.00","$150,000.00",True I/O
Sumeet,Shrivastava,sumeetshrivastava@gmail.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Kenji,Scott,kenji@techsqp.com,"100,000.00",$0.00,"$20,000.00",True I/O
Jason,Bassili,carinebassili@gmail.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Carl,Savoia,savoiacarl4@gmail.com,"125,000.00","$25,000.00","$25,000.00",True I/O
Shane,Goodwin,shane.goodwin@tccs.org,"50,000.00","$10,000.00","$10,000.00",True I/O
Cesare,Fazari,fazari9@icloud.com,"500,000.00",,"$100,000.00",True I/O
Michael,Shearer,mikes@abcyork.com,"30,000.00","$6,000.00","$6,000.00",True I/O
Ferandell Family,Trust,paul@ferandelltenniscourts.com,"50,000.00",$0.00,"$10,000.00",True I/O
Vincent,Maher,vincent@vincentmaher.com,"500,000.00",$0.00,"$100,000.00",True I/O
Roger,Meras,serialcloser@yahoo.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Evie,Phillips,evie@creedscollective.com,"125,000.00","$25,000.00","$25,000.00",True I/O
John,Fleming,john.fleming@trueio.io,"250,000.00",$0.00,"$50,000.00",True I/O
Jey,Sokkappan,jey@aculeap.com,"100,000.00",$0.00,"$20,000.00",True I/O
Paul,Puskadi,hccpuskadi@gmail.com,"100,000.00",,"$20,000.00",True I/O
Ken,Konecki,ken@dealbox.io,"500,000.00","$100,000.00","$100,000.00",True I/O
Yaron,Assabi,yaron@dsg.co.za,"1,000,000.00",$0.00,"$200,000.00",True I/O
Richard,Calcaterra,rich.calcaterra@eeginc.com,"650,000.00","$130,000.00","$130,000.00",True I/O
Michael,Damico,punkrocklives@gmail.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Gilles,Helou,gilhelou@icloud.com,"1,500,000.00","$300,000.00","$300,000.00",True I/O
Roger,Netzer,rogerandvioleta@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Travis,Smith,nshore@kwic.com,"50,000.00",$0.00,"$10,000.00",True I/O
Lee,Krajian,lkrajian@pacbell.net,"125,000.00","$25,000.00","$25,000.00",True I/O
James,Jones,jim@purpetual.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Peter,Manthei,peter@themantheigroup.com,"1,250,000.00","$250,000.00","$250,000.00",True I/O
Robert Fleet,Fleet,fleet444@gmail.com,"75,000.00",,"$15,000.00",True I/O
Nick,Wilhelm,atlhomeimprovements@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Edward,McCarthy,edward@rafpg.com,"250,000.00","$50,000.00","$50,000.00",True I/O
Thomas,Mansor,thomasmansor@hotmail.com,"500,000.00","$100,000.00","$100,000.00",True I/O
Erik,Quisling,erikquisling@yahoo.com,"100,000.00",$0.00,"$20,000.00",True I/O
Mark,Porcello,markporcello@gmail.com,"435,000.00",$0.00,"$87,000.00",True I/O
Dillan,Mansor,mansor.dillan@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Dan,Kissick,dkissick13@gmail.com,"50,000.00","$10,000.00","$10,000.00",True I/O
Marquis,Hogue,marquishogue1@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Klein,Mansor,klein.mansor@yahoo.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Randy Jeannin,Jeannin,randyjeannin@gmail.com,"25,000.00","$5,000.00","$5,000.00",True I/O
Cody,Hartsock,cody@calicoastelectric.com,"50,000.00","$10,000.00","$50,000.00",True I/O
Erik,Grochowiak,erikg5004@gmail.com,"435,000.00",$0.00,"$87,000.00",True I/O
Gerard Verkuylen,Verkuylen,gverkuylen@gmail.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Joseph,Hittner,hfritz24@gmail.com,"200,000.00","$40,000.00","$40,000.00",True I/O
Ronnie ,Jones,ronniejonesac@yahoo.com,"100,000.00","$20,000.00","$20,000.00",True I/O
Zackary,Akin,zachary.paul.akin@gmail.com,"750,000.00","$150,000.00","$150,000.00",
Scott ,Campbell,canamconsl@gmail.com,"97,500.00","$19,500.00","$19,500.00",
Yassar,Almanaseer,almanaseer@aol.com,"50,000.00",,,`

// Parse CSV with proper quoted field handling
function parseCSV(content) {
  const lines = content.trim().split("\n")
  const headers = parseCSVLine(lines[0])
  const records = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue
    const values = parseCSVLine(line)
    const record = {}
    headers.forEach((header, idx) => {
      record[header.trim()] = values[idx]?.trim() || ""
    })
    records.push(record)
  }
  return records
}

function parseCSVLine(line) {
  const result = []
  let current = ""
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === "," && !inQuotes) {
      result.push(current)
      current = ""
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}

async function seedInvestors() {
  console.log("Parsing CSV data...")
  
  const records = parseCSV(CSV_DATA)

  console.log(`Parsed ${records.length} investor records`)

  const investors = records.map((row) => {
    const firstName = row["Name"] || ""
    const lastName = row["Last Name"] || ""
    const fullName = `${firstName} ${lastName}`.trim()

    return {
      name: fullName,
      email: row["Email"] || "",
      amount: parseCurrency(row["Inv. Amount"]),
      total_tokens: parseNumber(row["#Total Tokens"]),
      token_value: parseCurrency(row["Token Value"]),
      portfolio: row["Companies Invested"] || "True I/O",
      magic_token: generateMagicToken(),
      is_setup_complete: false,
      password_hash: null,
    }
  }).filter((inv) => inv.email) // Filter out records without email

  console.log(`Inserting ${investors.length} investors with valid emails...`)

  // Upsert investors (update if email exists, insert if new)
  const { data, error } = await supabase
    .from("investors")
    .upsert(investors, { 
      onConflict: "email",
      ignoreDuplicates: false 
    })
    .select()

  if (error) {
    console.error("Error inserting investors:", error)
    process.exit(1)
  }

  console.log(`Successfully seeded ${investors.length} investors!`)
  
  // Show first 5 magic links as examples
  const { data: samples } = await supabase
    .from("investors")
    .select("name, email, magic_token")
    .limit(5)

  if (samples) {
    console.log("\nExample magic links:")
    samples.forEach((inv) => {
      console.log(`  ${inv.name} (${inv.email}): ?token=${inv.magic_token}`)
    })
  }
}

seedInvestors()
