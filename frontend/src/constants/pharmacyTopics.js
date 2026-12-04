/**
 * Final year project topics for the Faculty of Pharmaceutical Sciences.
 * Six departments, ten topics each. Studies use one clinic, shop, pack or
 * teaching-laboratory method a student can finish in a session, after
 * ethics clearance where people or records are involved.
 * The student chooses the town.
 */
const t = (slug, title, department, summary, description, focus, keywords) => ({
  slug,
  title,
  field: "pharmacy",
  faculty: "Faculty of Pharmaceutical Sciences",
  department,
  summary,
  description,
  focus,
  keywords,
});

const CLINICAL = "Clinical Pharmacy and Pharmacy Practice";
const CHEM = "Pharmaceutical and Medicinal Chemistry";
const MICRO = "Pharmaceutical Microbiology and Biotechnology";
const PHARMACEUTICS = "Pharmaceutics and Industrial Pharmacy";
const COGNOSY = "Pharmacognosy and Drug Development";
const TOX = "Pharmacology and Toxicology";

export const PHARMACY_TOPICS = [
  t(
    "inhaler-technique-among-asthma-clinic-patients",
    "Inhaler Technique among Patients at the Asthma Clinic",
    CLINICAL,
    "Watches patients use their inhaler and scores the steps against a short checklist.",
    [
      "An inhaler that is shaken, loaded and breathed in wrongly delivers little drug. This project asks consenting patients at the asthma clinic to show how they use their own inhaler, and scores the steps on a checklist the department agrees before the clinic starts.",
      "Report the share who complete every step, and the step missed most often. Record the device type. The sample is patients who attend on the study days and agree to be watched.",
    ],
    [
      "Watch inhaler use in consenting asthma-clinic patients",
      "Score each step on an agreed checklist",
      "Report the step missed most often, by device type",
    ],
    "inhaler technique, asthma, clinical pharmacy final year project, counselling, FinalYearNG",
  ),
  t(
    "missed-antihypertensive-doses-in-the-past-week",
    "Missed Antihypertensive Doses Reported over the Past Week",
    CLINICAL,
    "Asks patients on blood-pressure medicines how many doses they missed in seven days, and why.",
    [
      "Blood pressure stays high when doses are missed, and the reason is often on the tip of the patient tongue. This project interviews consenting patients at the medical clinic who are on at least one antihypertensive, and asks about the past seven days.",
      "Record the drug names from the card, the number of missed doses, and the reason: cost, side effect, feeling well, or a forgotten time. Report the share who missed at least one dose. The week is self-reported.",
    ],
    [
      "Interview patients on antihypertensive medicines about the past seven days",
      "Record missed doses and the reason given",
      "Report the share who missed at least one dose",
    ],
    "adherence, antihypertensive, clinical pharmacy final year project, missed doses, FinalYearNG",
  ),
  t(
    "drug-pairs-on-outpatient-prescriptions",
    "Drug Pairs on Outpatient Prescriptions Checked against a Short Interaction List",
    CLINICAL,
    "Reviews outpatient prescriptions for a short list of drug pairs the department treats as interactions.",
    [
      "Busy clinics print long prescriptions, and a few pairs deserve a second look. This project reviews anonymised outpatient prescriptions over two weeks and flags pairs on a list agreed with the supervisor before scoring starts.",
      "Report how often each pair appears, and whether the notes show that anyone adjusted the prescription. The list is the method. Pairs off the list are not called interactions in the write-up.",
    ],
    [
      "Review outpatient prescriptions over two weeks",
      "Flag pairs on a list agreed before the audit",
      "Record whether the note shows any change to the prescription",
    ],
    "drug interaction, outpatient prescription, clinical pharmacy final year project, audit, FinalYearNG",
  ),
  t(
    "discharge-medicines-patients-can-name",
    "Discharge Medicines Patients Can Name on the Day They Leave",
    CLINICAL,
    "Asks patients on the day of discharge to name each medicine, the dose and what it is for.",
    [
      "Discharge counselling only works if the patient can still name the medicines at the door. This project interviews consenting patients on the day of discharge, with the discharge prescription in view of the student but hidden until after the patient answers.",
      "Score each medicine as named, partly named or missed, and record whether the patient can state the dose. Report the share who name every medicine. Patients who leave before the interview are counted as not seen.",
    ],
    [
      "Interview patients on the day of discharge about their medicines",
      "Score drug name, dose and purpose against the prescription",
      "Report patients who name every medicine",
    ],
    "discharge counselling, medication knowledge, clinical pharmacy final year project, FinalYearNG",
  ),
  t(
    "insulin-injection-steps-in-the-diabetic-clinic",
    "Insulin Injection Steps Shown by Patients in the Diabetic Clinic",
    CLINICAL,
    "Asks patients on insulin to demonstrate an injection and scores site, mixing and needle handling.",
    [
      "Insulin fails when the dose is drawn wrongly or injected into the same spot every day. This project asks consenting patients who use insulin to demonstrate their usual steps with their own device, and scores site rotation, mixing of cloudy insulin, and needle disposal.",
      "Report the steps completed and the step missed most often. Do not ask anyone to inject if they have already taken the dose that day. The clinic days define the sample.",
    ],
    [
      "Observe insulin preparation and injection steps in consenting patients",
      "Score site, mixing and needle handling on one checklist",
      "Report the step missed most often",
    ],
    "insulin injection, diabetes, clinical pharmacy final year project, technique, FinalYearNG",
  ),
  t(
    "reading-the-age-band-on-an-antimalarial-pack",
    "Whether Caregivers Can Read the Age Band on an Antimalarial Pack",
    CLINICAL,
    "Shows caregivers a common artemisinin pack and asks which age band they would use for a stated child.",
    [
      "Artemisinin packs are split by age, and the wrong column is a wrong dose. This project shows caregivers at a primary health centre one common pack, states a child age, and asks them to point to the dose and the number of days.",
      "Score the answer against the pack insert. Report the share correct, and the errors of age band and of duration separately. The test uses the insert as the key.",
    ],
    [
      "Show caregivers one antimalarial pack and a stated child age",
      "Ask them to point to the dose and the number of days",
      "Score the answer against the pack insert",
    ],
    "artemisinin pack, age band, caregivers, clinical pharmacy final year project, malaria, FinalYearNG",
  ),
  t(
    "adverse-reaction-reporting-among-intern-pharmacists",
    "Adverse Reaction Reporting among Intern Pharmacists",
    CLINICAL,
    "Asks intern pharmacists what they would report as an adverse reaction and whether they have sent a form.",
    [
      "The pharmacovigilance form sits with the pharmacy, and interns are the staff who see patients at the window. This project uses a short questionnaire among intern pharmacists at the teaching hospital on what they would report, where the form is, and whether they have submitted one.",
      "Report knowledge items separately from practice. The sample is interns who agree to answer during the study weeks.",
    ],
    [
      "Questionnaire intern pharmacists on adverse-reaction reporting",
      "Ask whether they have submitted a form",
      "Separate knowledge items from practice items",
    ],
    "adverse drug reaction, pharmacovigilance, intern pharmacists, clinical pharmacy final year project, FinalYearNG",
  ),
  t(
    "medicines-brought-from-home-at-admission",
    "Medicines Patients Bring from Home at Hospital Admission",
    CLINICAL,
    "Lists the medicines patients are taking at home and checks which of them appear on the admission drug chart.",
    [
      "Drugs taken at home disappear from the story when the admission chart is written. This project, with ward permission, asks consenting patients admitted within the past day which medicines they use at home, and compares that list with the first drug chart.",
      "Report medicines named at home that are missing from the chart, and chart medicines the patient does not recognise. A bag of packs shown by the patient is recorded as seen. The sample is the wards and days agreed with the unit.",
    ],
    [
      "Ask newly admitted patients which medicines they take at home",
      "Compare that list with the first drug chart",
      "Record packs the patient can show",
    ],
    "medication reconciliation, admission, clinical pharmacy final year project, drug chart, FinalYearNG",
  ),
  t(
    "how-households-store-reconstituted-suspensions",
    "How Households Store a Reconstituted Antibiotic Suspension",
    CLINICAL,
    "Asks caregivers where they keep a reconstituted suspension and whether they finish the days on the label.",
    [
      "Reconstituted antibiotic suspensions are meant for a few days in a cool place, and many homes have no refrigerator. This project interviews caregivers who were dispensed a suspension in the past two weeks, at the hospital pharmacy or a named community pharmacy, about storage, the measuring device, and whether the course was finished.",
      "Report refrigerator, cupboard and other storage, and the share who stopped early. Storage is what caregivers say. The pharmacies and days should be named.",
    ],
    [
      "Interview caregivers dispensed a suspension in the past two weeks",
      "Record where the bottle is kept and the measuring device",
      "Report early stops and the reason given",
    ],
    "reconstituted suspension, storage, caregivers, clinical pharmacy final year project, FinalYearNG",
  ),
  t(
    "counselling-time-at-the-hospital-pharmacy-window",
    "Time Spent on Counselling at the Hospital Pharmacy Window",
    CLINICAL,
    "Times how long the pharmacist speaks with each patient at an outpatient window, and whether the dose was said aloud.",
    [
      "A labelled pack is not counselling if nobody says the dose. This project times encounters at one outpatient pharmacy window over agreed sessions, and records whether the dose, the frequency and a warning were spoken.",
      "Report the median time and the share of encounters in which the dose was said aloud. Do not name staff. Tell the pharmacy head before the timing starts. Patients who collect and leave without a word are a category of their own.",
    ],
    [
      "Time outpatient pharmacy encounters over agreed sessions",
      "Record whether dose, frequency and a warning were spoken",
      "Report the median time without naming staff",
    ],
    "pharmacy counselling, waiting time, outpatient pharmacy, clinical pharmacy final year project, FinalYearNG",
  ),
  t(
    "paracetamol-content-of-three-tablet-brands",
    "Paracetamol Content of Three Tablet Brands against the Label",
    CHEM,
    "Assays paracetamol in three tablet brands with the department method and compares each result with the label claim.",
    [
      "Tablet brands sold side by side do not always contain the amount printed on the pack. This project buys three paracetamol brands from licensed pharmacies in one town on one day and assays the content with the method the pharmaceutical chemistry laboratory already teaches.",
      "Report the mean of the stated replicates as a percentage of the label claim. Name the brands and the method. A result outside the limits the department quotes from the pharmacopoeia is reported as such, for these packs.",
    ],
    [
      "Buy three paracetamol brands on one day from licensed pharmacies",
      "Assay content with the departmental method and stated replicates",
      "Compare each result with the label claim",
    ],
    "paracetamol assay, label claim, pharmaceutical chemistry final year project, tablets, FinalYearNG",
  ),
  t(
    "metronidazole-tablet-assay-from-patent-shops",
    "Metronidazole Tablet Assay of Packs Bought from Patent Medicine Shops",
    CHEM,
    "Compares the metronidazole content of packs from patent medicine shops with the amount stated on the label.",
    [
      "Metronidazole is sold widely, and the pack in a patent shop is what many patients actually take. This project buys metronidazole tablets from patent medicine shops in one district and assays them with the departmental method.",
      "Report content as a percentage of the label claim, and record the NAFDAC number and expiry printed on each pack. Packs with no NAFDAC number are reported as unnumbered. The district and the day of purchase define the sample.",
    ],
    [
      "Buy metronidazole tablets from shops in one district",
      "Record NAFDAC number, expiry and label strength",
      "Assay content and compare it with the label claim",
    ],
    "metronidazole, assay, patent medicine shop, pharmaceutical chemistry final year project, FinalYearNG",
  ),
  t(
    "ph-of-vitamin-c-syrups-from-three-brands",
    "pH of Vitamin C Syrups from Three Brands",
    CHEM,
    "Measures the pH of three vitamin C syrup brands and records any colour or smell change against a fresh bottle.",
    [
      "Vitamin C syrups are acidic, and a brand that has drifted may also have lost ascorbic acid. This project measures pH of three brands with the laboratory pH meter, on unopened bottles bought the same day, and notes colour against the description on the pack.",
      "Report the pH of each brand and the number of bottles. If the department assay for ascorbic acid is available in the same session, add it and say so. The comparison is these bottles.",
    ],
    [
      "Buy unopened vitamin C syrups of three brands on one day",
      "Measure pH with the laboratory meter",
      "Note colour against the pack description",
    ],
    "vitamin C syrup, pH, pharmaceutical chemistry final year project, brands, FinalYearNG",
  ),
  t(
    "ibuprofen-identity-and-content-in-three-brands",
    "Identity and Content of Ibuprofen in Three Tablet Brands",
    CHEM,
    "Confirms ibuprofen in three brands by the department identity test and assays the content against the label.",
    [
      "Pain tablets are substituted in informal markets often enough that identity belongs beside the assay. This project runs the identity test the pharmaceutical chemistry practical already uses, then assays ibuprofen content in three brands bought from licensed pharmacies.",
      "Report identity as pass or fail for each brand, and content as a percentage of the label. Name the test. The packs are the sample.",
    ],
    [
      "Run the departmental identity test on three ibuprofen brands",
      "Assay content against the label claim",
      "Report identity and content for each brand",
    ],
    "ibuprofen, identity test, assay, pharmaceutical chemistry final year project, FinalYearNG",
  ),
  t(
    "moisture-in-amoxicillin-powder-for-reconstitution",
    "Moisture in Amoxicillin Powders for Reconstitution",
    CHEM,
    "Measures loss on drying of amoxicillin powders from three brands before any water is added.",
    [
      "Powder for reconstitution cakes when it has taken up water, and the dose after mixing becomes uncertain. This project measures moisture, by the loss-on-drying method the department teaches, in three unopened amoxicillin brands bought the same day.",
      "Report the moisture for each brand and whether the powder was free-flowing or caked when opened. The pharmacopoeial limit the department quotes should be stated. These bottles are the sample.",
    ],
    [
      "Open three unopened amoxicillin powder brands bought the same day",
      "Measure moisture by the departmental drying method",
      "Note whether the powder was caked",
    ],
    "amoxicillin powder, moisture, loss on drying, pharmaceutical chemistry final year project, FinalYearNG",
  ),
  t(
    "folic-acid-tablet-content-against-the-label",
    "Folic Acid Content of Tablets Used in Antenatal Care",
    CHEM,
    "Assays folic acid tablets from the hospital pharmacy and from two outside shops against the label claim.",
    [
      "Folic acid is handed out at booking, and the tablet the woman continues with may come from outside the hospital. This project assays folic acid in packs from the hospital pharmacy and from two community pharmacies, using the departmental method.",
      "Report content as a percentage of the label for each source. Record expiry and batch. The claim is about these packs, collected on stated days.",
    ],
    [
      "Collect folic acid packs from the hospital pharmacy and two shops",
      "Assay content with the departmental method",
      "Compare each result with the label claim",
    ],
    "folic acid, assay, antenatal, pharmaceutical chemistry final year project, label claim, FinalYearNG",
  ),
  t(
    "physical-defects-and-expiry-of-antimalarial-packs",
    "Expiry Dates and Physical Defects on Antimalarial Packs in One Market",
    CHEM,
    "Checks antimalarial packs in one market for expiry, broken seals and a printed NAFDAC number.",
    [
      "A patient cannot assay a tablet, but expiry, a broken seal and a missing NAFDAC number are visible. This project inspects artemisinin combination packs on sale in one market on one day and records those three items, plus the strength printed.",
      "Report the share expired or within a month of expiry, the share with a damaged seal, and the share with no NAFDAC number. Sellers who refuse an inspection are counted. No chemical assay is required for this audit.",
    ],
    [
      "Inspect antimalarial packs on sale in one market on one day",
      "Record expiry, seal and NAFDAC number",
      "Report expired, damaged and unnumbered packs",
    ],
    "antimalarial, expiry, NAFDAC number, pharmaceutical chemistry final year project, market, FinalYearNG",
  ),
  t(
    "sodium-content-of-ors-sachets-against-the-label",
    "Sodium Content of Oral Rehydration Sachets against the Label",
    CHEM,
    "Assays sodium in ORS sachets of three brands and compares the result with the figure printed on the sachet.",
    [
      "Oral rehydration sachets are mixed at home, and the sodium on the label is the figure caregivers never see checked. This project assays sodium in three brands with the laboratory method and compares it with the labelled amount per litre after the stated dilution.",
      "Use more than one sachet of each brand. Report the mean as a percentage of the label. Sachets with no sodium figure are reported as unlabelled and still assayed.",
    ],
    [
      "Assay sodium in three ORS brands with the laboratory method",
      "Prepare the comparison from the dilution stated on the sachet",
      "Report the result as a percentage of the labelled amount",
    ],
    "oral rehydration salts, sodium, assay, pharmaceutical chemistry final year project, FinalYearNG",
  ),
  t(
    "co-trimoxazole-suspension-content-of-three-brands",
    "Co-trimoxazole Content of Three Paediatric Suspensions",
    CHEM,
    "Assays co-trimoxazole in three paediatric suspensions and compares each result with the label strength.",
    [
      "Paediatric co-trimoxazole is dosed by volume, so a weak suspension is a wrong dose even when the teaspoon is right. This project assays three brands with the departmental method and records the labelled strength per 5 ml.",
      "Shake as the label directs before sampling. Report content as a percentage of the label, with the stated replicates. Name the brands. The bottles bought that day are the sample.",
    ],
    [
      "Buy three co-trimoxazole suspensions on one day",
      "Assay content after shaking as the label directs",
      "Compare each result with the labelled strength per 5 ml",
    ],
    "co-trimoxazole, suspension assay, pharmaceutical chemistry final year project, paediatric, FinalYearNG",
  ),
  t(
    "salicylic-acid-limit-test-on-aspirin-tablets",
    "Free Salicylic Acid in Three Aspirin Tablet Brands",
    CHEM,
    "Runs the departmental limit test for free salicylic acid on three aspirin brands and records pass or fail.",
    [
      "Aspirin hydrolyses to salicylic acid on poor storage, and the limit test is a standard pharmaceutical chemistry practical. This project buys three aspirin brands, notes whether they were stored in the sun at the point of sale, and runs the limit test the department already teaches.",
      "Report pass or fail for each brand and the storage observed at purchase. Name the test. The result applies to these packs.",
    ],
    [
      "Buy three aspirin brands and note storage at the point of sale",
      "Run the departmental free-salicylic-acid limit test",
      "Report pass or fail for each brand",
    ],
    "aspirin, salicylic acid, limit test, pharmaceutical chemistry final year project, FinalYearNG",
  ),
  t(
    "microbial-count-in-reconstituted-antibiotic-powders",
    "Microbial Count in Reconstituted Antibiotic Powders over Five Days",
    MICRO,
    "Compares the microbial count of a reconstituted antibiotic on the day of mixing and after five days at room temperature.",
    [
      "Caregivers keep reconstituted powders on a shelf for days. This project reconstitutes two brands with sterile water in the teaching laboratory, counts viable organisms with the departmental plate method on the day of mixing, and repeats the count after five days at room temperature.",
      "Report the counts at both times. State the room temperature if a thermometer is available. The brands and the method should be named. This is a laboratory comparison of these bottles.",
    ],
    [
      "Reconstitute two antibiotic powder brands with sterile water",
      "Count organisms on day 0 and day 5 with the departmental plate method",
      "Report both counts and the storage temperature",
    ],
    "reconstituted antibiotic, microbial count, pharmaceutical microbiology final year project, FinalYearNG",
  ),
  t(
    "microbial-load-of-herbal-mixtures-in-a-market",
    "Microbial Load of Herbal Mixtures Sold in One Market",
    MICRO,
    "Counts bacteria and fungi in herbal mixtures bought the same morning from one herb market.",
    [
      "Herbal mixtures are drunk without a listed preservative, and the bottle has often been open on the stall. This project buys mixtures from one herb market on one morning and runs total bacterial and fungal counts with the methods the pharmaceutical microbiology laboratory teaches.",
      "Record whether the bottle was sealed. Report counts by sample. Name the market. A high count is a description of these bottles, and the write-up should not name a seller.",
    ],
    [
      "Buy herbal mixtures from one market on one morning",
      "Run bacterial and fungal counts with the departmental methods",
      "Note which bottles were already open",
    ],
    "herbal mixture, microbial load, pharmaceutical microbiology final year project, market, FinalYearNG",
  ),
  t(
    "mould-in-opened-paediatric-syrups",
    "Mould in Paediatric Syrups after the Labelled In-Use Period",
    MICRO,
    "Examines paediatric syrups stored as the label allows, at the end of the stated in-use period, for visible mould and a plate count.",
    [
      "A syrup label states how long the bottle may be used after opening. This project opens three paediatric syrup brands in the laboratory, stores them as the label says, and at the end of that period looks for visible mould and runs a fungal count.",
      "Include a bottle examined on the day of opening as the baseline. Report which brands show growth. The storage place and the period are taken from the label and written in the methods.",
    ],
    [
      "Open three paediatric syrups and store them as the label directs",
      "Inspect for mould and run a fungal count at the end of the in-use period",
      "Compare with a count from the day of opening",
    ],
    "paediatric syrup, mould, in-use period, pharmaceutical microbiology final year project, FinalYearNG",
  ),
  t(
    "settle-plates-in-the-compounding-room",
    "Settle-Plate Counts in the Compounding Room and a Corridor",
    MICRO,
    "Exposes settle plates in the compounding laboratory and in a nearby corridor for the same time.",
    [
      "Compounding assumes cleaner air than a corridor, and a settle plate is a check a student can run. This project exposes plates in the compounding room and in a corridor for the same stated minutes, during a practical session, using the medium the department already pours.",
      "Count colonies after the incubation the practical uses. Report the two sites separately. One session is the sample, and the time of day should be written down.",
    ],
    [
      "Expose settle plates in the compounding room and a corridor",
      "Incubate them by the departmental practical method",
      "Compare colony counts between the two sites",
    ],
    "settle plate, compounding room, pharmaceutical microbiology final year project, air sample, FinalYearNG",
  ),
  t(
    "water-used-to-reconstitute-powders-at-a-pharmacy",
    "Microbial Quality of Water a Pharmacy Uses to Reconstitute Powders",
    MICRO,
    "Tests the water a community pharmacy uses for reconstitution for coliforms, with the pharmacy permission.",
    [
      "Some pharmacies reconstitute powders with water that is not sterile. This project, with the pharmacist permission, samples the water actually used for reconstitution in one community pharmacy over agreed days and tests it for coliforms by the method the teaching laboratory uses.",
      "Report the share of samples that grow coliforms. Name the test. The pharmacy is one site, and the days should be listed. Tell the pharmacist the result.",
    ],
    [
      "Sample reconstitution water at one pharmacy on agreed days",
      "Test for coliforms with the teaching-laboratory method",
      "Report the result to the pharmacist",
    ],
    "reconstitution water, coliforms, pharmaceutical microbiology final year project, community pharmacy, FinalYearNG",
  ),
  t(
    "antibiotic-choice-knowledge-among-pharmacy-interns",
    "Antibiotic Choice Knowledge among Pharmacy Interns",
    MICRO,
    "Gives pharmacy interns short case vignettes and scores the antibiotic choice against a named guideline.",
    [
      "Interns counsel patients who arrive with an antibiotic prescription, and a vignette shows whether the choice matches a guideline. This project uses short written cases, agreed with the supervisor, and scores the antibiotic and duration against one named guideline.",
      "Report the share of answers that match, by case. Participation is voluntary. The guideline name and year should appear in the methods.",
    ],
    [
      "Set short antibiotic-choice vignettes for pharmacy interns",
      "Score answers against one named guideline",
      "Report matching answers by case",
    ],
    "antibiotic stewardship, pharmacy interns, vignette, pharmaceutical microbiology final year project, FinalYearNG",
  ),
  t(
    "nozzle-contamination-of-multi-dose-eye-drops",
    "Nozzle Contamination of Multi-dose Eye Drops in a Clinic",
    MICRO,
    "Swabs the nozzles of in-use multi-dose eye drops in one clinic and cultures them with the teaching method.",
    [
      "A shared eye-drop bottle picks up organisms from the eyelid and the nozzle. This project, with clinic permission, swabs the nozzles of in-use multi-dose eye drops on one day and cultures the swabs with the method the pharmaceutical microbiology laboratory already uses.",
      "Record how long the bottle has been open if the label or the nurse can say. Report the share of nozzles that grow, without naming patients. Drop the bottle from use if the clinic asks, once the swab is taken.",
    ],
    [
      "Swab nozzles of in-use eye drops in one clinic",
      "Culture swabs with the teaching-laboratory method",
      "Record how long each bottle has been open",
    ],
    "eye drops, nozzle contamination, pharmaceutical microbiology final year project, clinic, FinalYearNG",
  ),
  t(
    "hand-swabs-before-a-compounding-practical",
    "Hand Swabs of Students before a Compounding Practical",
    MICRO,
    "Swabs the hands of consenting students before a compounding practical and after they wash.",
    [
      "Compounding starts with clean hands, and a before-and-after swab makes that visible. This project swabs the dominant hand of consenting students as they enter one practical, and again after they wash, and plates both with the departmental method.",
      "Report the share whose colony count fell after washing. Do not name students. The practical session is the sample.",
    ],
    [
      "Swab hands before and after washing in one practical",
      "Plate both swabs with the departmental method",
      "Report how many counts fell, without naming students",
    ],
    "hand swab, compounding, pharmaceutical microbiology final year project, students, FinalYearNG",
  ),
  t(
    "microbial-limit-of-paediatric-paracetamol-syrups",
    "Microbial Counts in Unopened Paediatric Paracetamol Syrups",
    MICRO,
    "Runs a microbial count on unopened paracetamol syrups of three brands on the day of purchase.",
    [
      "A syrup should meet a microbial limit before anyone opens it. This project buys unopened paediatric paracetamol syrups of three brands and runs total aerobic and fungal counts with the methods the department teaches.",
      "Compare the counts with the limit the department quotes. Report each brand. Bottles bought that day are the sample, and the shop type should be recorded.",
    ],
    [
      "Buy unopened paracetamol syrups of three brands",
      "Run aerobic and fungal counts with the departmental methods",
      "Set the counts beside the limit the department quotes",
    ],
    "paracetamol syrup, microbial limit, pharmaceutical microbiology final year project, FinalYearNG",
  ),
  t(
    "which-symptoms-patent-vendors-say-need-an-antibiotic",
    "Symptoms for Which Patent Medicine Vendors Say an Antibiotic Is Needed",
    MICRO,
    "Asks vendors in one district which of a short symptom list they would treat with an antibiotic.",
    [
      "Patent medicine vendors are often the first stop for a cough or a fever. This project interviews vendors in one district with a short list of symptoms and asks which ones they would meet with an antibiotic, and which antibiotic they name.",
      "Report the symptoms most often linked to an antibiotic. Do not coach a dose. The district sample is the limit of the claim, and vendor names stay off the sheet.",
    ],
    [
      "Interview patent medicine vendors in one district",
      "Ask which listed symptoms they would treat with an antibiotic",
      "Record the antibiotic named, without collecting a dose recipe",
    ],
    "patent medicine vendor, antibiotic, symptoms, pharmaceutical microbiology final year project, FinalYearNG",
  ),
  t(
    "disintegration-time-of-three-paracetamol-brands",
    "Disintegration Time of Three Paracetamol Tablet Brands",
    PHARMACEUTICS,
    "Measures disintegration time of three paracetamol brands in the departmental apparatus.",
    [
      "A tablet that does not break up cannot release its drug. This project measures disintegration time of three paracetamol brands with the apparatus and medium the pharmaceutics laboratory already uses, on tablets from unopened packs.",
      "Report the time for each brand against the limit the department quotes. Name the apparatus. The packs bought for the test are the sample.",
    ],
    [
      "Buy unopened packs of three paracetamol brands",
      "Run disintegration tests with the departmental apparatus",
      "Compare each time with the limit the department quotes",
    ],
    "disintegration time, paracetamol, pharmaceutics final year project, tablets, FinalYearNG",
  ),
  t(
    "weight-variation-of-tablets-packed-from-bulk",
    "Weight Variation of Tablets Packed from Bulk Tins",
    PHARMACEUTICS,
    "Weighs tablets supplied from bulk tins in pharmacies and compares the weights with a stated pharmacopoeial range.",
    [
      "Tablets counted from a bulk tin have no individual label, and light tablets change the dose. This project collects paracetamol or a named drug supplied from bulk, with the pharmacy permission, and weighs a stated number from each source on the analytical balance.",
      "Report the mean, the range and how many tablets fall outside the variation the department quotes. Name the sources. Tablets are not removed if the pharmacy refuses.",
    ],
    [
      "Collect tablets dispensed from bulk at consenting pharmacies",
      "Weigh a stated number from each source",
      "Report tablets outside the departmental variation limit",
    ],
    "weight variation, bulk tablets, pharmaceutics final year project, dispensing, FinalYearNG",
  ),
  t(
    "household-teaspoons-used-for-paediatric-suspensions",
    "Volumes Delivered by Household Teaspoons Used for Suspensions",
    PHARMACEUTICS,
    "Measures the volume a household teaspoon holds when caregivers say they use it for a 5 ml dose.",
    [
      "Many homes dose suspensions with a kitchen teaspoon and call it 5 ml. This project asks caregivers to bring the spoon they use, fills it the way they do, and measures the volume in a graduated cylinder.",
      "Report the mean volume and the share under 4 ml and over 6 ml. A spoon the caregiver does not bring is recorded as not measured. The clinic or pharmacy days define who is asked.",
    ],
    [
      "Ask caregivers for the spoon they use for suspensions",
      "Measure the volume they pour",
      "Report the share far from 5 ml",
    ],
    "teaspoon, paediatric dose, suspension, pharmaceutics final year project, volume, FinalYearNG",
  ),
  t(
    "dose-cups-supplied-in-suspension-packs",
    "Whether Caregivers Can Measure 5 ml with the Cup in the Pack",
    PHARMACEUTICS,
    "Watches caregivers measure 5 ml in the cup supplied with a suspension and records the volume.",
    [
      "The cup in the box is only useful if the caregiver fills it to the line. This project asks consenting caregivers to measure 5 ml into the supplied cup, then tips that volume into a cylinder.",
      "Report the share within a band the supervisor sets, for example within 1 ml of 5. Note cups with no line. The pharmacy where the packs were dispensed should be named.",
    ],
    [
      "Ask caregivers to measure 5 ml with the supplied cup",
      "Check the poured volume in a cylinder",
      "Note cups that have no fill line",
    ],
    "dose cup, 5 ml, suspension, pharmaceutics final year project, caregivers, FinalYearNG",
  ),
  t(
    "nafdac-number-and-expiry-on-antimalarial-packs",
    "NAFDAC Number, Batch and Expiry on Antimalarial Primary Packs",
    PHARMACEUTICS,
    "Scores antimalarial packs in licensed pharmacies for NAFDAC number, batch, expiry and manufacturer name.",
    [
      "A complete primary pack is the first quality check before any assay. This project inspects artemisinin packs on the shelves of licensed pharmacies in one district and scores NAFDAC number, batch, expiry and manufacturer name as present or absent.",
      "Report the share complete, and the item missing most often. Packs within a month of expiry are counted separately. The pharmacies and the day should be listed.",
    ],
    [
      "Inspect antimalarial packs in licensed pharmacies in one district",
      "Score NAFDAC number, batch, expiry and manufacturer",
      "Count packs close to expiry",
    ],
    "primary pack, NAFDAC, expiry, pharmaceutics final year project, antimalarial, FinalYearNG",
  ),
  t(
    "caregivers-following-reconstitution-instructions",
    "Whether Caregivers Can Follow Reconstitution Instructions on the Label",
    PHARMACEUTICS,
    "Asks caregivers to point to the water line and the dose on a powder-for-reconstitution label.",
    [
      "The dose of a powder depends on adding the right volume of water. This project shows caregivers an unopened powder label and asks them to point to how much water to add and what volume to give a child of a stated age.",
      "Score both answers against the label. Report the share who get the water volume right and the share who get the dose right. The label is the key, and the interview happens at the point of dispensing.",
    ],
    [
      "Show caregivers a powder label at the point of dispensing",
      "Ask them to point to the water volume and the child dose",
      "Score both answers against that label",
    ],
    "reconstitution, label comprehension, pharmaceutics final year project, caregivers, FinalYearNG",
  ),
  t(
    "ph-of-three-antacid-suspensions",
    "pH of Three Antacid Suspensions after Shaking",
    PHARMACEUTICS,
    "Measures the pH of three antacid suspensions immediately after shaking as the label directs.",
    [
      "Antacid suspensions settle, and the pH of the dose depends on shaking. This project measures pH of three brands with the laboratory meter, immediately after shaking as the label says, and again after thirty minutes standing.",
      "Report both readings for each brand. Name the meter. The bottles are bought on one day from licensed pharmacies.",
    ],
    [
      "Shake three antacid brands as the label directs and measure pH",
      "Repeat the reading after thirty minutes standing",
      "Report both values for each brand",
    ],
    "antacid suspension, pH, shaking, pharmaceutics final year project, FinalYearNG",
  ),
  t(
    "broken-seals-and-leaking-syrup-bottles",
    "Broken Seals and Leaks in Syrup Bottles on Pharmacy Shelves",
    PHARMACEUTICS,
    "Inspects syrup bottles in community pharmacies for a broken seal, a leak or a cracked cap.",
    [
      "A broken seal on a syrup is a pharmaceutics defect a student can see without an assay. This project inspects paediatric and adult syrups on the shelves of community pharmacies in one district and records seal, leak and cap faults.",
      "Report the share with any fault, by pharmacy, without naming the business in the published table if the supervisor prefers codes. Pharmacies that refuse are counted as not inspected.",
    ],
    [
      "Inspect syrup bottles on community-pharmacy shelves in one district",
      "Record broken seals, leaks and cracked caps",
      "Report the share with a fault",
    ],
    "syrup seal, leakage, packaging, pharmaceutics final year project, community pharmacy, FinalYearNG",
  ),
  t(
    "dispersible-tablets-versus-ordinary-tablets-for-children",
    "Caregiver Ease of Use: Dispersible Tablets and Ordinary Tablets",
    PHARMACEUTICS,
    "Asks caregivers who have used both a dispersible tablet and an ordinary tablet which one they can dose more easily.",
    [
      "Dispersible tablets were introduced so caregivers would stop crushing adult tablets. This project interviews caregivers at a primary health centre who have used both forms and asks which they find easier, what water they add, and which problems they meet.",
      "Report the preferred form and the problems named, including bitter taste and an unclear volume of water. The sample is caregivers who have used both.",
    ],
    [
      "Interview caregivers who have used both tablet forms",
      "Record which form they find easier and why",
      "Note problems with taste and water volume",
    ],
    "dispersible tablet, paediatric formulation, pharmaceutics final year project, caregivers, FinalYearNG",
  ),
  t(
    "weight-variation-in-a-student-capsule-fill",
    "Weight Variation in Capsules Filled during a Student Practical",
    PHARMACEUTICS,
    "Weighs capsules filled by students in one practical and reports how many fall outside the class target.",
    [
      "Capsule filling is a pharmaceutics practical, and the useful result is how far the fills stray from the target weight. This project, with the class consent, weighs a stated number of capsules from one practical after the excess powder is wiped, and compares them with the target the practical set.",
      "Report the mean and the share outside the range the department accepts for that practical. Do not name students. One practical session is the sample.",
    ],
    [
      "Weigh capsules filled in one consented practical",
      "Compare each weight with the practical target",
      "Report the share outside the accepted range",
    ],
    "capsule filling, weight variation, pharmaceutics final year project, practical, FinalYearNG",
  ),
  t(
    "plants-sold-for-malaria-in-a-herb-market",
    "Plants Sold for Malaria in One Herb Market",
    COGNOSY,
    "Records the local names, plant parts and preparation of materials sellers offer for malaria.",
    [
      "Herb sellers have a stable list of plants they give for fever, and that list is the pharmacognosy starting point. This project interviews sellers in one herb market about what they sell for malaria, the local name, the plant part, and how the buyer is told to prepare it.",
      "Report each material with the part used. Where a seller allows a photograph or a sample, the department can add a scientific name later. Seller names stay off the sheet. The market and the number of sellers define the sample.",
    ],
    [
      "Interview herb sellers in one market about plants sold for malaria",
      "Record local name, plant part and preparation",
      "List materials without naming sellers",
    ],
    "medicinal plants, malaria, herb market, pharmacognosy final year project, FinalYearNG",
  ),
  t(
    "foreign-matter-and-moisture-in-market-bitter-leaf",
    "Foreign Matter and Moisture in Dried Bitter Leaf from Two Markets",
    COGNOSY,
    "Measures foreign matter and moisture in dried Vernonia amygdalina bought from two markets on the same day.",
    [
      "Dried bitter leaf on a stall includes stems, grit and water. This project buys Vernonia amygdalina from two markets on one morning and measures foreign matter by hand-picking and moisture by the drying method the pharmacognosy laboratory teaches.",
      "Report both values for each market. State the sample weight. Two stalls on one morning are the sample, and the plant should be identified before the weighing starts.",
    ],
    [
      "Buy dried bitter leaf from two markets on one morning",
      "Separate foreign matter and weigh it",
      "Measure moisture with the departmental drying method",
    ],
    "bitter leaf, foreign matter, moisture, pharmacognosy final year project, market, FinalYearNG",
  ),
  t(
    "ginger-rhizome-versus-powder-sold-as-ginger",
    "Ginger Rhizome and Powder Sold as Ginger in One Market",
    COGNOSY,
    "Compares whole ginger rhizomes with powdered samples sold as ginger, using macroscopic and simple laboratory checks.",
    [
      "Powdered ginger is easy to dilute, and the whole rhizome is the reference a student can still buy beside it. This project compares rhizomes and powders from one market by colour, odour, microscopy if the department practical includes it, and a simple extractive or ash value the laboratory already runs.",
      "Report which powders differ from the rhizome on those tests. Name the tests. The stalls and the day should be recorded without naming sellers.",
    ],
    [
      "Buy ginger rhizomes and powders from one market",
      "Compare them with the macroscopic and laboratory checks the department uses",
      "Report powders that differ from the rhizome",
    ],
    "ginger, adulteration, powder, pharmacognosy final year project, market, FinalYearNG",
  ),
  t(
    "water-content-and-label-of-honey",
    "Label Claims and a Simple Water Test on Honey Sold in one town",
    COGNOSY,
    "Records what honey labels claim and runs one water or density test the department teaches.",
    [
      "Honey is sold neat and diluted, and the label rarely helps. This project buys honey from shops and a market in one town, copies every claim on the label, and runs the water or density test the pharmacognosy laboratory already uses.",
      "Report the test result beside the claims, including any claim of purity. Unlabelled tubs are a separate group. Name the test. These jars are the sample.",
    ],
    [
      "Buy honey from shops and a market, including unlabelled tubs",
      "Copy the claims printed on each label",
      "Run the departmental water or density test",
    ],
    "honey, adulteration, label claim, pharmacognosy final year project, FinalYearNG",
  ),
  t(
    "plants-patients-with-diabetes-take-with-their-medicines",
    "Plants Patients with Diabetes Take alongside Their Medicines",
    COGNOSY,
    "Asks diabetic clinic patients which plants they take, which part, and whether they take them with metformin or insulin.",
    [
      "Patients add herbs to prescribed diabetes medicines, and the plant part matters for any later interaction question. This project interviews consenting patients at the diabetic clinic about plants used in the past month, the local name, the part, the preparation, and the prescribed drug on the card.",
      "Report the plants named and the share who take a plant on the same day as metformin or insulin. Names the patient cannot identify stay as unnamed. The clinic days are the sample.",
    ],
    [
      "Interview diabetic clinic patients about plants used in the past month",
      "Record local name, plant part and preparation",
      "Note whether a prescribed diabetes medicine is taken the same day",
    ],
    "diabetes, herbal medicine, metformin, pharmacognosy final year project, clinic, FinalYearNG",
  ),
  t(
    "phytochemical-groups-in-scent-leaf",
    "Phytochemical Groups in Scent Leaf Bought from Two Markets",
    COGNOSY,
    "Screens Ocimum gratissimum from two markets for the phytochemical groups in the departmental practical.",
    [
      "Scent leaf is used as a vegetable and as a home remedy, and the practical already screens for groups such as alkaloids, tannins and flavonoids. This project buys Ocimum gratissimum from two markets and runs that screen on a simple extract the practical specifies.",
      "Report which groups are present in each sample. Name the tests. Two markets on one day are the sample, and the plant should be identified before extraction.",
    ],
    [
      "Buy scent leaf from two markets and confirm the plant",
      "Run the departmental phytochemical screen",
      "Report the groups present in each sample",
    ],
    "scent leaf, Ocimum gratissimum, phytochemical screen, pharmacognosy final year project, FinalYearNG",
  ),
  t(
    "ash-value-of-powdered-papaya-leaves",
    "Ash Value of Powdered Papaya Leaves Sold in One Market",
    COGNOSY,
    "Measures total ash in powdered papaya leaf from three stalls and compares it with leaf the student dries.",
    [
      "Powder sold as papaya leaf can contain sand, which raises the ash value. This project buys powders from three stalls, dries a comparison sample of identified papaya leaf, and measures total ash by the pharmacognosy method.",
      "Report ash for the powders and for the comparison leaf. A large gap is a sign of foreign inorganic matter in these powders. Name the method and the sample weights.",
    ],
    [
      "Buy powdered papaya leaf from three stalls",
      "Dry an identified comparison sample of papaya leaf",
      "Measure total ash in both by the departmental method",
    ],
    "papaya leaf, ash value, powder, pharmacognosy final year project, adulteration, FinalYearNG",
  ),
  t(
    "plants-named-for-use-in-pregnancy",
    "Plants Pregnant Women Name, and the Part They Use",
    COGNOSY,
    "Asks women at the antenatal clinic which plants they have used in this pregnancy and which part.",
    [
      "Plant use in pregnancy is a pharmacognosy question when the record includes the local name and the part, not only a yes. This project interviews consenting women at one antenatal clinic about plants used since they knew they were pregnant.",
      "Record local name, part, preparation and the reason. Report the plants named most often. Unnamed mixtures are counted separately. The clinic days are the sample.",
    ],
    [
      "Interview antenatal clients about plants used in this pregnancy",
      "Record local name, plant part, preparation and reason",
      "List the plants named most often",
    ],
    "pregnancy, medicinal plants, antenatal clinic, pharmacognosy final year project, FinalYearNG",
  ),
  t(
    "visible-mould-on-dried-herbs-in-open-bowls",
    "Visible Mould on Dried Herbs Stored in Open Bowls",
    COGNOSY,
    "Compares dried herbs kept in open market bowls with herbs in closed packs for visible mould.",
    [
      "Open bowls of dried leaf sit in humid air, and mould is a storage failure a student can record. This project inspects paired materials, the same kind of herb in an open bowl and in a closed pack, at one market, and records visible mould, insect damage and dampness to the touch.",
      "Report the share of open bowls and of closed packs with mould. Do not culture the mould in this project. The market visit and the herb types should be listed.",
    ],
    [
      "Inspect the same herbs in open bowls and closed packs",
      "Record visible mould, insects and dampness",
      "Compare open storage with closed packs",
    ],
    "dried herbs, mould, storage, pharmacognosy final year project, market, FinalYearNG",
  ),
  t(
    "herb-use-among-patients-on-antihypertensives",
    "Herb Use among Patients Taking Antihypertensive Medicines",
    COGNOSY,
    "Asks patients on blood-pressure medicines which herbs they take and whether they told the clinic.",
    [
      "Herbs taken with antihypertensives are invisible unless someone asks. This project interviews consenting patients at the medical clinic who have an antihypertensive on the card, and records any herb used in the past month, the local name and whether the clinic was told.",
      "Report the share using a herb and the share who told a clinician. Plants are listed by the name the patient uses. The clinic days define the sample.",
    ],
    [
      "Interview patients on antihypertensive medicines about herb use",
      "Record the local name and the preparation",
      "Ask whether they told the clinic",
    ],
    "herb-drug use, hypertension, pharmacognosy final year project, clinic, FinalYearNG",
  ),
  t(
    "paracetamol-overdose-in-the-emergency-register",
    "Paracetamol Overdose Cases in the Emergency Register",
    TOX,
    "Reviews emergency cases recorded as paracetamol overdose over two years for dose, delay and antidote.",
    [
      "Paracetamol overdose is a toxicology case the emergency book already records. This project reviews anonymised entries over two years and extracts age, the dose if written, the hours before arrival, and whether the antidote is mentioned.",
      "Report the share who arrived after a day, and the share whose note mentions the antidote. Entries with no dose stay in the series and are marked dose not stated. The register definition of the case is the one the book uses.",
    ],
    [
      "Review emergency entries labelled paracetamol overdose",
      "Record dose, delay and any antidote mentioned",
      "Count entries that omit the dose",
    ],
    "paracetamol overdose, emergency register, pharmacology and toxicology final year project, FinalYearNG",
  ),
  t(
    "side-effects-reported-by-users-of-herbal-bitters",
    "Side Effects Reported by Regular Users of Herbal Bitters",
    TOX,
    "Asks adults who take a herbal bitter at least three days a week about effects they attribute to it.",
    [
      "Herbal bitters are taken daily, and users can say what they felt. This project interviews adults in one community who take a named bitter at least three days a week, records the product, the dose they describe, and symptoms they attribute to it.",
      "Report the leading symptoms and the products named. Dose is what the user says, in the measure they use. The community and the number interviewed define the sample.",
    ],
    [
      "Interview regular users of herbal bitters in one community",
      "Record the product, the dose they describe and symptoms they attribute to it",
      "Report the leading symptoms",
    ],
    "herbal bitters, side effects, pharmacology and toxicology final year project, community, FinalYearNG",
  ),
  t(
    "energy-drinks-and-resting-heart-rate-in-students",
    "Energy Drinks and Resting Heart Rate in Students",
    TOX,
    "Compares resting heart rate in students who drank an energy drink that day and students who did not.",
    [
      "Energy drinks are a caffeine source students use during examinations. This project measures resting heart rate in undergraduates and asks whether they have taken an energy drink in the past six hours, and which product.",
      "Report mean heart rate in the two groups and the products named. The six-hour window is self-reported. Measure at the same time of day as far as the practical allows.",
    ],
    [
      "Measure resting heart rate in consenting students",
      "Record energy-drink use in the past six hours",
      "Compare the two groups and list the products named",
    ],
    "energy drink, heart rate, caffeine, pharmacology and toxicology final year project, students, FinalYearNG",
  ),
  t(
    "nsaid-use-and-epigastric-pain-among-students",
    "NSAID Use and Epigastric Pain among Undergraduates",
    TOX,
    "Asks students which pain tablets they take and whether they have had burning upper abdominal pain.",
    [
      "Ibuprofen and similar tablets are a common cause of epigastric pain, and students buy them without a record. This project surveys undergraduates in one faculty on NSAID use in the past month, the drug, how many days, and burning upper abdominal pain in the same month.",
      "Report pain among students who used an NSAID on more than three days and among those who did not. Drug names the student cannot recall stay as unnamed pain tablets. The faculty is the sample.",
    ],
    [
      "Survey students on NSAID use and epigastric pain in the past month",
      "Record the drug and the number of days",
      "Compare pain reports by days of use",
    ],
    "NSAID, epigastric pain, students, pharmacology and toxicology final year project, FinalYearNG",
  ),
  t(
    "pesticide-poisoning-admissions-in-the-register",
    "Pesticide Poisoning Admissions in the Emergency Register",
    TOX,
    "Describes pesticide poisoning admissions over two years by the product named, age and time to hospital.",
    [
      "Farm chemical poisoning arrives at the emergency unit with a product name in the note, when the family brought the container. This project reviews anonymised poisoning admissions over two years where the record says a pesticide, and extracts age, the product name, the route if written, and hours before arrival.",
      "Report the products named and the median delay. Cases with no product name are coded as unnamed. The study uses the register. It does not describe how the products are mixed or applied.",
    ],
    [
      "Review pesticide poisoning admissions over two years",
      "Record product name, age, route and hours to arrival",
      "Count cases with no product name",
    ],
    "pesticide poisoning, emergency register, pharmacology and toxicology final year project, FinalYearNG",
  ),
  t(
    "emergency-antidotes-on-the-pharmacy-shelf",
    "Emergency Antidotes Present on the Hospital Pharmacy Shelf",
    TOX,
    "Checks an agreed list of emergency antidotes for presence, quantity and expiry on one day.",
    [
      "An antidote that is expired or absent is a toxicology service gap. This project, with the pharmacy head permission, checks a list the department agrees, including N-acetylcysteine and atropine, and records present or absent, the quantity, and the expiry.",
      "Report missing items and items expiring within three months. The check is one day at one pharmacy. Tell the pharmacy the gaps the same day.",
    ],
    [
      "Agree a short list of emergency antidotes",
      "Check presence, quantity and expiry on one day",
      "Report gaps to the pharmacy the same day",
    ],
    "antidote, hospital pharmacy, stock audit, pharmacology and toxicology final year project, FinalYearNG",
  ),
  t(
    "paracetamol-syrup-doses-caregivers-would-give",
    "Paracetamol Syrup Doses Caregivers Would Give for a Stated Age",
    TOX,
    "Asks caregivers what volume of paracetamol syrup they would give a child of a stated age, and scores it against the pack.",
    [
      "Paediatric paracetamol toxicity often starts with a spoon instead of the pack chart. This project shows caregivers one common syrup, states a child age and weight if they know it, and asks what volume they would give and how often.",
      "Score the volume and the interval against that pack chart. Report the share above the chart. The interview is at a primary health centre or the pharmacy queue.",
    ],
    [
      "Ask caregivers what paracetamol volume they would give for a stated age",
      "Score the volume and interval against the pack chart",
      "Report answers above the chart",
    ],
    "paracetamol syrup, paediatric dose, caregivers, pharmacology and toxicology final year project, FinalYearNG",
  ),
  t(
    "cigarette-smoking-and-blood-pressure-among-drivers",
    "Cigarette Smoking and Blood Pressure among Commercial Drivers",
    TOX,
    "Compares a seated blood pressure in commercial drivers who smoke and drivers who do not, at one park.",
    [
      "Cigarette smoking is a toxicology exposure that is easy to ask about, and blood pressure is a reading a student can take at a park. This project measures seated blood pressure in consenting drivers at one park and records whether they smoke daily.",
      "Use the second of two readings. Report the share with a raised reading in smokers and in non-smokers. Drivers who smoked in the past hour are noted, because that timing can change the reading.",
    ],
    [
      "Measure seated blood pressure in consenting drivers at one park",
      "Record daily smoking and any cigarette in the past hour",
      "Compare raised readings in smokers and non-smokers",
    ],
    "cigarette smoking, blood pressure, drivers, pharmacology and toxicology final year project, FinalYearNG",
  ),
  t(
    "effects-patients-report-after-an-antimalarial",
    "Effects Patients Report after Taking an Antimalarial",
    TOX,
    "Asks patients who finished an antimalarial in the past two weeks which effects they noticed.",
    [
      "Itching after some antimalarials, and vomiting after others, decide whether the next course is finished. This project interviews patients at a primary health centre or the pharmacy who completed an antimalarial in the past two weeks, records the drug name from the card or the pack, and lists effects they attribute to it.",
      "Report effects by drug. Packs the patient can show are preferred to a remembered name. The study days define the sample.",
    ],
    [
      "Interview patients who completed an antimalarial in the past two weeks",
      "Record the drug from the pack or card where possible",
      "List effects they attribute to that drug",
    ],
    "antimalarial, adverse effects, pharmacology and toxicology final year project, patients, FinalYearNG",
  ),
  t(
    "where-mothers-store-household-chemicals",
    "Where Mothers Store Kerosene, Bleach and Medicines at Home",
    TOX,
    "Asks mothers of young children where they keep kerosene, bleach and medicines, and whether those places are locked.",
    [
      "Child poisoning at home follows kerosene, bleach and tablets left in reach. This project interviews mothers of children under five at a primary health centre about where each of those three is kept, and whether a child can reach the place.",
      "Report storage in reach and storage locked or high, for each item. Do not collect the products. Close with a short storage message the centre agrees. The clinic days are the sample.",
    ],
    [
      "Ask mothers where they keep kerosene, bleach and medicines",
      "Record whether a child can reach each place",
      "Close with a storage message the centre agrees",
    ],
    "household poisons, storage, children, pharmacology and toxicology final year project, FinalYearNG",
  ),
];
