/* DRUMPF TOWER — irl.js
   In real life: the true story behind each journal (journals.js), in the same order, floor 1
   first. #IRL, at the bottom right of a journal, lays it over the page (UI.irl). This is the one
   place in the game that uses real names.
   These are statements of fact about real people, so check anything you change, and keep the
   denials and the outcomes in. Last checked January 1, 2027. Some of these cases are still open:
   floors 21, 26 and 28 above all.
     when     the year
     title    what it's really about
     text     one string to a paragraph
     sources  [who, link] */

const IRL = [
  // 1
  { when: '1973', title: 'The government sues the Trumps',
    text: [
      'In October 1973 the Justice Department sued Donald Trump, his father Fred and their company, accusing them of refusing to rent apartments to Black people. Investigators said that staff marked Black applicants’ forms with a “C,” for “colored.”',
      'The Trumps hired Roy Cohn, once Senator Joseph McCarthy’s right-hand man, who countersued for $100 million. A judge threw that out. In 1975 they signed an agreement not to discriminate. It admitted no wrongdoing, and Trump called it a victory.'
    ],
    sources: [['Civil Rights Litigation Clearinghouse', 'https://clearinghouse.net/case/15342/'], ['ABC 7 Chicago', 'https://abc7chicago.com/news/a-look-back-at-the-discrimination-suit-trailing-trump-/1486539/'], ['House Oversight Committee record', 'https://www.congress.gov/118/meeting/house/117470/documents/HHRG-118-GO00-20240627-SD010.pdf']] },
  // 2
  { when: '1989', title: 'The Central Park Five',
    text: [
      'Four Black teenagers and one Latino teenager were arrested for the rape and beating of a jogger in Central Park. Days later Trump paid a reported $85,000 for full-page ads in four New York newspapers: “Bring back the death penalty.”',
      'All five went to prison. All five were innocent. In 2002 another man confessed, his DNA matched, and their convictions were thrown out. Asked in 2019 whether he would apologize, Trump said, “They admitted their guilt.” He never has.'
    ],
    sources: [['PolitiFact', 'https://www.politifact.com/factchecks/2019/jun/24/donald-trump/donald-trump-twists-story-central-park-five/'], ['The Week', 'https://theweek.com/articles/653840/donald-trumps-30year-crusade-against-central-park-five'], ['CBS News', 'https://www.cbsnews.com/news/central-park-five-members-trump-dnc-2024']] },
  // 3
  { when: '1990', title: 'The Taj Mahal',
    text: [
      'Trump opened the Taj Mahal casino in Atlantic City in April 1990, owing about $70 million to 253 contractors who had helped to build it. The next year it was in bankruptcy.',
      'The contractors owed the most got 33 cents in cash for each dollar, and a promise of 50 more later. Some lost their businesses. Trump has said that he was smart to use the law to his benefit, and when the casino came out of bankruptcy he was given a contract to manage it.'
    ],
    sources: [['Associated Press, in the Honolulu Star-Advertiser', 'https://staradvertiser.com/?p=589854'], ['Associated Press, in the Southeast Missourian', 'https://www.semissourian.com/news/little-guy-contractors-still-angry-at-trump-taj-bankruptcy-2317595'], ['CNN', 'https://amp.cnn.com/cnn/2016/07/06/politics/donald-trump-atlantic-city-taj-mahal']] },
  // 4
  { when: '2004', title: 'The Apprentice',
    text: [
      'NBC’s The Apprentice introduced Trump to the country as a brilliant tycoon. On his tax return for that year he declared $89.9 million in losses.',
      'The producers built a grand boardroom because his real offices were too shabby, and have since admitted editing episodes so that his decisions made sense. The show earned him hundreds of millions of dollars, and ran for fourteen seasons with him in the chair.'
    ],
    sources: [['MediaPost, on the book Lucky Loser', 'https://www.mediapost.com/publications/article/399728/lucky-loser-how-reality-tv-fiction-creates-a-deep.html'], ['Rolling Stone', 'https://www.rollingstone.com/tv-movies/tv-movie-features/the-apprentice-trump-streaming-review-1235315313/']] },
  // 5
  { when: '2005', title: 'Trump University',
    text: [
      'Trump University promised to teach his secrets, with instructors he had “hand-picked.” He had not picked them. Students were urged to borrow for a “Gold Elite” course that cost about $35,000, and some had their picture taken with a cardboard cutout of him.',
      'It was never a university. In 2016, just after he was elected president, Trump agreed to pay $25 million to settle the lawsuits against it. He admitted nothing.'
    ],
    sources: [['National Review', 'https://www.nationalreview.com/articles/donald-trump-university-scam-candidate-2016'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Trump_University']] },
  // 6
  { when: '2011', title: 'The birther lie',
    text: [
      'In 2011 Trump became the loudest voice for the false claim that Barack Obama, the first Black president, was not born in the United States. Obama published his long-form birth certificate, from Hawaii. Trump went on casting doubt on it for years.',
      'In September 2016, running for president himself, he gave it up in one sentence: “President Barack Obama was born in the United States, period.” He did not apologize. He took credit for settling the matter.'
    ],
    sources: [['PBS NewsHour', 'https://www.pbs.org/newshour/politics/reversing-course-trump-admits-obama-born-u-s'], ['NPR', 'https://www.npr.org/2016/09/16/494231757/without-apology-trump-now-says-obama-was-born-in-the-u-s'], ['FactCheck.org', 'https://www.factcheck.org/2016/09/trump-on-birtherism-wrong-and-wrong/']] },
  // 7
  { when: '2015', title: 'The escalator',
    text: [
      'On June 16, 2015, Trump rode the escalator down into the lobby of Trump Tower to say that he was running for president. A casting company had emailed actors, offering $50 to wear T-shirts, carry signs and cheer. The campaign denied any connection with it.',
      'Of the people Mexico was “sending,” he said, “They’re bringing drugs. They’re bringing crime. They’re rapists. And some, I assume, are good people.” He promised a great wall, and said that Mexico would pay for it. It did not.'
    ],
    sources: [['The full speech, American Presidency Project', 'https://www.presidency.ucsb.edu/documents/remarks-announcing-candidacy-for-president-new-york-city'], ['Snopes, on the actors', 'https://www.snopes.com/fact-check/trump-campaign-actors-announcement/'], ['Federal Election Commission file', 'https://www.fec.gov/files/legal/murs/6961/17044405316.pdf']] },
  // 8
  { when: '2016', title: 'Catch and kill',
    text: [
      'The publisher of the National Enquirer bought damaging stories about Trump in order to bury them. In the last days of the 2016 campaign, Trump’s lawyer paid Stormy Daniels $130,000 to stay silent about the affair she says they had.',
      'That October a tape came out on which Trump boasted of grabbing women by the genitals, and more than a dozen women then accused him by name. He denies the affair, and all of the accusations.'
    ],
    sources: [['Axios', 'https://www.axios.com/2024/04/22/david-pecker-national-enquirer-trump-trial']] },
  // 9
  { when: '2016', title: '“Russia, if you’re listening”',
    text: [
      'Russia interfered in the 2016 election “in sweeping and systematic fashion,” the special counsel Robert Mueller found, with fake accounts and stolen emails. That July, Trump said in public, “Russia, if you’re listening, I hope you’re able to find the 30,000 emails that are missing.” Within about five hours, Russian officers went after Hillary Clinton’s personal office for the first time.',
      'Trump says he was joking. Mueller did not establish a conspiracy with the campaign. On obstruction of justice, he wrote that his report “does not exonerate” Trump.'
    ],
    sources: [['PBS NewsHour', 'https://www.pbs.org/newshour/world/5-new-details-in-muellers-report-about-russian-election-interference'], ['CBS News', 'https://cbsnews.com/amp/news/robert-mueller-report-9-key-takeaways-2019-07-23'], ['Axios', 'https://www.axios.com/2019/04/18/mueller-report-takeaways']] },
  // 10
  { when: '2017', title: 'Alternative facts',
    text: [
      'On his first full day in the White House, Trump’s press secretary, Sean Spicer, announced that the inauguration had drawn the largest audience ever, “period, both in person and around the globe.” Photographs showed a far smaller crowd on the National Mall than Barack Obama had drawn in 2009.',
      'Asked the next day why the press secretary had said something false, Trump’s adviser Kellyanne Conway answered that he had given “alternative facts.”'
    ],
    sources: [['FactCheck.org', 'https://www.factcheck.org/2017/01/the-facts-on-crowd-size'], ['NBC Washington', 'https://www.nbcwashington.com/news/national-international/white-house-media-crowd-size-dispute/20589/?amp=1'], ['Washington Times', 'https://m.washingtontimes.com/news/2017/jan/22/kellyanne-conway-press-secretary-sean-spicer-used-/']] },
  // 11
  { when: '2017', title: 'The travel ban',
    text: [
      'A week after taking office, Trump barred travelers from seven mostly Muslim countries. It took effect while people were in the air. An Iraqi who had worked for the U.S. Army was among those held at airports, and so were legal residents. Lawyers wrote petitions on the airport floors, and crowds gathered outside.',
      'The acting attorney general, Sally Yates, refused to defend the order, and Trump fired her. Courts blocked it, and a second version. The Supreme Court allowed a third in 2018.'
    ],
    sources: [['NPR', 'https://www.npr.org/sections/thetwo-way/2017/01/29/512272524/of-courts-and-confusion-heres-the-reaction-to-trumps-immigration-freeze']] },
  // 12
  { when: '2017', title: 'Charlottesville',
    text: [
      'In August 2017 white supremacists marched by torchlight through Charlottesville, Virginia. The next day one of them drove his car into a crowd of people who had come out against them. He killed Heather Heyer. She was 32, and worked as a paralegal.',
      'Trump blamed “many sides.” Days later he said that there were “very fine people on both sides.” He also said that he did not mean the neo-Nazis, who “should be condemned totally.”'
    ],
    sources: [['NPR', 'https://www.npr.org/2017/08/15/543743845/another-reversal-trump-now-says-counterprotesters-also-to-blame-for-charlottesvi'], ['Snopes', 'https://www.snopes.com/fact-check/trump-very-fine-people/']] },
  // 13
  { when: '2017', title: 'Hurricane Maria',
    text: [
      'Two weeks after Hurricane Maria struck Puerto Rico, Trump visited, and tossed rolls of paper towels into a crowd. He told officials there that they could be “very proud” that only 16 people had died.',
      'A later study, which the government of Puerto Rico accepted, put the dead at 2,975. “3,000 people did not die,” Trump wrote in 2018. He said, without evidence, that Democrats had made up the number to hurt him.'
    ],
    sources: [['FactCheck.org', 'https://www.factcheck.org/2018/09/trumps-false-tweets-on-hurricane-marias-death-toll']] },
  // 14
  { when: '2018', title: 'Family separation',
    text: [
      'To frighten other migrants away, the Trump administration took children from their parents at the southern border: more than 4,600 of them between 2017 and 2021. It kept no proper record of which child belonged to whom.',
      'After an outcry, Trump signed an order in June 2018 to stop it. At the end of 2024, human rights groups reported that as many as 1,360 of the children had still not been confirmed as reunited with their parents.'
    ],
    sources: [['Human Rights Watch', 'https://www.hrw.org/news/2024/12/16/us-lasting-harm-family-separation-border'], ['Yale Law School', 'https://law.yale.edu/yls-today/news/lowenstein-clinic-and-partners-publish-report-family-separations-us-border'], ['Texas Civil Rights Project', 'https://www.txcivilrights.org/post/report-lasting-harm-from-family-separation-at-the-border']] },
  // 15
  { when: '2019', title: 'The Ukraine call',
    text: [
      'Trump froze $391 million in military aid that Congress had approved for Ukraine, which was at war with Russian-backed forces. On the phone, he asked its new president, the former comedian Volodymyr Zelensky, to “do us a favor,” and to look into his rival Joe Biden.',
      'A whistleblower reported it, and the aid was released. Trump said that the call was “perfect.” The House impeached him for abuse of power and for obstructing Congress. The Senate acquitted him.'
    ],
    sources: [['NPR', 'https://www.npr.org/2019/11/27/783487901/the-hold-on-ukraine-aid-a-timeline-emerges-from-impeachment-probe']] },
  // 16
  { when: '2020', title: 'The pandemic',
    text: [
      'In February 2020 Trump told the journalist Bob Woodward, on tape, that the coronavirus spread through the air and was “deadly stuff.” In public, he was saying that it would disappear. “I wanted to always play it down,” he told Woodward in March.',
      'At a briefing in April he wondered aloud whether disinfectant could be used “by injection inside.” He said the next day that he had been sarcastic. By the time he left office, about 400,000 Americans had died.'
    ],
    sources: [['NPR', 'https://www.npr.org/transcripts/911188322'], ['WJLA', 'https://wjla.com/news/coronavirus/book-trump-said-of-virus-i-wanted-to-always-play-it-down'], ['PolitiFact, on the disinfectant', 'https://politifact.com/article/2020/apr/24/context-what-donald-trump-said-about-disinfectant/']] },
  // 17
  { when: '2020', title: '“Find 11,780 votes”',
    text: [
      'Trump lost the 2020 election, and then he and his allies lost all but one of more than 60 lawsuits over it. Georgia counted its votes three times. He had lost there by 11,779.',
      'On January 2, 2021, he telephoned Georgia’s secretary of state, Brad Raffensperger, a Republican. “I just want to find 11,780 votes,” Trump said. Raffensperger refused. His wife was sent messages like this one: “You and your family will be killed very slowly.”'
    ],
    sources: [['NBC News', 'https://www.nbcnews.com/politics/2024-election/trumps-challenges-2020-election-unfolded-courtroom-rcna175490'], ['Washington Times', 'https://m.washingtontimes.com/news/2022/jun/21/brad-raffensperger-fumes-trump-supporters-sent-his/'], ['Georgia Public Broadcasting', 'https://www.gpb.org/news/2021/06/18/georgia-today-behind-relentless-death-threats-against-raffenspergers-georgia']] },
  // 18
  { when: '2021', title: 'January 6',
    text: [
      'On January 6, 2021, Trump told a crowd in Washington to “fight like hell.” He also told them to march “peacefully.” A mob then stormed the Capitol to stop Congress from counting the votes that had made Joe Biden president. Some chanted for Vice President Mike Pence to be hanged.',
      'Trump watched it on television. For 187 minutes he did not tell them to go home. About 140 police officers were injured. Congress came back that night, and finished the count before dawn.'
    ],
    sources: [['NPR', 'https://www.npr.org/2022/07/22/1112323797/jan-6-hearing-recap-187-minutes'], ['OPB and NPR', 'https://opb.org/article/2025/01/20/trump-pardons-some-1500-jan-6-rioters-commutes-six-sentences']] },
  // 19
  { when: '2021', title: '30,573 claims',
    text: [
      'The Washington Post kept count of every false or misleading claim that Trump made in his first term. The total was 30,573.',
      'He made about 6 a day in his first year, and about 39 a day in his last. On the day before the 2020 election he made 503.'
    ],
    sources: [['Washington Post, in the House record', 'https://docs.house.gov/meetings/FD/FD00/20240515/117301/HHRG-118-FD00-20240515-SD003.pdf']] },
  // 20
  { when: '2022', title: 'The boxes at Mar-a-Lago',
    text: [
      'When he left office, Trump took boxes of government records to his club in Florida, hundreds of classified documents among them. He did not give them all back when he was asked. According to the indictment, boxes were kept on a ballroom stage, in a bathroom and in a shower.',
      'His lawyers said that nothing classified was left. Then the FBI searched, and found more than 100 classified documents. He was charged with 40 crimes, and denied them all. A judge he had appointed dismissed the case in 2024, and it was dropped after he won the election.'
    ],
    sources: [['The indictment, Justice Department', 'https://justice.gov/storage/US_v_Trump-Nauta_23-80101.pdf'], ['NBC News', 'https://www.nbcnews.com/politics/donald-trump/judge-questioned-trump-didnt-notice-classified-docs-bedroom-rcna153337'], ['Ballotpedia', 'https://ballotpedia.org/Federal_prosecution_of_Donald_Trump_(classified_documents_case),_2023']] },
  // 21
  { when: '2023–24', title: 'The verdicts',
    text: [
      'In 2023 a jury found that Trump had sexually abused the writer E. Jean Carroll in the 1990s, and had defamed her: $5 million. A second jury gave her $83.3 million for more of the same defamation. He has now paid the first. The Supreme Court has agreed to hear an appeal over the second.',
      'A New York judge found that he had committed fraud by inflating his wealth. An appeals court threw out the penalty. And in May 2024 a jury convicted him of 34 felonies, for falsifying records to hide the payment to Stormy Daniels. No president had been convicted of a crime before. He was given no punishment. He denies it all, and is appealing.'
    ],
    sources: [['ABC News, December 2026', 'https://abcnews.com/US/supreme-court-hear-trumps-appeal-83-million-jean/story?id=138974069'], ['Wikipedia, on both Carroll cases', 'https://en.wikipedia.org/wiki/E._Jean_Carroll_v._Donald_J._Trump'], ['Yahoo News, on all the cases', 'https://www.yahoo.com/news/articles/where-legal-cases-against-trump-091727357.html']] },
  // 22
  { when: '2024', title: 'Immunity',
    text: [
      'In July 2024 the Supreme Court ruled, 6 to 3, that a president cannot be prosecuted for using the core powers of the office, and is presumed to be immune for his other official acts. Trump had appointed three of the six. The majority said that a president must be able to act without fear of prosecution.',
      'Justice Sonia Sotomayor dissented. The president, she wrote, is now “a king above the law.” Trump’s trial for trying to overturn the 2020 election never took place.'
    ],
    sources: [['SCOTUSblog', 'https://www.scotusblog.com/2024/07/justices-rule-trump-has-some-immunity-from-prosecution']] },
  // 23
  { when: '2024', title: 'Retribution',
    text: [
      'Trump ran for president a third time. “I am your warrior. I am your justice,” he told a crowd of supporters in 2023. “And for those who have been wronged and betrayed, I am your retribution.”',
      'Billionaires paid for a good deal of it. Elon Musk, the richest man in the world, spent more than $250 million to help elect him. He won, and put Musk in charge of cutting the government.'
    ],
    sources: [['Scripps News', 'https://www.scrippsnews.com/politics/donald-trump-tells-cpac-crowd-i-am-your-retribution'], ['ABC 7', 'https://abc7.com/post/elon-musk-spent-270-million-help-elect-trump-heres-what-he/15625823/'], ['Quartz', 'https://qz.com/elon-musk-trump-funding-america-pac-rfk-jr-david-sacks-1851715277']] },
  // 24
  { when: '2025', title: 'The pardons',
    text: [
      'On January 20, 2025, his first day back in office, Trump gave clemency to nearly everybody charged over the attack on the Capitol: about 1,500 people, hundreds of whom had been charged with assaulting or obstructing the police. He called them “hostages.”',
      '“Six individuals who assaulted me as I did my job on January 6 … will now walk free,” said Michael Fanone, a police officer who was beaten and shocked with a stun gun that day until he had a heart attack.'
    ],
    sources: [['CNN, on ABC 7', 'https://abc7.com/post/assaulted-cops-tried-overturn-election-what-know-trumps-mass-pardons-january-6-rioters/15822374/'], ['Associated Press, in the Anchorage Daily News', 'https://www.adn.com/nation-world/2025/01/20/trump-issues-sweeping-pardon-of-1500-jan-6-defendants-including-rioters-who-attacked-police/'], ['CBS News', 'https://cbsnews.com/amp/detroit/news/trump-jan-6-pardons']] },
  // 25
  { when: '2025', title: 'The end of USAID',
    text: [
      'Elon Musk’s “Department of Government Efficiency” took apart USAID, which had sent food and medicine abroad since 1961 for less than one percent of the federal budget. Almost 500 tons of emergency biscuits, meant for malnourished children, expired in a warehouse and were burned.',
      'Researchers who model the effects estimate that the cuts led to more than 600,000 deaths within a year, about two in three of them children. Secretary of State Marco Rubio calls such models fake. “No one has died,” he told Congress.'
    ],
    sources: [['NPR, December 2026', 'https://www.npr.org/2026/12/09/g-s1-158076/hiv-aids-usaid-zambia'], ['Al Jazeera, on the biscuits', 'https://www.aljazeera.com/news/2025/7/16/usaid-food-for-nearly-30000-hungry-kids-to-be-destroyed-official'], ['Wikipedia, on the estimates', 'https://en.wikipedia.org/wiki/USAID_in_the_second_Trump_presidency']] },
  // 26
  { when: '2026', title: 'Minneapolis',
    text: [
      'In the winter of 2025–26 the administration sent more than 3,000 immigration officers to Minnesota, many of them masked. In Minneapolis, neighbors blew whistles to warn each other.',
      'In January, officers shot and killed Renee Good, a mother of three, and then Alex Pretti, a nurse at a veterans’ hospital. Both were U.S. citizens. Officials called them domestic terrorists. Videos taken by people in the street showed otherwise. In December, Minnesota charged a Border Patrol agent with murder in the death of Alex Pretti. He has not been tried.'
    ],
    sources: [['PolitiFact', 'https://politifact.com/article/2026/dec/14/domestic-terrorist-renee-good-pretti-miller-noem/'], ['MPR News, December 2026', 'https://www.mprnews.org/story/2026/12/15/border-patrol-agent-charged-with-murder-in-alex-pretti-killing-during-minnesota-ice-surge'], ['FOX 9', 'https://www.fox9.com/news/minneapolis-ice-shootings-where-criminal-investigations-stand']] },
  // 27
  { when: '2025–26', title: 'The Epstein files',
    text: [
      'Trump was once a friend of Jeffrey Epstein, who abused girls for years and died in jail in 2019. Back in office, Trump resisted opening the government’s files on him, and called the matter a “hoax.” Congress ordered them released, with a single vote against, and he signed.',
      'About three million pages came out, with the names of prominent men blacked out and the names of victims left showing. In December 2026 Trump vetoed a second bill. He has not been charged with any crime connected to Epstein, and denies any wrongdoing.'
    ],
    sources: [['NPR', 'https://www.npr.org/2026/01/30/nx-s1-5693904/epstein-files-doj-trump'], ['PBS NewsHour', 'https://www.pbs.org/newshour/politics/read-trumps-full-statement-on-vetoing-the-2nd-epstein-files-release-bill']] },
  // 28
  { when: '2026', title: 'The war, the ballroom and the coins',
    text: [
      'On February 28, 2026, the United States and Israel attacked Iran, without a vote of Congress. That day a strike hit a girls’ school in Minab. More than 170 people were reported killed. News investigations found that it was very likely American, and was reportedly aimed with outdated information.',
      'At home, Trump had torn down the East Wing of the White House for a ballroom. The project is now expected to cost at least $660 million, about half of it public money. His own financial disclosure shows that he made more than $1 billion from cryptocurrency in his first year back.'
    ],
    sources: [['Al Jazeera, on the school', 'https://www.aljazeera.com/news/2026/3/12/who-bombed-the-iranian-girls-school-killing-more-than-170-what-we-know'], ['AOL, on the ballroom', 'https://aol.com/articles/donald-trump-says-democrats-couldn-180959000.html'], ['NBC News, on the coins', 'https://www.nbcnews.com/politics/donald-trump/financial-disclosure-1-billion-cryptocurrency-earnings-meme-coins-rcna352497']] },
  // 29
  { when: '2026', title: 'No Kings',
    text: [
      'Since 2025, millions of Americans have marched under two words: “No Kings.” On March 28, 2026, organizers counted about 8 million people, at some 3,300 rallies in all 50 states.',
      'On November 3, 2026, voters gave both houses of Congress to the Democrats. They gained 45 seats in the House and 9 in the Senate. No president’s party had lost so much in both at once since 1958.'
    ],
    sources: [['The Week', 'https://theweek.com/politics/no-kings-protests-do-they-make-a-difference'], ['The Hill', 'https://thehill.com/newsletters/morning-report/6309406-2026-moments-politics-washington-trump-administration'], ['PBS NewsHour', 'https://www.pbs.org/newshour/politics/live-updates-midterm-voters-go-to-the-polls-on-election-day']] }
];
