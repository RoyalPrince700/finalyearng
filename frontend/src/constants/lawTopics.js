/**
 * Faculty of Law topics.
 * Departments: Business Law, Islamic Law, Jurisprudence and International Law,
 * Private and Property Law, and Public Law.
 * Each study uses one statute, one set of cases, or one registry. The student chooses the town.
 */
export const LAW_TOPICS = [
  {
    slug: "small-company-annual-returns",
    title: "Annual Returns of Small Companies with a Registered Office",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Compares CAC records of small companies in one town with the annual-return duties CAMA 2020 still leaves on them.",
    description: [
      "A small company under the Companies and Allied Matters Act 2020 files less than a large one, but incorporation in one town is often done so a bank or a contract will accept the business, and the annual return is the duty that gets dropped. This project takes companies with a registered address in one town, decides which of them meet the small-company test, and checks the Corporate Affairs Commission record for the returns of the last three years.",
      "An owner who agrees to talk can explain what the company thought it still had to file. Keep a missing return, which is a fact on the register, separate from that explanation. Leave a company name out of the appendix if the owner asks for that.",
    ],
    focus: [
      "Draw companies with a registered address in one town and mark which ones meet the small-company test",
      "Record which annual returns for three years appear on the Corporate Affairs Commission record",
      "Interview consenting owners about the filing duty they believe the Act still imposes",
    ],
    keywords:
      "CAMA 2020, small company, annual returns, business law final year project, Corporate Affairs Commission, FinalYearNG",
  },
  {
    slug: "unfair-terms-in-pos-agent-agreements",
    title: "Unfair Terms in Written Agreements Signed by POS Agents",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Reads POS-agent agreements used in one town against the unfair-terms provisions of the Federal Competition and Consumer Protection Act.",
    description: [
      "Point-of-sale agents in one town sign a written agreement with a bank or a super-agent before the terminal is released, and the clauses on float, chargebacks and termination are rarely negotiated. This project collects those agreements, with the agent permission to copy them, and sets the clauses beside the unfair-terms provisions of the Federal Competition and Consumer Protection Act 2018.",
      "Group the clauses by what they do: a fee, a right to debit the agent, a limit on liability, or a right to end the agreement without notice. The finding is which of those clauses the Act would call unfair, on the documents actually in use in one town.",
    ],
    focus: [
      "Collect written POS-agent agreements in use in one town, with permission to copy them",
      "Group the clauses on fees, debits, liability and termination",
      "Compare each group with the unfair-terms provisions of the 2018 Act",
    ],
    keywords:
      "POS agent, unfair terms, FCCPA 2018, business law final year project, agent banking, FinalYearNG",
  },
  {
    slug: "hire-purchase-forms-for-commercial-motorcycles",
    title: "Hire-Purchase Forms for Commercial Motorcycles",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Checks motorcycle hire-purchase forms in one town against the writing, cash-price and termination rules of the Hire-Purchase Act.",
    description: [
      "Commercial motorcycles in one town are often collected on a hire-purchase form, and the rider learns the total price only after several weeks of payment. The Hire-Purchase Act requires a written memorandum, a statement of the cash price, and a right to terminate, but it also draws a line between motor vehicles and other goods. This project reads the forms dealers actually issue and decides whether a commercial motorcycle falls inside the Act.",
      "Where the Act applies, mark each form that omits the cash price or the right to terminate. Where a dealer uses an oral arrangement, record that fact on its own. The result is a compliance count for the forms in the sample, plus a short answer on the motor-vehicle question.",
    ],
    focus: [
      "Collect hire-purchase forms used for commercial motorcycles in one town",
      "Decide whether a commercial motorcycle is a motor vehicle for the purpose of the Act",
      "Mark each form that states the cash price and the right to terminate, and each form that does not",
    ],
    keywords:
      "hire purchase, commercial motorcycle, Hire-Purchase Act, business law final year project, FinalYearNG",
  },
  {
    slug: "retention-of-title-on-goods-supplied",
    title: "Retention of Title on Goods Supplied to Lock-up Shops",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Collects supply notes from one market and records which ones keep ownership with the supplier until payment.",
    description: [
      "Suppliers who stock a lock-up shop on credit often say the goods remain theirs until the shop pays, which is a retention-of-title clause if it is actually agreed. This project collects invoices, waybills and any written supply terms from one market and records the sentences that keep ownership with the supplier.",
      "A spoken assurance is a different record from a clause printed on the invoice. Set both beside the Sale of Goods Act rules on when property passes, and note any clause that looks like a charge over the shop stock, because a charge of that kind raises a registration question under CAMA 2020. The count is for that market only.",
    ],
    focus: [
      "Collect invoices and supply terms from lock-up shops in one market",
      "Separate printed retention clauses from spoken assurances",
      "Compare the printed clauses with the Sale of Goods Act and with the CAMA rules on charges",
    ],
    keywords:
      "retention of title, sale of goods, supply contract, business law final year project, market, FinalYearNG",
  },
  {
    slug: "digital-loan-contracts-and-recovery-steps",
    title: "Contract Terms and Recovery Steps of Digital Lenders",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Asks borrowers which terms a loan app showed them, and which recovery step followed a missed payment.",
    description: [
      "Loan apps used in one town take acceptance by a tap on a screen, and the interest, the debit mandate and the recovery steps sit in screens many borrowers do not save. This project asks borrowers to show the screen or the message that stated the sum, the cost and the date of repayment, and then records the recovery step that followed a missed payment: a reminder, a debit, a demand, or contact with a third party.",
      "The legal question is which of those steps the saved contract authorises, and which of them the consumer-lending rules restrict. Do not collect contacts, photographs or messages of anyone other than the borrower who consented. Report steps, not the names of borrowers.",
    ],
    focus: [
      "Ask consenting borrowers to show the screen that stated the sum, the cost and the repayment date",
      "Record the recovery step that followed a missed payment",
      "Match each step to a clause in the saved contract and to the consumer-lending rules",
    ],
    keywords:
      "digital lending, loan app, consumer protection, business law final year project, FinalYearNG",
  },
  {
    slug: "fire-policy-exclusions-told-to-traders",
    title: "Fire-Policy Exclusions and What Agents Told Traders in One Market",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Compares the exclusions on fire policies sold in one market with what traders say the agent explained before they paid.",
    description: [
      "A fire policy sold to a market trader is a contract of utmost good faith, and an exclusion for electrical fault or for an unoccupied shop decides the claim. This project reads proposal forms and schedules sold to traders in one market, lists the exclusions in print, and asks each holder what the agent said about those exclusions before the premium was paid.",
      "A statement on the form is a different fact from a statement the trader remembers. Where a claim was made, record the exclusion the insurer relied on. The duty of disclosure and the status of an agent explanation are the points a business-law supervisor will expect to see argued from the documents.",
    ],
    focus: [
      "Collect proposal forms and schedules for fire policies held by traders in one market",
      "List the exclusions printed on those documents",
      "Record what each consenting holder says the agent explained before payment",
    ],
    keywords:
      "fire policy, duty of disclosure, insurance contract, business law final year project, FinalYearNG",
  },
  {
    slug: "reasons-traders-register-a-business-name",
    title: "Reasons Traders Give for Registering a Business Name",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Interviews traders who hold a CAC business name and records why that registration was the one they chose.",
    description: [
      "A business name under CAMA 2020 is not a separate legal person, so the trader remains liable for the debts, yet it is the registration many shops actually obtain. This project confirms the business-name status of a sample of traders on the Corporate Affairs Commission record and interviews them on the reason they give for that choice: a bank request, a signboard, a union rule, cost, or advice from an agent.",
      "Code the reason in the words the trader uses before you sort it. The legal consequence to bring out is personal liability, and whether the trader knew the business name did not create a company. The reasons describe this group of holders.",
    ],
    focus: [
      "Confirm that each trader in the sample holds a business name on the CAC record",
      "Interview consenting holders and record the reason they give for that registration",
      "Note what each holder says about personal liability for the debts of the business",
    ],
    keywords:
      "business name, CAMA 2020, personal liability, business law final year project, FinalYearNG",
  },
  {
    slug: "committee-duties-in-cooperative-societies",
    title: "Committee Duties in Registered Cooperative Societies",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Reads the by-laws of cooperatives against the state co-operative societies law and what members say officers do.",
    description: [
      "The state co-operative societies law sets the conditions for registration and leaves the day-to-day duties of officers to the by-laws of each society. This project reads the by-laws of a small number of societies with a registered address in one town and lists the duties the by-laws place on the committee: loans, meetings, accounts and the handling of a member deposit.",
      "Members who consent can say which of those duties they have seen performed in the last year. A duty printed in the by-laws and a duty members describe are both findings. The comparison is the gap between the two, inside societies that agreed to share their by-laws.",
    ],
    focus: [
      "Obtain the by-laws of registered cooperative societies in one town",
      "List the committee duties those by-laws state, beside the duties in the state law",
      "Ask consenting members which of those duties they saw performed in the last year",
    ],
    keywords:
      "cooperative society, by-laws, committee duties, the state co-operative societies law, business law final year project, FinalYearNG",
  },
  {
    slug: "similar-shop-names-and-passing-off",
    title: "Similar Shop Names in One Market and the Tort of Passing Off",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Records look-alike shop names in one market and applies the tests of goodwill, misrepresentation and damage.",
    description: [
      "Two shops in the same market sometimes paint names a buyer can mix up, and the civil claim for that confusion is passing off. This project, with the market authority aware of the visit, records shop names and signs in one market, pairs those that share a distinctive word or spelling, and asks a small number of buyers which shop they thought they were entering.",
      "Apply the three tests used in the Nigerian cases: goodwill attached to the earlier name, a misrepresentation by the later sign, and damage or a real likelihood of it. A similar name with no buyer confusion is a different result from a name buyers already mix up. Publish the pairs without turning the project into a complaint against a named trader.",
    ],
    focus: [
      "Record shop names and signs in one market, with the market authority informed",
      "Pair names that share a distinctive word and ask buyers which shop they meant",
      "Apply the tests of goodwill, misrepresentation and damage to each pair",
    ],
    keywords:
      "passing off, shop name, goodwill, business law final year project, market, FinalYearNG",
  },
  {
    slug: "closed-shops-and-cama-rescue-procedures",
    title: "Closed Retail Shops and the Rescue Procedures in CAMA 2020",
    field: "law",
    faculty: "Faculty of Law",
    department: "Business Law",
    summary:
      "Asks unpaid suppliers of a closed shop which legal step they took, and whether the debtor was a company at all.",
    description: [
      "CAMA 2020 offers a company voluntary arrangement, administration and other rescue routes, and those routes exist only if the debtor is a company. This project identifies retail shops in one town that closed while still owing suppliers, checks whether the debtor was a registered company or only a business name, and asks the suppliers which step they actually took.",
      "Sort the steps into a demand, a report to a union, a civil claim, and any use of a CAMA insolvency process. The expected teaching point is how often the CAMA procedures could not apply because there was no company to rescue. Keep the names of debtors out of the text.",
    ],
    focus: [
      "Identify recently closed retail shops in one town that still owe suppliers",
      "Check whether each debtor was a company or a business name",
      "Record the step each consenting supplier took, and whether any CAMA rescue process was used",
    ],
    keywords:
      "CAMA 2020, company voluntary arrangement, business rescue, business law final year project, FinalYearNG",
  },
  {
    slug: "daughters-quranic-shares-in-family-distributions",
    title: "Quranic Shares of Daughters in Family Distributions",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Compares the Maliki share of a daughter with the way families describe the distribution of a recent estate.",
    description: [
      "Under the Maliki method, a daughter takes a fixed share of a Muslim estate, and a son takes twice the share of a daughter where both inherit. Families do not always distribute that way. This project states the shares for a small set of family patterns, such as a wife and daughters, or a son and daughters, and then interviews families who consent to describe one recent distribution.",
      "Ask what was shared, who received a portion, and who decided. A distribution that followed the shares, a distribution that gave the house to the sons, and a distribution still unfinished are three different results. This study is about Quranic shares. It is separate from a claim about customary family land under the Constitution.",
    ],
    focus: [
      "State the Maliki shares for an agreed set of family patterns",
      "Interview consenting families in one town about one recent distribution",
      "Classify each account as following the shares, departing from them, or still unfinished",
    ],
    keywords:
      "faraid, daughter share, Maliki law, Islamic law final year project, estate, FinalYearNG",
  },
  {
    slug: "records-of-islamic-marriages",
    title: "The Record Produced by an Islamic Marriage",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Traces the document an Islamic marriage in one town creates, and how parties later use that document in a dispute.",
    description: [
      "An Islamic marriage in one town may be written by the imam, entered in a mosque book, or taken to a registry, and each of those papers does different work when a spouse dies or the marriage ends. This project follows the documents a small number of couples actually received, and asks imams which record they keep at the mosque.",
      "The legal question is the weight of each paper in a later dispute about marriage, mahr or inheritance, including before an area court. Describe the document, the office that can produce it, and the use the couple has already made of it. Do not collect marriage certificates of people who did not agree.",
    ],
    focus: [
      "List the papers couples and imams in one town say an Islamic marriage produces",
      "Record where each paper is kept and who can obtain a copy",
      "Ask how that paper was used, or would be used, in a dispute about the marriage",
    ],
    keywords:
      "Islamic marriage, nikah, marriage record, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "unpaid-mahr-claims-in-area-courts",
    title: "Claims for Unpaid Mahr in Area Courts",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Reads area-court files in which mahr was claimed and records the sum named at nikah, the sum proved and the order made.",
    description: [
      "Mahr may be prompt or deferred, and a claim for the unpaid part often appears when an Islamic marriage is dissolved in an area court. This project, with the permission of the court, reads a sample of area-court files in which mahr was pleaded and extracts three figures: the sum named at the marriage, the sum the claimant proved, and the sum the court ordered.",
      "Note whether the court treated the mahr as a debt, and whether any part was held to have been waived. A file with no stated sum is its own category. The tables describe that sample of files, not every marriage in the state.",
    ],
    focus: [
      "With court permission, read area-court files in one state in which mahr was claimed",
      "Record the sum named at marriage, the sum proved and the order made",
      "Note whether the court treated the unpaid mahr as a debt or as waived",
    ],
    keywords:
      "mahr, area court, Islamic marriage, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "talaq-khul-and-appeals-to-the-sharia-court-of-appeal",
    title: "Talaq, Khul and Appeals to the Sharia Court of Appeal",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Maps the path of an Islamic divorce from an imam to an area court and on appeal to the Sharia Court of Appeal.",
    description: [
      "The Sharia Court of Appeal hears appeals from area courts in Islamic personal law, including a dissolution of a marriage concluded under that law. Couples in one town often start with a talaq pronounced before an imam, or with a khul requested by the wife, and only some of those endings are later filed in court. This project describes the steps from the first pronouncement or request to an area-court order, and from that order to an appeal.",
      "Use the Sharia Court of Appeal Law for the jurisdiction, and a small set of files or reported decisions for the path that was actually taken. Record where a divorce exists only in the account of the imam and the parties, with no court paper. That distinction is the point of the study.",
    ],
    focus: [
      "State the appellate jurisdiction of the Sharia Court of Appeal over Islamic divorces",
      "Trace a sample of talaq and khul matters from imam to area court",
      "Record which of those matters produced an appeal, and which never left the mosque",
    ],
    keywords:
      "talaq, khul, Sharia Court of Appeal, Islamic law final year project, area court, FinalYearNG",
  },
  {
    slug: "reasons-for-custody-in-islamic-personal-law-cases",
    title: "Reasons Given for Custody in Islamic Personal-Law Cases",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Reads custody judgments and lists the Maliki grounds each area-court or Sharia Court of Appeal decision uses.",
    description: [
      "Hadanah under the Maliki school looks at the age of the child, the person who has care, and the conduct of the parents, and courts that apply Islamic personal law give reasons in those terms. This project reads a sample of custody decisions of area courts and of the Sharia Court of Appeal and lists the ground each judgment actually relies on.",
      "Sort the grounds into the age of the child, the residence of the mother, a remarriage, the means of the father, and the welfare language the court adds. A ground mentioned in a textbook but absent from the sample should be reported as absent. Use initials or file numbers, not the names of children.",
    ],
    focus: [
      "Read a sample of custody decisions in Islamic personal-law cases in one state",
      "Extract the reason each judgment gives for the person who receives the child",
      "Group those reasons and note any Maliki ground that does not appear in the sample",
    ],
    keywords:
      "hadanah, child custody, Maliki law, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "one-third-bequests-in-wills-of-muslims",
    title: "The One-Third Limit in Wills of Muslim Testators",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Reviews wills prepared for Muslim clients and checks whether gifts to non-heirs stay within one third of the estate.",
    description: [
      "A Muslim testator may bequeath up to one third of the estate to a person who is not an heir, and a gift above that limit depends on the consent of the heirs after death. This project reviews wills drafted for Muslim clients in one town, with the drafting office and the family agreeing to the reading, and calculates whether each bequest to a non-heir stays inside one third.",
      "Also note any gift to a person who is already an heir, because that gift raises a separate consent question. Show the arithmetic for each will in a table, and state the value the will itself used. The sample is only as wide as the offices that open their drafts.",
    ],
    focus: [
      "Review wills of Muslim testators in one town, with permission from the office and the family",
      "Calculate whether each gift to a non-heir stays within one third of the estate",
      "Flag gifts to heirs and record whether the will says the other heirs must consent",
    ],
    keywords:
      "wasiyyah, one-third bequest, Islamic will, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "lifetime-house-gifts-and-hibah",
    title: "Lifetime Gifts of Houses and the Rules of Hibah",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Studies houses given before death and the grounds on which heirs later say the hibah failed for want of possession.",
    description: [
      "A hibah of a house is complete under the usual rules of hibah when the donor offers it, the donee accepts, and the donee takes possession. Heirs often challenge the gift after the parent dies and say the parent remained in the house, so possession never passed. This project collects a small number of such gifts, from families who consent, and records who lived in the house between the gift and the death.",
      "Set each story beside the possession requirement, and beside any writing or witness the donee can show. A gift in a will is outside this study. The finding is whether possession was delivered in the lifetime of the donor, on the facts the family is willing to describe.",
    ],
    focus: [
      "Identify lifetime gifts of houses in one town that heirs later questioned",
      "Record who occupied the house from the date of the gift until the death",
      "Compare those facts with the requirement that the donee take possession",
    ],
    keywords:
      "hibah, possession, gift of a house, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "written-sulh-in-family-disputes",
    title: "Written Sulh Agreements in Family Disputes",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Asks imams and parties when a family dispute ends by sulh, and which settlements are written down and kept.",
    description: [
      "Sulh is the settlement Islamic law prefers before a family dispute is filed, and it is often conducted by an imam or a family head. This project interviews imams and parties who consent, and asks what the dispute was about, what each side gave up, and whether anyone wrote the terms down.",
      "A settlement about mahr, a settlement about a house, and a settlement about custody can be coded separately. Ask whether the writing was later shown to an area court. The study reports how sulh is recorded in this group. It does not draft settlement terms for a live dispute.",
    ],
    focus: [
      "Interview consenting imams and parties about family disputes ended by sulh",
      "Record the subject, what each side gave up, and whether the terms were written",
      "Ask whether that writing was later produced in an area court",
    ],
    keywords:
      "sulh, amicable settlement, family dispute, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "waqf-papers-for-mosque-land",
    title: "Papers Held for Mosque Land Treated as Waqf",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Asks mosque committees which documents they hold for land given to the mosque, and whether the gift is described as waqf.",
    description: [
      "Land given for a mosque is often called waqf, which in Islamic law is a permanent dedication, yet the paper in the committee file may be a receipt, a family letter, or a statutory right of occupancy. This project asks committees of a small number of mosques in one town which documents they hold, and whether any document uses the word waqf or states that the land cannot be sold.",
      "Compare the dedication the committee describes with the interest the paper actually shows. A right of occupancy in the name of a person is a different holding from a dedication that names the mosque. Report the type of document, not a demand that any mosque change its title.",
    ],
    focus: [
      "Ask consenting mosque committees in one town for the papers they hold on mosque land",
      "Record whether any paper calls the land waqf or says it cannot be sold",
      "Classify each holding as a statutory title, a family writing, or a stated dedication",
    ],
    keywords:
      "waqf, mosque land, Islamic endowment, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "murabaha-ownership-and-profit-terms",
    title: "Ownership and Profit Clauses in Murabaha Contracts",
    field: "law",
    faculty: "Faculty of Law",
    department: "Islamic Law",
    summary:
      "Reads customer copies of murabaha contracts and records whether the financier is stated to own the goods before the resale.",
    description: [
      "A murabaha is a sale at a disclosed profit, and the financier is supposed to own the goods before selling them on to the customer. Non-interest windows and finance houses that offer the product in one town put that sequence in a contract the customer may not read. This project, with customers willing to share their copies, checks whether the contract states the purchase by the financier, the profit, and the later sale to the customer as separate steps.",
      "A contract that only renames interest as profit, with no purchase by the financier, fails the structure the product claims. Quote the clause, not the customer balance. The sample is limited to contracts the holders agree to show.",
    ],
    focus: [
      "Collect murabaha contracts customers in one town agree to share",
      "Mark whether each contract states a purchase by the financier before the resale",
      "Record how the profit is disclosed, and whether it is separated from a loan charge",
    ],
    keywords:
      "murabaha, non-interest finance, profit disclosure, Islamic law final year project, FinalYearNG",
  },
  {
    slug: "section-12-treaties-in-recent-nigerian-judgments",
    title: "Section 12 and Treaties Relied on in Recent Nigerian Judgments",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Collects recent judgments that cite a treaty and records whether the court asked if that treaty had been enacted into Nigerian law.",
    description: [
      "Section 12 of the 1999 Constitution says a treaty has the force of law in Nigeria only when the National Assembly enacts it. Courts still cite treaties that have not been enacted. This project collects reported Nigerian judgments from an agreed recent period that rely on a named treaty, and records whether the court mentioned section 12 or an enacting statute.",
      "Separate treaties that already have a Nigerian Act, such as the African Charter, from treaties that do not. The table is the finding: citation as binding law, citation as persuasive material, or citation with no discussion of domestication. Limit the period so the reading can be finished in one session.",
    ],
    focus: [
      "Collect reported Nigerian judgments from a stated period that rely on a treaty",
      "Record whether the court mentioned section 12 or an Act that enacted the treaty",
      "Classify each citation as binding law, persuasive material, or unexplained",
    ],
    keywords:
      "section 12, treaty domestication, dualism, jurisprudence final year project, 1999 Constitution, FinalYearNG",
  },
  {
    slug: "public-policy-challenge-to-the-pid-awards",
    title: "Public Policy in the Court Challenge to the P&ID Arbitration Awards",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Reads the judgment that set the P&ID awards aside and states the public-policy findings the court treated as decisive.",
    description: [
      "The awards in Process and Industrial Developments Limited v Nigeria became the clearest recent test of public policy as a ground for refusing an investment award. This project reads the English judgment that set the awards aside, and the Nigerian proceedings that sat beside it, and extracts the findings the court treated as contrary to public policy.",
      "Keep fraud, bribery and the conduct of the arbitration in separate columns, because each one supports a different argument about the New York Convention ground. The project explains the holdings. It does not retell the commercial history beyond what the judgments find.",
    ],
    focus: [
      "Read the judgment that set the P&ID awards aside and the related Nigerian proceedings",
      "Extract the findings the court treated as public policy",
      "Separate fraud, bribery and arbitral misconduct, and tie each one to the Convention ground",
    ],
    keywords:
      "P&ID, public policy, investment arbitration, New York Convention, jurisprudence final year project, FinalYearNG",
  },
  {
    slug: "nigerian-compliance-with-ecowas-court-judgments",
    title: "Steps Nigeria Took after ECOWAS Court Judgments, 2015 to 2025",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Lists ECOWAS Court judgments against Nigeria over ten years and records the official step taken to carry each judgment out.",
    description: [
      "Judgments of the ECOWAS Court of Justice against Nigeria are binding on the state as a matter of the Community treaty, and compliance is a separate question from the judgment itself. This project lists judgments against Nigeria from 2015 to 2025 in which the Court ordered a concrete step, and searches official reports, gazettes and later cases for evidence that the step was taken.",
      "Use three codes: carried out, partly carried out, and no public evidence of compliance. Cite the document that supports each code. A judgment that only declared a right, with no order to pay or to release, should be listed apart so the compliance count stays honest.",
    ],
    focus: [
      "List ECOWAS Court judgments from 2015 to 2025 that ordered Nigeria to take a concrete step",
      "Search official sources for evidence that the step was carried out",
      "Code each judgment as carried out, partly carried out, or unsupported by a public record",
    ],
    keywords:
      "ECOWAS Court, state compliance, international judgment, jurisprudence final year project, Nigeria, FinalYearNG",
  },
  {
    slug: "customary-rules-refused-under-the-repugnancy-test",
    title: "Customary Rules Refused under the Repugnancy Test in Recent Appeals",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Reads recent appellate cases that refused a customary rule as repugnant and states the principle the court put in its place.",
    description: [
      "Nigerian customary-court statutes tell a court to refuse a customary rule that is repugnant to natural justice, equity and good conscience. The test is old, and the reasons courts give for it keep changing. This project reads appellate decisions from a stated recent period in which a customary rule was refused on that ground, names the rule, and states the principle the court applied instead.",
      "Group the rules by subject, such as inheritance, marriage, or succession to a title. A case that cites repugnancy but enforces the custom belongs in a second list. The contribution is the set of reasons, not a new definition of repugnancy invented for the project.",
    ],
    focus: [
      "Collect recent appellate cases that refuse a customary rule under the repugnancy test",
      "Name the rule refused and the principle the court applied instead",
      "Group the cases by subject and list any case that cited the test but enforced the custom",
    ],
    keywords:
      "repugnancy test, customary law, natural justice, jurisprudence final year project, Nigerian appeals, FinalYearNG",
  },
  {
    slug: "african-charter-in-nigerian-fundamental-rights-suits",
    title: "Use of the African Charter in Nigerian Fundamental-Rights Suits",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Reviews fundamental-rights suits that plead the African Charter and notes the right or remedy the Charter added to the claim.",
    description: [
      "The African Charter on Human and Peoples Rights has been enacted into Nigerian law, so a litigant can plead it beside Chapter IV of the Constitution. This project reviews a sample of fundamental-rights suits in which the Charter is pleaded and asks what the Charter added: a right Chapter IV does not name, a wider standing, or only a repetition of the constitutional claim.",
      "Count the suits in which the court granted relief on a Charter article, and those in which the Charter was pleaded and then ignored. Cite Abacha v Fawehinmi for the status of the Charter, then stay with the sample. The point is how trial courts use an enacted treaty, which is a jurisprudence question as much as a public-law one.",
    ],
    focus: [
      "Collect fundamental-rights suits that plead the African Charter",
      "Record the Charter article relied on and the relief the court granted or refused",
      "Mark whether the Charter added a right or a remedy the Constitution did not already supply",
    ],
    keywords:
      "African Charter, fundamental rights, Abacha v Fawehinmi, jurisprudence final year project, Nigeria, FinalYearNG",
  },
  {
    slug: "charges-under-the-suppression-of-piracy-act",
    title: "Charges Laid under the Suppression of Piracy and Other Maritime Offences Act",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Sets the 2019 Act beside reported Federal High Court prosecutions and records the section named in each charge.",
    description: [
      "The Suppression of Piracy and Other Maritime Offences Act 2019 was passed so Nigerian courts could try piracy as an international crime, within the limits the Act states. This project reads the offence sections of the Act and the reported Federal High Court prosecutions brought under it, and records the section named in the charge, the place of the incident, and the court result if one has been reported.",
      "Compare the wording of the charge with the wording of the section. A prosecution brought under an older statute, after 2019, belongs in a note, because it shows the new Act was not used. The study is of charges and judgments, not of navigation or of how an attack is carried out.",
    ],
    focus: [
      "Read the offence sections of the Suppression of Piracy and Other Maritime Offences Act 2019",
      "List reported Federal High Court prosecutions and the section charged in each",
      "Note any post-2019 piracy case that was still charged under an older statute",
    ],
    keywords:
      "piracy, Suppression of Piracy Act 2019, maritime offence, jurisprudence final year project, Federal High Court, FinalYearNG",
  },
  {
    slug: "proof-of-customary-international-law-by-the-supreme-court",
    title: "Materials the Supreme Court Accepts as Proof of Customary International Law",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Identifies Supreme Court opinions that call a rule customary international law and lists the materials the court treated as proof.",
    description: [
      "A rule of customary international law rests on general practice accepted as law, and a domestic court has to say what it looked at before it applies the rule. This project identifies opinions of the Supreme Court of Nigeria that treat a stated rule as customary international law, and lists the materials the opinion relies on: an earlier case, a textbook, a treaty, or evidence of state practice.",
      "If the opinion asserts the rule and cites nothing, record that as a finding. Two or three well-read opinions are enough if the search for further ones is described. The contribution is the standard of proof the Court actually used.",
    ],
    focus: [
      "Identify Supreme Court opinions that treat a rule as customary international law",
      "List the materials each opinion uses as proof of practice and acceptance as law",
      "Record any opinion that asserts the rule without citing practice",
    ],
    keywords:
      "customary international law, state practice, Supreme Court of Nigeria, jurisprudence final year project, FinalYearNG",
  },
  {
    slug: "ouster-clauses-from-military-decrees-to-the-1999-constitution",
    title: "Ouster Clauses from Military Decrees to the 1999 Constitution",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Compares leading Nigerian cases on ouster clauses made under military rule with cases decided under the 1999 Constitution.",
    description: [
      "An ouster clause tells a court it has no jurisdiction, and Nigerian courts treated clauses in military decrees differently from clauses they meet under a written constitution. This project reads a short list of leading military-era cases and a short list of cases under the 1999 Constitution, and states the reason each court gave for obeying the clause or for reading it down.",
      "The jurisprudence question is where the court located the rule that decides validity: in the decree itself, in a written constitution, or in a principle the judges treated as beyond enactment. Use the judgments. A theory chapter can name the authors, but the comparison has to come from the holdings.",
    ],
    focus: [
      "Read a stated set of military-era cases on ouster clauses",
      "Read a stated set of ouster cases decided under the 1999 Constitution",
      "State, for each case, the reason the court obeyed the clause or limited it",
    ],
    keywords:
      "ouster clause, military decree, rule of recognition, jurisprudence final year project, 1999 Constitution, FinalYearNG",
  },
  {
    slug: "political-offence-exception-under-the-extradition-act",
    title: "The Political-Offence Exception under the Nigerian Extradition Act",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Reads the Extradition Act and reported Nigerian decisions, and states when a court treated the request as a political offence.",
    description: [
      "The Extradition Act refuses surrender for an offence of a political character, and the phrase is doing the work of a long argument in international law. This project reads the section, then the reported Nigerian decisions in which a person asked the court to apply it, and states the facts the court treated as political and the facts it treated as an ordinary crime.",
      "If the Nigerian reports are few, say so, and use them all rather than padding the sample with foreign cases. Foreign authorities can explain the test. They should be labelled as persuasive. The holding of each Nigerian court is the result.",
    ],
    focus: [
      "Read the political-offence section of the Extradition Act",
      "Collect reported Nigerian decisions in which the exception was raised",
      "State the facts each court treated as political and the facts it treated as ordinary crime",
    ],
    keywords:
      "extradition, political offence, Extradition Act, jurisprudence final year project, Nigeria, FinalYearNG",
  },
  {
    slug: "complementarity-in-the-icc-nigeria-situation",
    title: "Complementarity in the International Criminal Court Situation in Nigeria",
    field: "law",
    faculty: "Faculty of Law",
    department: "Jurisprudence and International Law",
    summary:
      "Reads Prosecutor reports on Nigeria and records which domestic proceedings were accepted as a genuine investigation or trial.",
    description: [
      "The International Criminal Court leaves a case to Nigeria if the state is already investigating or prosecuting it genuinely. The Office of the Prosecutor has published reports on the Nigeria situation that apply that test. This project reads those reports, lists the domestic proceedings the Office discussed, and records whether each one was treated as genuine, as inactive, or as addressed to a different conduct.",
      "Use the Rome Statute articles on complementarity only to explain the test the reports say they applied. The source of the facts is the public report, not a reconstruction of operations. Quote the finding on each proceeding and the date of the report.",
    ],
    focus: [
      "Read the public Prosecutor reports on the Nigeria situation",
      "List the domestic proceedings each report discusses",
      "Record whether the report treated each proceeding as genuine, inactive, or directed at different conduct",
    ],
    keywords:
      "complementarity, International Criminal Court, Rome Statute, jurisprudence final year project, Nigeria situation, FinalYearNG",
  },
  {
    slug: "time-to-governors-consent-on-land-assignments",
    title: "Time Taken to Obtain Consent of the Governor for Land Assignments",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Tracks consent files at the land registry and records how many days each stage of an assignment file consumed.",
    description: [
      "Section 22 of the Land Use Act makes an assignment of a statutory right of occupancy depend on the consent of the Governor, and the delay sits in the file rather than in the section. This project, with registry permission, follows a sample of consent applications for assignments in one state and records the date of each stage: submission, charting, demand for fees, and the consent itself.",
      "Report the median number of days, and the stage that consumed the most of them. A file that is still open at the end of the study is counted as open, not as refused. The description is of that sample of files.",
    ],
    focus: [
      "With registry permission, list a sample of applications for consent to assign land in one state",
      "Record the date of submission, charting, fee demand and consent",
      "State the median days and the stage that accounted for most of the wait",
    ],
    keywords:
      "governors consent, Land Use Act, section 22, private and property law final year project, FinalYearNG",
  },
  {
    slug: "daughters-and-family-land-after-ukeje",
    title: "Daughters and Family Land after Ukeje v Ukeje",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Asks families who is named when family land is shared, and whether Ukeje v Ukeje changed that list.",
    description: [
      "Ukeje v Ukeje held that a customary rule which excludes a daughter from inheritance offends the equality guarantee in the Constitution. Family land in one town is often held under a customary rule about who may be allotted a plot, which is a different question from the fixed shares of Islamic inheritance. This project asks consenting families who was named the last time family land was allotted, and whether a daughter was on that list.",
      "Record the reason a family gives when a daughter is left off, and whether anyone mentioned Ukeje. Keep Quranic shares for the Islamic law study. The private-law question here is customary family property and section 42.",
    ],
    focus: [
      "Interview consenting families in one town about the last allotment of family land",
      "Record whether daughters were named, and the reason given if they were left off",
      "Note whether the family had heard of Ukeje v Ukeje and what they understood it to require",
    ],
    keywords:
      "Ukeje v Ukeje, family land, section 42, private and property law final year project, FinalYearNG",
  },
  {
    slug: "statutory-notices-in-premises-recovery-suits",
    title: "Statutory Notices in Premises-Recovery Suits before Magistrate Courts",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Reads recovery files and checks whether the notices the premises-recovery law requires were served before the claim.",
    description: [
      "A landlord who wants possession has to serve the notices the recovery-of-premises law requires, and a suit filed before that service is the defect that most often appears in the file. This project, with the leave of the magistrate court in one town, reads a sample of recovery claims and records the notice that was served, the date of service, and the date the claim was filed.",
      "Mark a file in which the notice period had not expired, a file in which the notice was served on the wrong person, and a file in which no notice is exhibited. The count of those three defects is the result. Names of tenants stay in the court file.",
    ],
    focus: [
      "With court permission, read a sample of premises-recovery files in one town",
      "Record the notice served, the date of service and the date of filing",
      "Count files with a short notice, service on the wrong person, or no notice exhibited",
    ],
    keywords:
      "recovery of premises, statutory notice, landlord and tenant, private and property law final year project, FinalYearNG",
  },
  {
    slug: "whatsapp-chats-treated-as-contracts",
    title: "WhatsApp Chats That Traders Treat as Contracts",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Collects chat threads traders rely on and marks which messages are an offer, an acceptance or only a negotiation.",
    description: [
      "Traders in one town agree prices and delivery dates in WhatsApp chats and later call the chat a contract. Formation still depends on an offer, an acceptance, consideration and an intention to be bound. This project collects threads that consenting traders say they would sue on, and marks the message that states the goods and the price, the message that accepts, and the messages that are only enquiries.",
      "Apply the Evidence Act provisions on electronic records only far enough to say whether a screenshot the trader saved could be produced. The result is a marking of each thread, and a count of how many contain both an offer and an acceptance.",
    ],
    focus: [
      "Collect WhatsApp threads that consenting traders in one town treat as binding",
      "Mark the offer, the acceptance and the messages that are only negotiation",
      "State whether the saved screenshot could be produced under the electronic-records provisions",
    ],
    keywords:
      "WhatsApp contract, offer and acceptance, electronic evidence, private and property law final year project, FinalYearNG",
  },
  {
    slug: "defamation-claims-that-started-on-whatsapp",
    title: "Defamation Claims that Started with a WhatsApp Message",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Reviews High Court files that began with a WhatsApp message and records the facts the claimant pleaded as true or as false.",
    description: [
      "A WhatsApp message published to a group can be a libel if it is defamatory, refers to the claimant, and was published, and the defence of truth has to be pleaded with particulars. This project reads a small set of High Court defamation files that began with a WhatsApp message and records the words complained of, the group they were sent to, and the facts pleaded as true.",
      "Note whether the defendant pleaded justification, fair comment, or qualified privilege. A file that annexes the message is stronger material than a file that only describes it. Use file numbers. The words can be quoted only as far as the pleading requires.",
    ],
    focus: [
      "Identify High Court defamation files that began with a WhatsApp message",
      "Record the words complained of and the size of the group they were sent to",
      "Record which defence was pleaded, and the particulars given for truth",
    ],
    keywords:
      "WhatsApp defamation, justification, libel, private and property law final year project, FinalYearNG",
  },
  {
    slug: "compensation-for-land-acquired",
    title: "Compensation Assessed for Land Compulsorily Acquired",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Compares figures in acquisition files with the heads of compensation in the Land Use Act and the sum claimants say they received.",
    description: [
      "When a statutory right of occupancy is revoked for a public purpose, the Land Use Act sets the heads of compensation, and claimants in one town often describe a figure that does not match the assessment. This project reads a sample of acquisition files, lists the heads the assessment used, and asks consenting claimants what they received and on what date.",
      "A building, an improvement, and rent are different heads. Record which head the file assessed and which head the claimant expected. The comparison is between the Act, the assessment, and the sum the claimant confirms. It is not a fresh valuation.",
    ],
    focus: [
      "Read a sample of compulsory-acquisition files for land in one town",
      "List the heads of compensation the assessment used, beside the heads in the Land Use Act",
      "Ask consenting claimants what they received and when",
    ],
    keywords:
      "compulsory acquisition, compensation, Land Use Act, private and property law final year project, FinalYearNG",
  },
  {
    slug: "customary-tenancy-and-leases-on-the-city-edge",
    title: "Customary Tenancy and Written Leases on the Edge of a City",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Interviews landholders and occupiers in one peri-urban community and classifies each holding as customary tenancy or a lease.",
    description: [
      "On the edge of a city, a family may put an occupier on land for a seasonal payment, or a survey plan and a written term of years may already exist. The first is customary tenancy. The second is a lease, and it raises the consent question under the Land Use Act if a statutory title is being alienated. This project interviews landholders and occupiers in one community and classifies each holding.",
      "Ask what was paid, whether a writing exists, who witnesses the arrangement, and whether anyone has applied for consent of the Governor. A payment called rent in conversation may still be a customary tribute. Classify from the facts, and state the fact that decided each file.",
    ],
    focus: [
      "Interview consenting landholders and occupiers in one community on the edge of a city",
      "Record the payment, the writing and the witnesses for each holding",
      "Classify each holding as customary tenancy or a term of years, and say which fact decided it",
    ],
    keywords:
      "customary tenancy, lease, peri-urban land, private and property law final year project, FinalYearNG",
  },
  {
    slug: "defects-that-delay-probate-in-the-high-court",
    title: "Defects that Delay a Grant of Probate in a State High Court",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Reads probate files and records the months from death to grant, together with the defect named at each long adjournment.",
    description: [
      "A grant of probate in a State High Court waits on the will, the executors, the inventory and the affidavits, and a missing item produces an adjournment that families experience as delay. This project, with registry permission, reads a sample of probate files and records the date of death, the date of application, the date of grant, and the defect the court or the registry named.",
      "Sort the defects into a will that is not produced, a witness affidavit, an inventory, and a caveat. Report the median months from death to grant. A file still pending is reported as pending. The study explains the wait in that sample.",
    ],
    focus: [
      "With registry permission, read a sample of probate files in a State High Court",
      "Record the dates of death, application and grant",
      "Name the defect recorded at each long adjournment and group those defects",
    ],
    keywords:
      "probate, grant of probate, wills, private and property law final year project, High Court, FinalYearNG",
  },
  {
    slug: "generator-noise-as-private-nuisance",
    title: "Generator Noise in a Residential Area as Private Nuisance",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Sets resident accounts of generator noise beside Nigerian nuisance cases and the remedy each of those cases gave.",
    description: [
      "Private nuisance protects the use of land against a substantial and unreasonable interference, and generator noise in a residential compound in one town is the interference residents actually describe. This project reads the leading Nigerian nuisance cases, states the remedy each one gave, and interviews residents of one area about the hours, the source, and any letter or suit that followed.",
      "A complaint that never left the compound is a different result from a letter from a lawyer and from a filed claim. The case law supplies the test. The interviews supply the local facts. Together they show whether the interference residents describe would meet the threshold the cases use.",
    ],
    focus: [
      "State the test and the remedy in a short list of Nigerian private-nuisance cases",
      "Interview consenting residents in one area about hours, source and any complaint they made",
      "Compare those accounts with the threshold in the cases",
    ],
    keywords:
      "private nuisance, generator noise, tort, private and property law final year project, FinalYearNG",
  },
  {
    slug: "occupier-when-a-shopper-is-injured-in-an-market",
    title: "Who the Law Treats as Occupier when a Shopper Is Injured in a Market",
    field: "law",
    faculty: "Faculty of Law",
    department: "Private and Property Law",
    summary:
      "Asks traders and the market authority who they hold responsible for a shopper injury, then compares those answers with the case law.",
    description: [
      "Occupiers liability turns on control of the premises, and a market aisle in one town may be under a trader, a market committee, or the local government at the same time. This project asks traders and the market authority who they believe pays when a shopper is injured by a broken slab, a falling shutter or an open drain, and records any incident they will describe.",
      "Set those answers beside the Nigerian cases on occupiers and the control test. The research question is who has control of the spot where the injury happens. Names of injured people are unnecessary. The place, the hazard and the person who locks the stall at night are enough.",
    ],
    focus: [
      "Ask traders and the market authority who they hold responsible for a shopper injury",
      "Record the hazard and who locks or repairs the spot where it sits",
      "Apply the control test from the occupiers-liability cases to that spot",
    ],
    keywords:
      "occupiers liability, market injury, control test, private and property law final year project, FinalYearNG",
  },
  {
    slug: "councils-after-the-2024-local-government-judgment",
    title: "Local Councils after the 2024 Supreme Court Judgment on Council Funds",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Reads the 2024 judgment on local-government funds and records what councils say changed in the path of their allocations.",
    description: [
      "In Attorney-General of the Federation v Attorney-General of Abia State and others, decided in 2024, the Supreme Court held that local-government allocations are to reach the councils themselves. This project reads the orders in that judgment and asks finance officers of councils, where they agree to speak, what changed in the account that receives the allocation and in the approvals required before the council spends it.",
      "An officer description is not a bank statement. Where a council will show a redacted advice or a circular, attach the description of that document. The finding is the distance between the order and the practice the officers describe in one state.",
    ],
    focus: [
      "State the orders in the 2024 Supreme Court judgment on local-government funds",
      "Ask consenting council finance officers what changed in the path of allocations",
      "Compare those accounts with the orders, and note any circular the council can show",
    ],
    keywords:
      "local government autonomy, Supreme Court 2024, council funds, public law final year project, FinalYearNG",
  },
  {
    slug: "bail-rulings-in-magistrate-courts",
    title: "Bail Rulings in Non-Capital Cases at Magistrate Courts",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "With the leave of the court, records bail grants and refusals over a sitting week and the reason each ruling gives.",
    description: [
      "The Administration of Criminal Justice Act, and the state law that adopts it, treats bail in a non-capital case as the default, subject to stated exceptions, and the ruling in the magistrate court is where that default is applied or set aside. This project, with the leave of the court, attends a sitting week and records each bail application in a non-capital matter: granted, refused, or stood down.",
      "Write down the reason the court states. Conditions such as a surety, a sum, or a national identity number are part of the record. No names of defendants. The week is the population. Say so when the sample is too small for a wider claim.",
    ],
    focus: [
      "With leave of the court, attend bail applications in non-capital cases for one sitting week",
      "Record each result as granted, refused or stood down, with the reason stated",
      "List the conditions attached to grants, without naming defendants",
    ],
    keywords:
      "bail, magistrate court, Administration of Criminal Justice Act, public law final year project, FinalYearNG",
  },
  {
    slug: "foi-replies-from-state-ministries",
    title: "Replies of State Ministries to Freedom of Information Requests",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Tracks a small set of Freedom of Information requests and records a grant, the ground of refusal, or silence.",
    description: [
      "The Freedom of Information Act 2011 gives a right to records held by a public institution, and ministries in the states still argue about whether the Act binds them. This project files a small number of precise requests with State ministries, keeps the proof of delivery, and records the reply: a grant, a refusal that names a section, or no reply within the statutory period.",
      "Choose records that exist in the ordinary work of the ministry, such as a budget line already tabled or a contract award already announced. The study is of the reply. It is not a demand for personal files. Quote the refusal ground next to the section the ministry cites, and note the days from delivery to reply.",
    ],
    focus: [
      "File a small set of precise Freedom of Information requests with ministries and keep proof of delivery",
      "Record a grant, a refusal ground, or no reply within the statutory period",
      "Set any refusal beside the section the ministry cites and the cases on whether the Act binds a state",
    ],
    keywords:
      "Freedom of Information Act, state ministry, refusal ground, public law final year project, FinalYearNG",
  },
  {
    slug: "awaiting-trial-time-in-the-custodial-centre",
    title: "Time Awaited before Trial at the Custodial Centre",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "With Correctional Service permission, records how long a sample of awaiting-trial inmates have been held and whether a charge exists.",
    description: [
      "Awaiting-trial detention is a public-law problem of liberty and of the duty to bring a person before a court. This project depends on written permission from the Nigerian Correctional Service. From the records the Service agrees to open, it takes a sample of inmates at the custodial centre who have not been convicted and records the date of admission, the offence alleged, and whether a charge number is on the file.",
      "Report durations in bands, such as under three months, under one year, and longer. Do not publish names, photographs or register numbers. If permission is refused, the project cannot switch to informal interviews inside the centre. The method includes that limit so the study stays lawful.",
    ],
    focus: [
      "Obtain written permission from the Nigerian Correctional Service before any record is opened",
      "From the records released, note admission date, alleged offence and whether a charge number exists",
      "Report the durations in bands, with no names or register numbers",
    ],
    keywords:
      "awaiting trial, custodial centre, pre-trial detention, public law final year project, FinalYearNG",
  },
  {
    slug: "chapter-ii-claims-decided-by-nigerian-courts",
    title: "Chapter II Claims Decided by Nigerian Courts since 1999",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Collects cases in which a claimant asked a court to enforce a Chapter II duty, and the ground on which the claim stood or fell.",
    description: [
      "Section 6 of the 1999 Constitution limits the courts on Chapter II, and claimants still ask judges to enforce a duty on education, housing or health. This project collects reported cases since 1999 in which the claim was framed as a Chapter II duty, and records the ground of the decision: non-justiciability, a statute that had already provided for the right, or a link the court accepted to a Chapter IV right.",
      "A short list of the leading cases can anchor the sample, but the table has to include the later suits as well, including those dismissed in a few pages. The finding is the ground that now succeeds, if any ground does, and the ground that still fails.",
    ],
    focus: [
      "Collect reported cases since 1999 that ask a court to enforce a Chapter II duty",
      "Record the duty pleaded and the ground on which the claim proceeded or failed",
      "Separate non-justiciability, a statute providing for the right, and a link to Chapter IV",
    ],
    keywords:
      "Chapter II, justiciability, fundamental objectives, public law final year project, 1999 Constitution, FinalYearNG",
  },
  {
    slug: "judicial-review-of-chieftaincy-decisions",
    title: "Grounds of Judicial Review in Chieftaincy Cases",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Reads cases on a chieftaincy appointment or removal and names the public-law ground on which the challenge succeeded or failed.",
    description: [
      "A chieftaincy appointment or deposition in one state is often challenged by judicial review, and the court is asked to keep the deciding body inside the statute and the procedure. This project reads decisions on appointment or removal and names the ground in each one: want of authority, breach of the stated procedure, bias, or a purpose outside the power.",
      "Record the body that made the decision and the relief the court granted. The cultural history of the title can be one paragraph of context. The analysis stays on the public-law ground. Use the case name as the law report gives it.",
    ],
    focus: [
      "Collect decisions that challenge a chieftaincy appointment or removal",
      "Name the public-law ground argued and the ground the court accepted or rejected",
      "Record the deciding body and the relief granted",
    ],
    keywords:
      "judicial review, chieftaincy, ultra vires, public law final year project, FinalYearNG",
  },
  {
    slug: "online-speech-charges-after-the-cybercrimes-amendment",
    title: "Online-Speech Charges after the Cybercrimes (Amendment) Act 2024",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Reads prosecutions that began with a social-media post and states the section charged after the 2024 amendment.",
    description: [
      "The Cybercrimes (Amendment) Act 2024 changed the provisions prosecutors had used against online speech. This project reads prosecutions and fundamental-rights suits, after the amendment came into force, in which the allegation began with a social-media post, and records the section charged, the court, and whether a rights application was filed in reply.",
      "Compare the wording of the amended section with the wording of the charge. A charge that repeats the old text is a finding. Quote only as much of a post as the judgment itself quotes. The study is of the charge and the rights response, under the amended Act.",
    ],
    focus: [
      "Read the speech-related sections of the Cybercrimes Act as amended in 2024",
      "Collect post-amendment prosecutions that began with a social-media post and record the section charged",
      "Note any fundamental-rights suit filed in reply and the order it obtained",
    ],
    keywords:
      "Cybercrimes Amendment Act 2024, online speech, fundamental rights, public law final year project, Nigeria, FinalYearNG",
  },
  {
    slug: "judicial-records-of-plea-bargains-under-the-acjl",
    title: "What Judges Record in a Plea Bargain",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Reviews plea-bargain files and checks the note a judge made on whether the defendant understood the agreement.",
    description: [
      "The Administration of Criminal Justice Act, and a state law that copies it, provides for plea bargains, and the protection in that procedure is the record that the defendant understood the agreement and entered it freely. This project, with court permission, reads a sample of files in which a plea bargain was accepted and looks for that note: the judge explanation, the defendant confirmation, and the sentence that followed.",
      "A file with an agreement attached but no note of the enquiry is a different result from a file in which the enquiry is recorded. Count both. Names of defendants are unnecessary. The section in force in that court should be quoted beside the extract from the record.",
    ],
    focus: [
      "With court permission, read files in which a plea bargain was accepted",
      "Record whether the judge noted that the defendant understood and accepted the agreement",
      "Set that note beside the plea-bargain section in force in that court",
    ],
    keywords:
      "plea bargain, Administration of Criminal Justice Act, voluntariness, public law final year project, criminal procedure, FinalYearNG",
  },
  {
    slug: "bid-openings-and-the-procurement-law",
    title: "Steps at Public Bid Openings under the Procurement Law",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Compares a small number of public bid openings with the opening procedure in the procurement law in force.",
    description: [
      "The Public Procurement Act, and the state procurement law where the contract is a state contract, tells a procuring entity how a public bid is opened, including who may attend and what is read aloud. This project attends a small number of openings that are advertised as public, or reads the attendance record where the entity allows it, and ticks each statutory step that was taken.",
      "A step in the Law and a step on the day are separate columns. Note the office, the date and the procurement title. Bid prices can be reported as the figure read in public. The sample is the openings the student could actually attend in the session.",
    ],
    focus: [
      "List the bid-opening steps in the procurement law that governs the contract",
      "Attend advertised public openings, or read attendance records the entity agrees to show",
      "Tick each statutory step that was carried out and each step that was not",
    ],
    keywords:
      "public procurement, bid opening, Public Procurement Act, public law final year project, FinalYearNG",
  },
  {
    slug: "direct-criminal-complaints-under-the-acjl",
    title: "Direct Criminal Complaints under the Administration of Criminal Justice Law",
    field: "law",
    faculty: "Faculty of Law",
    department: "Public Law",
    summary:
      "Reads the direct-complaint sections in force and a sample of complaint files, and records the defect the court named in each one.",
    description: [
      "The Administration of Criminal Justice Act, and the state law that adopts it, allows a private person to lay a complaint directly before a court, and practice directions often limit that route. This project reads the sections and any direction in force, then, with court permission, reads a sample of complaint files and records the defect the court named.",
      "Sort the defects into a complaint that belongs with the police, a missing deposition, and a complaint the directions say should not have been accepted. The comparison is between the section, any practice direction, and the file.",
    ],
    focus: [
      "Read the direct-complaint sections and any practice direction in force",
      "With court permission, read a sample of direct-complaint files",
      "Record the defect named in each file and group those defects",
    ],
    keywords:
      "direct criminal complaint, Administration of Criminal Justice Act, practice direction, public law final year project, FinalYearNG",
  },
];
