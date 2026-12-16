import json
import os

THEORY_DIR = os.path.join(os.path.dirname(__file__), "grammar_theory")
os.makedirs(THEORY_DIR, exist_ok=True)

THEORY_DATA = {
    "verb_tenses": {
        "topic_slug": "verb_tenses",
        "title": "The English Tense & Aspect System",
        "order_index": 1,
        "level_range": "A1-C1",
        "summary": "Master the interaction between time (present, past, future) and aspect (simple, continuous, perfect, perfect continuous).",
        "concepts": [
            {
                "concept": "Present Simple",
                "content": "Used for permanent truths, universal facts, habitual routines, and scheduled official timetables.",
                "rules": [
                    "Affirmative: Subject + Verb (+ -s/-es for he/she/it). Example: 'She conducts research.'",
                    "Negative and Interrogative: Formed with auxiliary 'do / does'. Example: 'Does he work here? He does not work here.'",
                    "Stative Verbs: Verbs expressing perception, emotion, cognition, and possession (know, believe, understand, belong, taste) are strictly used in the simple aspect."
                ],
                "examples": [
                    {"sentence": "Water boils at 100 degrees Celsius under standard atmospheric pressure.", "explanation": "Scientific law and universal truth."},
                    {"sentence": "The international express train departs at 08:15 every morning.", "explanation": "Fixed official timetable or calendar schedule."}
                ]
            },
            {
                "concept": "Present Continuous",
                "content": "Describes actions occurring right now, temporary situations, evolving trends, and irritating habits with 'always'.",
                "rules": [
                    "Formation: Subject + am/is/are + verb-ing.",
                    "Temporary Actions: Describes activities occurring around the present moment that are not permanent.",
                    "Annoying Habits: Expresses irritation when combined with adverbs like 'always' or 'constantly'.",
                    "Arrangements: Refers to confirmed future arrangements involving other parties."
                ],
                "examples": [
                    {"sentence": "He is constantly leaving his confidential documents unattended on the desk.", "explanation": "Expressing irritation and criticism with 'constantly'."},
                    {"sentence": "We are meeting the external auditors at three o'clock tomorrow afternoon.", "explanation": "Confirmed future appointment with third parties."}
                ]
            },
            {
                "concept": "Present Perfect Simple",
                "content": "Connects past actions directly with the present moment, focusing on completed experience, unfinished time frames, and present consequences.",
                "rules": [
                    "Formation: Subject + have/has + past participle.",
                    "Unfinished Time: Used with open time periods such as 'this week', 'today', 'so far', and 'in recent years'.",
                    "Specific Adverbs: Frequently combined with 'just', 'already', 'yet', 'ever', 'never', 'since' (specific start date), and 'for' (duration)."
                ],
                "examples": [
                    {"sentence": "Dr. Miller has published three groundbreaking papers on neural networks this year.", "explanation": "Action completed within an unfinished time period (this year)."},
                    {"sentence": "The finance committee has just approved the proposed annual budget.", "explanation": "Recent completed action with immediate relevance to current decisions."}
                ]
            },
            {
                "concept": "Present Perfect Continuous",
                "content": "Focuses on the ongoing duration, physical process, or visible result of an activity that began in the past and continues to the present.",
                "rules": [
                    "Formation: Subject + have/has been + verb-ing.",
                    "Focus on Process: Highlights the effort and length of the action itself, rather than whether it reached completion.",
                    "Visible Evidence: Often explains a current observable state (e.g., physical exhaustion, dirty clothes, wet pavement)."
                ],
                "examples": [
                    {"sentence": "I am exhausted because I have been reviewing audit reports for six straight hours.", "explanation": "Visible physical effect resulting from an extended ongoing process."},
                    {"sentence": "How long have you been studying structural engineering?", "explanation": "Inquiring about cumulative duration up to the present moment."}
                ]
            },
            {
                "concept": "Past Simple & Past Continuous",
                "content": "Contrasts definitive completed past actions with background narrative scenes and interrupted activities.",
                "rules": [
                    "Past Simple: Definite, completed action at a specific, stated, or clearly implied moment in the past.",
                    "Past Continuous: Action in progress at a specific past moment, setting atmospheric narrative background.",
                    "Interrupted Actions: Longer background action in Past Continuous linked by 'while/as' interrupted by Past Simple linked by 'when'."
                ],
                "examples": [
                    {"sentence": "While the lead technician was recalibrating the sensors, the power supply failed.", "explanation": "Ongoing background process interrupted by an abrupt single event."},
                    {"sentence": "The corporation established its headquarters in Zurich in 1998.", "explanation": "Single completed historical action at a fixed past date."}
                ]
            },
            {
                "concept": "Past Perfect Simple & Continuous",
                "content": "Establishes narrative chronological precedence, representing the past before another past reference point.",
                "rules": [
                    "Past Perfect Simple: Subject + had + past participle. Guarantees that one event concluded before another past event took place.",
                    "Past Perfect Continuous: Subject + had been + verb-ing. Emphasizes the duration of an ongoing action prior to a subsequent past event.",
                    "Time Linkers: Commonly governed by 'by the time', 'scarcely / hardly... when', and 'no sooner... than'."
                ],
                "examples": [
                    {"sentence": "By the time the emergency team arrived, the security guards had already evacuated the building.", "explanation": "Action completed before the second past action took place."},
                    {"sentence": "She had been researching the virus for a decade before discovering the active antibody.", "explanation": "Duration of an ongoing past effort prior to a historical milestone."}
                ]
            },
            {
                "concept": "Used To, Would, and Be/Get Used To",
                "content": "Distinguishes between discontinued past habits or states and the psychological condition of being accustomed to a circumstance.",
                "rules": [
                    "Used to + bare infinitive: Expresses past states and repeated past actions that no longer apply in the present.",
                    "Would + bare infinitive: Repeated past dynamic actions only. Crucial rule: 'would' can never describe past states (e.g., NOT 'I would live in Spain').",
                    "Be used to + noun / -ing: Being accustomed to a situation (state).",
                    "Get used to + noun / -ing: The gradual process of adapting to a new environment."
                ],
                "examples": [
                    {"sentence": "We used to own a townhouse in Edinburgh, but we sold it three years ago.", "explanation": "Past state that is no longer true; 'would' is ungrammatical here."},
                    {"sentence": "Every summer, my grandfather would take us sailing across the archipelago.", "explanation": "Repeated dynamic action in the past (would + bare infinitive)."},
                    {"sentence": "After working in London for six months, she got used to commuting on the underground.", "explanation": "Process of adapting to an unfamiliar routine (get used to + -ing)."}
                ]
            },
            {
                "concept": "Future Aspects: Continuous, Perfect, and Projections",
                "content": "Selects nuanced future constructions depending on spontaneity, premeditation, deadlines, or duration.",
                "rules": [
                    "Will: Instantaneous decisions, promises, and predictions lacking immediate physical proof.",
                    "Be going to: Premeditated intentions and predictions founded upon observable physical evidence.",
                    "Future Continuous (will be doing): Action that will be actively in progress at a precise point in the future.",
                    "Future Perfect (will have done): Action completed prior to a designated future deadline ('by next Friday', 'by 2030')."
                ],
                "examples": [
                    {"sentence": "Look at the dark clouds gathering over the bay; a storm is going to hit soon.", "explanation": "Prediction grounded in immediate visible evidence."},
                    {"sentence": "By this time next year, the engineers will have completed the transatlantic tunnel.", "explanation": "Action completed before a defined future deadline (Future Perfect)."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "I am knowing the project director since three years.",
                "correction": "I have known the project director for three years.",
                "why": "'Know' is a stative verb that rejects the continuous aspect, and ongoing duration up to now demands the Present Perfect Simple."
            },
            {
                "mistake": "When I was at university, I would have a vintage motorcycle.",
                "correction": "When I was at university, I used to have a vintage motorcycle.",
                "why": "'Would' can only describe repeated dynamic actions in the past, never past states or possession."
            },
            {
                "mistake": "By next Friday afternoon, our team will finish all software tests.",
                "correction": "By next Friday afternoon, our team will have finished all software tests.",
                "why": "A time marker beginning with 'by + future time' requires the Future Perfect Simple to signal prior completion."
            }
        ]
    },
    "modals": {
        "topic_slug": "modals",
        "title": "Modal and Semi-Modal Verbs",
        "order_index": 2,
        "level_range": "A2-C1",
        "summary": "Master core modals, semi-modals, past modal deductions, and nuances of obligation, prohibition, and necessity.",
        "concepts": [
            {
                "concept": "Ability: General vs. Specific Achievement",
                "content": "Distinguishes between general past potential and successful achievement on a single past occasion.",
                "rules": [
                    "Can / Could: Expresses general ability in the present and past ('I could run fast in my youth').",
                    "Was / Were able to OR Managed to: Mandatory when referring to a specific, successful outcome on a single occasion in the past.",
                    "Could have done: Ability or opportunity existed in the past, but the subject failed or chose not to carry it out."
                ],
                "examples": [
                    {"sentence": "Despite the blizzard and icy roads, the rescue crew was able to reach the stranded hikers.", "explanation": "Specific successful achievement on a single past occasion ('could reach' is ungrammatical here)."},
                    {"sentence": "You could have warned me about the executive audit before I submitted the report.", "explanation": "Unrealized past opportunity or implied reprimand."}
                ]
            },
            {
                "concept": "Obligation, Prohibition, and Absence of Necessity",
                "content": "Differentiates internal personal conviction, external regulations, and total freedom from obligation.",
                "rules": [
                    "Must: Internal obligation imposed by the speaker's own conviction, or formal written regulations.",
                    "Have to: External obligation compelled by laws, company policies, or external circumstances.",
                    "Mustn't: Absolute prohibition ('it is strictly forbidden').",
                    "Don't have to / Needn't: Absence of obligation ('it is completely optional, though permissible').",
                    "Had better: Strong imperative advice carrying an explicit or implicit negative consequence if unheeded."
                ],
                "examples": [
                    {"sentence": "Personnel mustn't enter the cleanroom without sterile protective apparel.", "explanation": "Strict safety prohibition; unauthorized entry is forbidden."},
                    {"sentence": "You don't have to attend the orientation session if you completed it online.", "explanation": "Lack of necessity; attendance is optional."},
                    {"sentence": "You had better submit the revised proposal before noon, or the client will cancel the contract.", "explanation": "Urgent advice warning of severe negative repercussions."}
                ]
            },
            {
                "concept": "Present and Future Modal Deduction",
                "content": "Expresses varying degrees of certainty regarding current situations based on logical reasoning.",
                "rules": [
                    "Must be: High certainty (95%+) that a condition is true based on compelling evidence.",
                    "Can't / Couldn't be: High certainty (95%+) that a condition is logically impossible.",
                    "May / Might / Could: Moderate possibility (around 50%) that something is true.",
                    "Caution: 'Can' cannot express speculative probability in a specific situation (e.g., NOT 'It can rain tomorrow')."
                ],
                "examples": [
                    {"sentence": "The executive suite lights are switched off; the director must be in the boardroom.", "explanation": "Logical deduction of high probability based on observable facts."},
                    {"sentence": "That cannot be Arthur's signature; he is currently attending a summit in Tokyo.", "explanation": "High logical deduction of absolute impossibility."}
                ]
            },
            {
                "concept": "Past Modal Speculation and Regret",
                "content": "Constructs hypotheses, deductions, and retrospective evaluations about past events.",
                "rules": [
                    "Must have + past participle: High certainty that an action occurred in the past.",
                    "Can't / Couldn't have + past participle: High certainty that a past event was impossible.",
                    "May / Might / Could have + past participle: Speculation about an uncertain past event.",
                    "Needn't have + past participle: The subject performed the action, but it proved to be completely unnecessary in retrospect.",
                    "Didn't need to + infinitive: The action was not required, and typically was not performed."
                ],
                "examples": [
                    {"sentence": "The runway is covered in ice; the pilot must have anticipated severe turbulence.", "explanation": "Deduction about a past action based on current evidence."},
                    {"sentence": "We needn't have booked an executive transfer; the hotel provided a complimentary limousine.", "explanation": "An action was carried out that in retrospect was redundant."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "The fire spread through the gallery, but everyone could escape safely.",
                "correction": "The fire spread through the gallery, but everyone managed to escape safely.",
                "why": "'Could' denotes general ability only; single successful achievements in difficult circumstances require 'managed to' or 'was/were able to'."
            },
            {
                "mistake": "You mustn't attend the meeting if your flight was delayed.",
                "correction": "You don't have to attend the meeting if your flight was delayed.",
                "why": "'Mustn't' implies a strict prohibition, whereas 'don't have to' signifies that attendance is not obligatory."
            },
            {
                "mistake": "He didn't need to buy travel insurance, but he bought it anyway.",
                "correction": "He needn't have bought travel insurance because his premium credit card already included it.",
                "why": "When an action was executed unnecessarily, standard English requires 'needn't have + past participle'."
            }
        ]
    },
    "verb_patterns": {
        "topic_slug": "verb_patterns",
        "title": "Verb Patterns: Gerunds vs. Infinitives",
        "order_index": 3,
        "level_range": "B1-C1",
        "summary": "Master verbs followed by gerunds, full infinitives, bare infinitives, prepositions, and verbs that alter meaning with both.",
        "concepts": [
            {
                "concept": "Verbs Followed Exclusively by Gerunds (-ing)",
                "content": "Specific verbs and expressions that systematically take a gerund acting as the direct object.",
                "rules": [
                    "Core Verbs: Admit, avoid, consider, delay, deny, enjoy, escape, finish, imagine, involve, postpone, recommend, suggest.",
                    "Prepositions: Every verb following a preposition or phrasal verb must take the -ing form (e.g., 'insist on doing', 'look forward to meeting').",
                    "Idiomatic Expressions: It is no use / good, there is no point in, be worth, can't help, can't stand."
                ],
                "examples": [
                    {"sentence": "The board recommended postponing the initial public offering until market stability returns.", "explanation": "'Recommend' and 'postpone' both require the gerund form."},
                    {"sentence": "She has always looked forward to leading an international research expedition.", "explanation": "'To' is a preposition here, requiring the gerund 'leading'."}
                ]
            },
            {
                "concept": "Verbs Followed Exclusively by to-Infinitives",
                "content": "Verbs that require a full infinitive with 'to' to denote intention, future action, or decision.",
                "rules": [
                    "Core Verbs: Afford, agree, appear, arrange, choose, decide, demand, fail, hesitate, hope, manage, offer, plan, promise, refuse, tend, threaten.",
                    "Verb + Object + to-infinitive: Advise, allow, convince, encourage, forbid, force, permit, persuade, remind, warn."
                ],
                "examples": [
                    {"sentence": "The administration refused to negotiate with the striking union leaders.", "explanation": "'Refuse' is followed by the to-infinitive."},
                    {"sentence": "The legal advisor convinced the executive to settle the dispute out of court.", "explanation": "Pattern: convince + object + to-infinitive."}
                ]
            },
            {
                "concept": "Dual-Pattern Verbs with Dramatic Meaning Change",
                "content": "High-frequency Cambridge B2/C1 verbs where choosing a gerund versus an infinitive radically shifts meaning.",
                "rules": [
                    "Remember / Forget + to-do: Duty or task to be executed in the future ('Remember to lock the vault').",
                    "Remember / Forget + doing: Recollection of a past memory or event ('I remember locking the vault').",
                    "Stop + to-do: Interrupt an activity in order to do another ('He stopped to smoke').",
                    "Stop + doing: Terminate an ongoing activity permanently or temporarily ('He stopped smoking').",
                    "Try + to-do: Exert effort to accomplish a challenging goal ('Try to open the jammed lock').",
                    "Try + doing: Conduct an experiment to see what happens ('Try lubricating the lock with graphite').",
                    "Regret + to-do: Formally announce unpleasant news ('We regret to inform you that...').",
                    "Regret + doing: Feel remorse regarding a past action ('She regretted resigning so hastily')."
                ],
                "examples": [
                    {"sentence": "Please remember to submit your travel receipts to accounting before Friday.", "explanation": "Fulfilling an obligatory future duty."},
                    {"sentence": "I vividly remember walking across the Golden Gate Bridge in thick fog.", "explanation": "Recalling a vivid past experience."}
                ]
            },
            {
                "concept": "Bare Infinitives and Causative Verbs",
                "content": "Structures where the infinitive particle 'to' is omitted following causative or perception verbs.",
                "rules": [
                    "Make and Let: Subject + make / let + object + bare infinitive (e.g., 'They made him sign the confession').",
                    "Passive Transformation: In the passive voice, 'make' requires a to-infinitive ('He was made to sign the confession'). 'Let' is replaced by 'be allowed to'.",
                    "Verbs of Perception: Hear, see, watch, notice + object + bare infinitive (completed action) vs. -ing (action in progress)."
                ],
                "examples": [
                    {"sentence": "The strict regulations made all chemical laboratories update their safety protocols.", "explanation": "Active causative 'make + object + bare infinitive'."},
                    {"sentence": "The suspect was made to surrender his passport to the border authority.", "explanation": "Passive construction demands 'be made + to-infinitive'."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "The lead researcher suggested to postpone the trial.",
                "correction": "The lead researcher suggested postponing the trial / suggested that we postpone the trial.",
                "why": "'Suggest' cannot be followed by an infinitive with 'to'; it requires a gerund or a 'that'-clause."
            },
            {
                "mistake": "We look forward to hear from you soon.",
                "correction": "We look forward to hearing from you soon.",
                "why": "In 'look forward to', 'to' is a preposition, which requires a gerund instead of a base verb."
            },
            {
                "mistake": "The security officer made him to open his briefcase.",
                "correction": "The security officer made him open his briefcase.",
                "why": "Active causative 'make' takes a bare infinitive without 'to'."
            }
        ]
    },
    "conditionals": {
        "topic_slug": "conditionals",
        "title": "Conditionals and Hypothetical Meaning",
        "order_index": 4,
        "level_range": "B1-C1",
        "summary": "Master standard conditionals (0-3), mixed conditionals, inverted formal conditionals, and alternatives to 'if'.",
        "concepts": [
            {
                "concept": "Zero and First Conditionals",
                "content": "Expresses universal scientific truths, automated consequences, and realistic future possibilities.",
                "rules": [
                    "Zero Conditional: If + Present Simple, Present Simple. Used for invariable scientific facts and automated rules.",
                    "First Conditional: If + Present Simple, will + bare infinitive (or modal / imperative). Real and plausible future situations.",
                    "Modal Nuances: Can replace 'will' with 'may', 'might', or 'should' to indicate reduced probability."
                ],
                "examples": [
                    {"sentence": "If the core temperature exceeds 800 degrees, the automatic cooling system activates.", "explanation": "Zero conditional expressing automated scientific cause and effect."},
                    {"sentence": "If the government passes the fiscal reform, domestic investments will rise sharply.", "explanation": "First conditional expressing a realistic future hypothesis."}
                ]
            },
            {
                "concept": "Second and Third Conditionals",
                "content": "Constructs hypothetical situations in the present/future and counterfactual regrets in the past.",
                "rules": [
                    "Second Conditional: If + Past Simple, would + bare infinitive. Hypothetical, contrary to present fact, or highly improbable future scenario.",
                    "Subjunctive 'Were': In formal English, 'were' is standard for all persons ('If I were you', 'If she were available').",
                    "Third Conditional: If + Past Perfect, would have + past participle. Counterfactual past hypothesis with impossible past consequence."
                ],
                "examples": [
                    {"sentence": "If our corporation had greater financial liquidity, we would acquire the competitor immediately.", "explanation": "Second conditional: contrary to present reality."},
                    {"sentence": "If the navigators had checked the weather radar, they would have avoided the cyclone.", "explanation": "Third conditional: past counterfactual action and missed outcome."}
                ]
            },
            {
                "concept": "Mixed Conditionals",
                "content": "Combines a past counterfactual condition with a present outcome, or a permanent present state with a past result.",
                "rules": [
                    "Type A (Past Condition -> Present Result): If + Past Perfect, would + bare infinitive. A past action or failure affects current reality.",
                    "Type B (Present Condition -> Past Result): If + Past Simple, would have + past participle. A permanent trait or present state influenced a past event."
                ],
                "examples": [
                    {"sentence": "If he had accepted the diplomatic posting in Paris, he would be working as an ambassador today.", "explanation": "Past decision (Type 3 if-clause) causing a present outcome (Type 2 main clause)."},
                    {"sentence": "If she were not so terrified of public speaking, she would have accepted the keynote invitation.", "explanation": "Permanent character trait (Type 2 if-clause) affecting a past decision (Type 3 main clause)."}
                ]
            },
            {
                "concept": "Inverted Formal Conditionals",
                "content": "Eliminates 'if' through auxiliary subject-verb inversion, creating sophisticated C1 academic register.",
                "rules": [
                    "First Conditional Inversion: Should + subject + bare infinitive ('Should you require assistance, contact us').",
                    "Second Conditional Inversion: Were + subject + to-infinitive ('Were the board to approve the proposal, we would expand').",
                    "Third Conditional Inversion: Had + subject + past participle ('Had we received the dispatch earlier, we would have responded').",
                    "Negative Inversion: Never contract 'not' with the auxiliary ('Had we not intervened', NOT 'Hadn't we intervened')."
                ],
                "examples": [
                    {"sentence": "Should you require further clarification regarding the contractual terms, please notify our legal division.", "explanation": "Formal inversion replacing 'If you should require'."},
                    {"sentence": "Had the aerospace company known about the metal fatigue, they would have grounded the fleet.", "explanation": "Formal inversion replacing 'If the aerospace company had known'."}
                ]
            },
            {
                "concept": "Alternatives to 'If' and Hypothetical Wishes",
                "content": "Expands conditional flexibility using advanced connectors and expressions of hypothetical desire.",
                "rules": [
                    "Connectors: Unless ('if not'), provided / providing that, as long as, on condition that, but for (+ noun).",
                    "Wish / If only + Past Simple: Regret regarding an unsatisfactory present state ('I wish I knew his name').",
                    "Wish / If only + Past Perfect: Regret regarding an irreversible past action ('If only we had consulted the blueprints').",
                    "Wish / If only + Would: Frustration with another person's irritating behavior or unwillingness to act."
                ],
                "examples": [
                    {"sentence": "The expedition will proceed as scheduled, provided that the weather conditions remain stable.", "explanation": "Conditional connector specifying an essential requirement."},
                    {"sentence": "I wish the project manager would stop micromanaging every single deliverable.", "explanation": "Expressing irritation and desire for someone else to change their behavior."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "If I will win the grant, I will travel to Antarctica.",
                "correction": "If I win the grant, I will travel to Antarctica.",
                "why": "Future auxiliary 'will' is ungrammatical in standard condition clauses; use the Present Simple."
            },
            {
                "mistake": "Had we not have checked the coordinates, we would have perished.",
                "correction": "Had we not checked the coordinates, we would have perished.",
                "why": "Inverted third conditionals use 'Had + subject + past participle'; adding 'have' creates double auxiliary redundancy."
            },
            {
                "mistake": "I wish I would have studied medicine instead of finance.",
                "correction": "I wish I had studied medicine instead of finance.",
                "why": "Hypothetical past regrets with 'wish' require the Past Perfect ('had studied'), not 'would have'."
            }
        ]
    },
    "passive_causative": {
        "topic_slug": "passive_causative",
        "title": "Passive Voice and Causative Structures",
        "order_index": 5,
        "level_range": "B1-C1",
        "summary": "Master standard passives across all tenses, impersonal reporting passives, and causative 'have/get something done'.",
        "concepts": [
            {
                "concept": "The Standard Passive Across All Tenses",
                "content": "Shifts focus from the agent performing the action to the patient receiving the action, emphasizing results and objectivity.",
                "rules": [
                    "Formula: Subject + appropriate tense of 'be' + past participle (+ by agent).",
                    "Continuous Tenses: Inserts 'being' ('The bridge is being rebuilt', 'The manuscript was being transcribed').",
                    "Modal Passives: Modal + be / have been + past participle ('The theorem must be proved', 'The error could have been avoided').",
                    "Agent Omission: 'By' phrase is omitted when the agent is unknown, obvious, or intentionally anonymous."
                ],
                "examples": [
                    {"sentence": "A cutting-edge particle accelerator is currently being installed at the facility.", "explanation": "Present Continuous passive highlighting ongoing installation."},
                    {"sentence": "All archaeological artifacts must be documented before excavation continues.", "explanation": "Modal passive expressing institutional requirement."}
                ]
            },
            {
                "concept": "Impersonal Reporting Passives",
                "content": "Academic structures used to report claims, beliefs, rumors, and estimates with objective journalistic neutrality.",
                "rules": [
                    "Pattern 1 (Introductory It): It + passive reporting verb (is said / believed / thought / reported) + that-clause.",
                    "Pattern 2 (Personal Subject): Subject + passive reporting verb + to-infinitive (present reference) OR + to have + past participle (past reference).",
                    "Common Reporting Verbs: Allege, assume, believe, claim, consider, estimate, presume, report, say, understand."
                ],
                "examples": [
                    {"sentence": "It is widely believed that the ancient settlement was abandoned due to prolonged drought.", "explanation": "Impersonal passive with introductory 'It' and a that-clause."},
                    {"sentence": "The fugitive executive is claimed to have fled the country under an assumed identity.", "explanation": "Personal passive with a perfect infinitive referencing an earlier past event."}
                ]
            },
            {
                "concept": "Causative Structures: Have and Get Something Done",
                "content": "Expresses arranging for a professional or third party to perform a service, or experiencing an unfortunate accident.",
                "rules": [
                    "Formula: Subject + have / get + object + past participle.",
                    "Arranged Services: The subject does not perform the task themselves, but arranges for another party to do it.",
                    "Adversity: Used when the subject suffers an unfortunate misfortune ('She had her passport stolen').",
                    "Have vs. Get: 'Get' is slightly more informal, or emphasizes the difficulty involved in achieving the result."
                ],
                "examples": [
                    {"sentence": "The pharmaceutical firm had their clinical trials validated by an independent laboratory.", "explanation": "Arranging for a professional third party to perform a complex technical service."},
                    {"sentence": "The diplomat had his smartphone hacked while attending the international conference.", "explanation": "Experiencing an unfortunate adverse incident."}
                ]
            },
            {
                "concept": "Causative Person Patterns: Have Someone Do vs. Get Someone to Do",
                "content": "Nuanced causative constructions where the person performing the task is explicitly named.",
                "rules": [
                    "Have + Person + bare infinitive: Give an instruction, delegate authority, or assign a task ('The director had his assistant draft the memo').",
                    "Get + Person + to-infinitive: Persuade, convince, or overcome resistance to perform a task ('She finally got the landlord to fix the roof')."
                ],
                "examples": [
                    {"sentence": "The chief architect had the engineering team revise the structural blueprints overnight.", "explanation": "Delegating an instruction via 'have + person + bare infinitive'."},
                    {"sentence": "After protracted negotiations, the delegates got the minister to sign the bilateral accord.", "explanation": "Persuasion via 'get + person + to-infinitive'."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "The suspect is believed to steal millions of dollars last year.",
                "correction": "The suspect is believed to have stolen millions of dollars last year.",
                "why": "When the reported action occurred prior to the reporting verb, you must use a perfect infinitive ('to have stolen')."
            },
            {
                "mistake": "I must repair my laptop tomorrow by a technician.",
                "correction": "I must have my laptop repaired tomorrow by a technician.",
                "why": "When paying a technician to perform a service, use the causative 'have + object + past participle'."
            },
            {
                "mistake": "The professor got the student write the essay again.",
                "correction": "The professor got the student to write the essay again.",
                "why": "'Get' followed by a person requires a full to-infinitive ('to write'), unlike 'have' which takes a bare infinitive."
            }
        ]
    },
    "reported_speech": {
        "topic_slug": "reported_speech",
        "title": "Reported Speech and Reporting Verbs",
        "order_index": 6,
        "level_range": "B1-C1",
        "summary": "Master backshifting rules, modal changes, time/place shifts, and advanced reporting verb patterns.",
        "concepts": [
            {
                "concept": "Core Backshifting Rules and Pronoun Shifts",
                "content": "Systematic transformation of direct speech statements into indirect speech when the reporting verb is in the past.",
                "rules": [
                    "Tense Shift: Present Simple -> Past Simple; Present Continuous -> Past Continuous; Past Simple / Present Perfect -> Past Perfect.",
                    "No Backshift Exception: When the reported fact remains universally true or the statement is still valid at the moment of reporting.",
                    "Pronouns & Deictics: Shifts perspectives (e.g., this -> that, here -> there, today -> that day, tomorrow -> the following day, yesterday -> the previous day)."
                ],
                "examples": [
                    {"sentence": "Direct: 'We signed the merger agreement yesterday.' -> Reported: 'They explained that they had signed the merger agreement the previous day.'", "explanation": "Past Simple shifts to Past Perfect and 'yesterday' becomes 'the previous day'."},
                    {"sentence": "The astrophysicist stated that light travels at 300,000 kilometres per second in a vacuum.", "explanation": "No backshift required because the statement represents an immutable scientific truth."}
                ]
            },
            {
                "concept": "Modal Transformation in Indirect Speech",
                "content": "Rules governing how modal verbs adapt or remain unchanged during indirect speech conversion.",
                "rules": [
                    "Will -> Would; Can -> Could; May -> Might; Shall -> Should / Would.",
                    "Unchanged Modals: Could, might, ought to, should, and would do not undergo backshifting.",
                    "Must Shifts: Must -> Had to (for specific obligation); Must remains Must (for deductions or general truths)."
                ],
                "examples": [
                    {"sentence": "Direct: 'You must submit the laboratory report by Friday.' -> Reported: 'The professor insisted that we had to submit the laboratory report by Friday.'", "explanation": "'Must' indicating specific obligation transforms into 'had to'."},
                    {"sentence": "Direct: 'You should consult a physician.' -> Reported: 'She advised that he should consult a physician.'", "explanation": "'Should' expressing advice remains unchanged in reported speech."}
                ]
            },
            {
                "concept": "Reported Questions and Indirect Orders",
                "content": "Converting direct questions and imperative commands into affirmative word order clauses.",
                "rules": [
                    "Word Order: Reported questions use affirmative subject-verb order (Subject + Verb), never question inversion or auxiliary 'do/did'.",
                    "Yes/No Questions: Introduced by 'if' or 'whether' ('He asked whether the flight had departed').",
                    "Commands & Requests: Reporting verb + object + to-infinitive / not to-infinitive (e.g., 'The guard ordered us not to touch the glass')."
                ],
                "examples": [
                    {"sentence": "Direct: 'Where did you find the archaeological manuscript?' -> Reported: 'The curator asked me where I had found the manuscript.'", "explanation": "Inversion and auxiliary 'did' are dropped; standard affirmative word order is restored."},
                    {"sentence": "The inspector instructed the security personnel not to tamper with the evidence.", "explanation": "Negative imperative transformed to 'instruct + object + not to-infinitive'."}
                ]
            },
            {
                "concept": "Advanced Reporting Verb Structures",
                "content": "Replacing basic 'say' and 'tell' with sophisticated Cambridge B2/C1 reporting verbs categorized by syntactic pattern.",
                "rules": [
                    "Verb + to-infinitive: Agree, claim, demand, offer, promise, refuse, threaten ('He offered to drive').",
                    "Verb + Object + to-infinitive: Advise, encourage, forbid, invite, order, persuade, remind, warn.",
                    "Verb + -ing: Admit, deny, recommend, suggest ('She denied leaking the financial data').",
                    "Verb + Preposition + -ing: Apologize for, insist on, object to, confess to.",
                    "Verb + Object + Preposition + -ing: Accuse of, blame for, congratulate on, criticize for."
                ],
                "examples": [
                    {"sentence": "The whistleblower refused to disclose the identity of his confidential informant.", "explanation": "Pattern: refuse + to-infinitive."},
                    {"sentence": "The prosecutor accused the corporation of dumping toxic waste into the municipal river.", "explanation": "Pattern: accuse + object + of + -ing."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "The immigration officer asked me where was I staying in London.",
                "correction": "The immigration officer asked me where I was staying in London.",
                "why": "Reported questions take affirmative statement word order (Subject + Verb), not inverted question order."
            },
            {
                "mistake": "She suggested me to consult an intellectual property lawyer.",
                "correction": "She suggested that I consult an intellectual property lawyer / She suggested consulting a lawyer.",
                "why": "'Suggest' cannot be constructed with 'object + to-infinitive'; it demands a gerund or a 'that'-clause."
            },
            {
                "mistake": "The suspect denied to have seen the surveillance footage.",
                "correction": "The suspect denied having seen the surveillance footage.",
                "why": "'Deny' requires a gerund ('having seen') or a that-clause, never a to-infinitive."
            }
        ]
    },
    "relative_clauses": {
        "topic_slug": "relative_clauses",
        "title": "Relative Clauses and Participle Clauses",
        "order_index": 7,
        "level_range": "B1-C1",
        "summary": "Master defining and non-defining relative clauses, relative pronouns, formal preposition placement, and participle clause reductions.",
        "concepts": [
            {
                "concept": "Defining vs. Non-Defining Relative Clauses",
                "content": "Distinguishes essential identifying information from supplementary, non-essential parenthetical detail.",
                "rules": [
                    "Defining Relative Clauses: Provide vital information to identify the noun. No commas used. 'That' can replace 'who' or 'which'.",
                    "Non-Defining Relative Clauses: Provide extra, non-essential background information. Enclosed between commas. 'That' can NEVER be used.",
                    "Relative Pronoun Omission: In defining clauses, the relative pronoun can be omitted ONLY when it functions as the object of the relative clause."
                ],
                "examples": [
                    {"sentence": "The engineers who developed the supersonic engine won the prestigious aeronautics medal.", "explanation": "Defining clause specifying which engineers won; no commas."},
                    {"sentence": "Professor Higgins, whose revolutionary theory transformed quantum physics, will deliver the keynote address.", "explanation": "Non-defining clause between commas; 'whose' expresses possession."}
                ]
            },
            {
                "concept": "Relative Pronouns and Prepositional Positioning",
                "content": "Rules governing who, whom, which, whose, where, when, and formal preposition placement.",
                "rules": [
                    "Formal Register: Preposition precedes relative pronoun ('the committee to which I submitted the appeal'). 'Whom' must be used for persons ('the mentor with whom I collaborated').",
                    "Informal Register: Preposition placed at the end of the relative clause ('the committee which I submitted the appeal to').",
                    "Sentential Relative Clauses: 'Which' can refer back to an entire preceding clause or idea, not merely a single noun."
                ],
                "examples": [
                    {"sentence": "The clinical trial in which the new compound was tested yielded remarkable efficacy.", "explanation": "Formal syntax: preposition 'in' placed directly before 'which'."},
                    {"sentence": "The government refused to raise public salaries, which sparked nationwide strikes across the country.", "explanation": "'Which' refers back to the entire preceding proposition (the refusal to raise salaries)."}
                ]
            },
            {
                "concept": "Reduced Relative Clauses and Participle Clauses",
                "content": "Condenses lengthy relative clauses into concise present (-ing) and past (-ed) participle phrases for elegant academic prose.",
                "rules": [
                    "Present Participle Reduction: Replaces active relative clauses ('The students who study linguistics' -> 'The students studying linguistics').",
                    "Past Participle Reduction: Replaces passive relative clauses ('The documents which were leaked to the press' -> 'The documents leaked to the press').",
                    "Perfect Participle Clauses: Having + past participle indicates that one event was completed prior to the event in the main clause ('Having analyzed the telemetry data, the engineers launched the probe')."
                ],
                "examples": [
                    {"sentence": "Passengers carrying lithium-ion batteries must declare them at the security terminal.", "explanation": "Reduced active relative clause replacing 'Passengers who are carrying'."},
                    {"sentence": "Having concluded the emergency conference, the delegates issued a joint communique.", "explanation": "Perfect participle clause showing clear chronological priority before the main verb."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "My brother, that lives in Vancouver, is a software architect.",
                "correction": "My brother, who lives in Vancouver, is a software architect.",
                "why": "The relative pronoun 'that' can never be used in a non-defining relative clause enclosed by commas."
            },
            {
                "mistake": "The diplomat whom I spoke to him yesterday was very cooperative.",
                "correction": "The diplomat whom I spoke to yesterday was very cooperative.",
                "why": "Do not duplicate the pronoun object ('him') when the relative pronoun 'whom' already fulfills that role."
            },
            {
                "mistake": "Walking through the laboratory, the vial fell onto the tile floor.",
                "correction": "While the researcher was walking through the laboratory, the vial fell onto the tile floor.",
                "why": "Dangling participle: the subject of the participle clause must match the subject of the main clause."
            }
        ]
    },
    "nouns_articles": {
        "topic_slug": "nouns_articles",
        "title": "Nouns, Quantifiers, and Articles",
        "order_index": 8,
        "level_range": "A2-C1",
        "summary": "Master countable vs. uncountable nouns, tricky collective nouns, quantifier subtleties, and definite/indefinite/zero article rules.",
        "concepts": [
            {
                "concept": "Countable vs. Uncountable Nouns and Dual-Category Nouns",
                "content": "Navigates uncountable nouns that Spanish speakers frequently treat as countable, and nouns whose meaning shifts by category.",
                "rules": [
                    "Core Uncountables in English: Advice, baggage, furniture, information, luggage, news, progress, research, traffic, travel, weather, work.",
                    "Partitive Expressions: To count uncountables, use partitives ('a piece of advice', 'an item of luggage', 'a stroke of luck').",
                    "Dual-Meaning Nouns: Coffee / a coffee (substance vs. cup); paper / a paper (material vs. newspaper/article); experience / an experience (knowledge vs. incident)."
                ],
                "examples": [
                    {"sentence": "The scientific panel gathered valuable research on deep-sea geothermal vents.", "explanation": "'Research' is strictly uncountable in English; never 'researches'."},
                    {"sentence": "She has published two peer-reviewed papers on economic inequality.", "explanation": "'Paper' used as a countable noun meaning academic publications."}
                ]
            },
            {
                "concept": "The Definite Article (The) vs. Zero Article",
                "content": "Rules determining when 'the' must be used and when no article is required.",
                "rules": [
                    "Zero Article: Generalizations with plural countable or uncountable nouns ('Music stimulates cognitive development', 'Elephants are highly empathetic').",
                    "Definite Article (The): Specific reference, unique entities (the sun, the equator), superlative adjectives, and musical instruments.",
                    "Institutional Locations: Zero article when visiting an institution for its primary purpose (go to school / church / prison / hospital vs. visit the hospital as a guest).",
                    "Geographical Names: 'The' with mountain ranges (the Alps), island groups (the Bahamas), rivers, oceans, and plural country names (the Netherlands, the United States)."
                ],
                "examples": [
                    {"sentence": "Society must invest heavily in sustainable energy infrastructure.", "explanation": "Zero article with 'society' and 'sustainable energy' when making general statements."},
                    {"sentence": "The surgeon rushed into the operating theatre to perform the emergency procedure.", "explanation": "Definite article specifying a known, precise location in context."}
                ]
            },
            {
                "concept": "Quantifiers: Few/Little vs. A Few/A Little and Nuanced Quantifiers",
                "content": "Mastering the subtle psychological distinction between positive and negative quantifiers.",
                "rules": [
                    "A few / A little: Positive orientation denoting 'some' or 'a sufficient small quantity'.",
                    "Few / Little: Negative orientation denoting 'scarcely any', 'insufficient', or 'rarely enough'.",
                    "Countable vs. Uncountable: (A) few with plural countables; (A) little with uncountables.",
                    "Much / Many vs. A lot of: 'Much' and 'many' preferred in negative sentences and questions, or formal academic register.",
                    "Each vs. Every: 'Each' highlights individual members of a group separately; 'every' views the group collectively."
                ],
                "examples": [
                    {"sentence": "Although the expedition was grueling, we made a little progress each afternoon.", "explanation": "Positive orientation: some progress was successfully achieved."},
                    {"sentence": "Unfortunately, few candidates demonstrated adequate familiarity with international maritime law.", "explanation": "Negative orientation: hardly any candidates possessed the requisite knowledge."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "The professor gave me very useful advices for my dissertation.",
                "correction": "The professor gave me very useful advice for my dissertation.",
                "why": "'Advice' is strictly uncountable in English and can never take a plural -s or the indefinite article 'an'."
            },
            {
                "mistake": "The life is difficult for endangered species in the wild.",
                "correction": "Life is difficult for endangered species in the wild.",
                "why": "When speaking of life or concepts in general, the zero article must be used."
            },
            {
                "mistake": "There are much people waiting outside the auditorium.",
                "correction": "There are many people waiting outside the auditorium.",
                "why": "'People' is a plural countable noun and requires 'many' or 'a lot of', never 'much'."
            }
        ]
    },
    "adjectives_adverbs": {
        "topic_slug": "adjectives_adverbs",
        "title": "Adjectives, Adverbs, and Comparison",
        "order_index": 9,
        "level_range": "B1-C1",
        "summary": "Master Royal adjective order, gradable vs. non-gradable intensifiers, double comparatives, and adverbial nuances.",
        "concepts": [
            {
                "concept": "The Royal Order of Cumulative Adjectives",
                "content": "The strict cognitive sequence native English speakers enforce when multiple adjectives precede a noun.",
                "rules": [
                    "Mnemonic Sequence: Opinion -> Size -> Physical Quality -> Age -> Shape -> Colour -> Origin -> Material -> Type / Purpose -> Noun.",
                    "Commas: Cumulative adjectives modifying different categories do not require commas between them.",
                    "Coordinate Adjectives: Adjectives from the same semantic category require commas and can be linked with 'and'."
                ],
                "examples": [
                    {"sentence": "She purchased an exquisite, antique, oval, French, mahogany writing desk.", "explanation": "Order: Opinion (exquisite) -> Age (antique) -> Shape (oval) -> Origin (French) -> Material (mahogany)."},
                    {"sentence": "The museum acquired three massive, prehistoric, volcanic basalt monoliths.", "explanation": "Order: Size (massive) -> Age (prehistoric) -> Origin/Type (volcanic) -> Material (basalt)."}
                ]
            },
            {
                "concept": "Gradable vs. Extreme / Non-Gradable Adjectives and Collocations",
                "content": "Pairing the correct intensifiers with adjectives that exist on a spectrum versus those that express absolute extremes.",
                "rules": [
                    "Gradable Adjectives: Can be measured in degrees (tired, cold, hot, angry). Intensified with: very, extremely, slightly, rather, fairly.",
                    "Non-Gradable / Extreme Adjectives: Represent absolute endpoints (exhausted, freezing, boiling, furious, dead, unique). Intensified with: absolutely, completely, totally, utterly.",
                    "Dual-Function 'Quite': With gradable adjectives = 'fairly / moderately' ('quite cold'). With non-gradable adjectives = 'completely / entirely' ('quite magnificent')."
                ],
                "examples": [
                    {"sentence": "After working thirty consecutive hours in surgery, the resident was absolutely exhausted.", "explanation": "'Exhausted' is an extreme adjective that must collocate with 'absolutely', not 'very'."},
                    {"sentence": "The architectural restoration of the cathedral is completely unique.", "explanation": "'Unique' is an absolute non-gradable concept requiring 'completely'."}
                ]
            },
            {
                "concept": "Advanced Comparative Structures and Double Comparatives",
                "content": "Expresses proportionality, progression, and subtle gradations of difference.",
                "rules": [
                    "The... the... (Double Comparative): The + comparative adjective/adverb, the + comparative adjective/adverb ('The higher we climbed, the thinner the air became').",
                    "Modifiers of Comparison: Substantially, significantly, far, considerably (large difference) vs. slightly, barely, marginally, a fraction (small difference).",
                    "As... as Equatives: As + adjective/adverb + as. In negative statements, 'not as... as' or 'not so... as' may be used.",
                    "Multiple Comparison: Three times as expensive as, half as productive as."
                ],
                "examples": [
                    {"sentence": "The more sophisticated the neural architecture becomes, the more efficiently it synthesizes speech.", "explanation": "Proportional double comparative structure ('The more... the more...')."},
                    {"sentence": "The renewable energy prototype is considerably more efficient than previous commercial models.", "explanation": "Using 'considerably' to intensify the comparative disparity."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "The expedition crew was very freezing after crossing the glacier.",
                "correction": "The expedition crew was absolutely freezing after crossing the glacier.",
                "why": "'Freezing' is an extreme, non-gradable adjective and cannot be intensified with 'very'."
            },
            {
                "mistake": "More you exercise, more you build cardiovascular endurance.",
                "correction": "The more you exercise, the more you build cardiovascular endurance.",
                "why": "Proportional comparatives require the definite article 'The' preceding both clauses ('The more... the more...')."
            },
            {
                "mistake": "The cost of living in Zurich is much more higher than in Lisbon.",
                "correction": "The cost of living in Zurich is much higher than in Lisbon.",
                "why": "'Higher' is already a comparative form; adding 'more' creates double comparative redundancy."
            }
        ]
    },
    "linkers_prepositions": {
        "topic_slug": "linkers_prepositions",
        "title": "Linking Words, Discourse Markers, and Prepositions",
        "order_index": 10,
        "level_range": "B1-C1",
        "summary": "Master contrast, concession, purpose, cause, result linkers, and treacherous prepositional dependent structures.",
        "concepts": [
            {
                "concept": "Concession and Contrast: Despite, In Spite Of, Although, and Whereas",
                "content": "Contrasts opposing facts while maintaining precise grammatical governance over following noun phrases vs. clauses.",
                "rules": [
                    "Although / Even though / Though: Followed by a full grammatical clause with Subject + Verb ('Although it rained heavily, we hiked').",
                    "Despite / In spite of: Followed by a noun phrase, pronoun, or gerund (-ing) ('Despite the heavy rain, we hiked').",
                    "Despite the fact that: Followed by a full clause ('Despite the fact that it rained heavily, we hiked').",
                    "However / Nevertheless / Nonetheless: Adverbial discourse markers starting a new sentence or preceded by a semicolon, followed by a comma."
                ],
                "examples": [
                    {"sentence": "In spite of facing severe macroeconomic headwind, the conglomerate expanded its market share.", "explanation": "'In spite of' followed strictly by a gerund phrase ('facing...')."},
                    {"sentence": "The experimental therapy demonstrated undeniable promise; nevertheless, extensive trials remain mandatory.", "explanation": "Formal conjunctive adverb 'nevertheless' following a semicolon."}
                ]
            },
            {
                "concept": "Purpose, Cause, and Result Linkers",
                "content": "Expresses intentionality, underlying reasons, and resultant outcomes in formal written discourse.",
                "rules": [
                    "Purpose with to-infinitive: In order to / So as to + bare infinitive (negatives: 'in order not to', 'so as not to').",
                    "Purpose with Clauses: So that / In order that + Subject + modal (can, could, may, might, will, would).",
                    "Cause: Due to / Owing to / Because of + noun phrase / gerund vs. Because / Since / As + full clause.",
                    "Result: Therefore, consequently, as a result, thus (used with formal punctuation)."
                ],
                "examples": [
                    {"sentence": "The aerospace engineers recalibrated the navigation gyroscopes so as not to deviate from trajectory.", "explanation": "Negative purpose using 'so as not to + bare infinitive'."},
                    {"sentence": "Owing to unprecedented supply chain disruptions, manufacturing deliveries were delayed by two weeks.", "explanation": "'Owing to' governing a noun phrase to introduce an official cause."}
                ]
            },
            {
                "concept": "Dependent Prepositions and Fixed Collocations",
                "content": "Specific prepositions bound to verbs, adjectives, and nouns that reject literal Spanish translations.",
                "rules": [
                    "Verb + Preposition: Depend on, approve of, concentrate on, insist on, consist of, succeed in, apologize for, prevent from.",
                    "Adjective + Preposition: Interested in, good/bad at, capable of, aware of, keen on, proud of, responsible for, accustomed to.",
                    "Noun + Preposition: Increase in, demand for, solution to, reason for, decrease in, threat to."
                ],
                "examples": [
                    {"sentence": "The economic success of the small island nation depends entirely on ecotourism.", "explanation": "'Depend' collocates with 'on', never with 'of'."},
                    {"sentence": "The lead scientist is fully capable of synthesizing the complex protein compound.", "explanation": "'Capable' collocates with 'of + -ing'."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "Despite of the heavy snowfall, all diplomatic flights arrived on schedule.",
                "correction": "Despite the heavy snowfall, all diplomatic flights arrived on schedule / In spite of the heavy snowfall...",
                "why": "'Despite' is never followed by 'of'. Use either 'despite' alone or 'in spite of'."
            },
            {
                "mistake": "She locked the vault in order to not let anyone steal the diamonds.",
                "correction": "She locked the vault in order not to let anyone steal the diamonds.",
                "why": "The negative marker 'not' must precede the infinitive: 'in order not to', never 'in order to not'."
            },
            {
                "mistake": "The viability of the project depends of international funding.",
                "correction": "The viability of the project depends on international funding.",
                "why": "'Depend' always takes the preposition 'on' in English, never 'of'."
            }
        ]
    },
    "advanced_syntax": {
        "topic_slug": "advanced_syntax",
        "title": "Inversion, Cleft Sentences, and Advanced Syntax",
        "order_index": 11,
        "level_range": "B2-C1",
        "summary": "Master negative adverbial inversion, it-clefts, wh-clefts, fronting, and subjunctive moods to achieve Cambridge C1 writing sophistication.",
        "concepts": [
            {
                "concept": "Negative and Restrictive Adverbial Inversion",
                "content": "When a negative or restrictive adverb begins a sentence, the subject and auxiliary verb invert into question word order for rhetorical emphasis.",
                "rules": [
                    "Formula: Negative Adverb + Auxiliary Verb + Subject + Main Verb.",
                    "Initial Adverbs: Seldom, rarely, never, scarcely, hardly, barely, little, nowhere, on no account, under no circumstances.",
                    "Two-Clause Time Inversion: 'No sooner had [subject] done... THAN [subject] did...' and 'Hardly / Scarcely had [subject] done... WHEN [subject] did...'",
                    "Not Only Inversion: 'Not only did they achieve X, but they also accomplished Y.'"
                ],
                "examples": [
                    {"sentence": "Under no circumstances should confidential financial records be disclosed to third parties.", "explanation": "Inversion following the restrictive phrase 'Under no circumstances'."},
                    {"sentence": "No sooner had the ambassador concluded his address than the ceasefire accord was signed.", "explanation": "'No sooner had + subject + past participle... than...' correlative structure."}
                ]
            },
            {
                "concept": "It-Cleft and Wh-Cleft (Pseudo-Cleft) Sentences",
                "content": "Divides a single thought into two clauses to focus attention emphatically on a specific element of information.",
                "rules": [
                    "It-Cleft Formula: It + is/was + emphasized element + that / who + rest of the sentence ('It was Arthur who solved the equation').",
                    "Wh-Cleft Formula: What-clause + is/was + emphasized element ('What we desperately need is reliable funding').",
                    "All-Cleft: All + subject + verb + is/was + noun phrase ('All she wanted was a fair hearing')."
                ],
                "examples": [
                    {"sentence": "It was the lack of structural maintenance that caused the suspension bridge collapse.", "explanation": "It-cleft focusing squarely on the specific causal factor."},
                    {"sentence": "What astonished the peer reviewers was the extraordinary precision of the telemetry data.", "explanation": "Wh-cleft focusing on the element that created surprise."}
                ]
            },
            {
                "concept": "Fronting, Prepositional Inversion, and the Present Subjunctive",
                "content": "Stylistic fronting of adjuncts and the mandative present subjunctive used in formal institutional and academic writing.",
                "rules": [
                    "Fronting of Prepositional Phrases: Prepositional phrase + main verb + subject ('Beyond the mountains lay an uncharted valley').",
                    "Mandative Subjunctive: Demanded, recommended, insisted, suggested + that + subject + bare infinitive ('The board insisted that he resign immediately').",
                    "Fixed Subjunctive Formulae: Be that as it may, come what may, suffice it to say, so be it."
                ],
                "examples": [
                    {"sentence": "Across the conference table sat the chief negotiators representing both sovereign nations.", "explanation": "Locative fronting causing full subject-verb inversion."},
                    {"sentence": "The ethical review board insisted that the clinical trial be terminated immediately.", "explanation": "Mandative subjunctive using bare infinitive 'be' with a singular third-person subject."}
                ]
            }
        ],
        "common_mistakes": [
            {
                "mistake": "Rarely I have witnessed such exceptional musical brilliance.",
                "correction": "Rarely have I witnessed such exceptional musical brilliance.",
                "why": "When a sentence commences with a negative or restrictive adverb like 'Rarely', the auxiliary must invert before the subject."
            },
            {
                "mistake": "Hardly had the meeting started than the fire alarm sounded.",
                "correction": "Hardly had the meeting started when the fire alarm sounded.",
                "why": "'Hardly' and 'scarcely' pair with 'when'. 'Than' is reserved exclusively for 'No sooner'."
            },
            {
                "mistake": "The ethics committee recommended that the doctor resigns his post.",
                "correction": "The ethics committee recommended that the doctor resign his post.",
                "why": "In formal mandative subjunctive clauses, the bare infinitive ('resign') must be used without third-person -s."
            }
        ]
    }
}

def generate_all():
    print(f"Generating {len(THEORY_DATA)} structured theory files...")
    for slug, data in THEORY_DATA.items():
        # Ensure sections is also populated for backward compatibility
        data["sections"] = [
            {
                "heading": c["concept"],
                "description": c["content"],
                "rules": c.get("rules", []),
                "examples": c.get("examples", [])
            }
            for c in data.get("concepts", [])
        ]
        out_path = os.path.join(THEORY_DIR, f"{slug}.json")
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        print(f"Generated: {slug}.json with {len(data['concepts'])} concepts, {len(data['sections'])} sections, and {len(data['common_mistakes'])} mistakes.")

if __name__ == "__main__":
    generate_all()
