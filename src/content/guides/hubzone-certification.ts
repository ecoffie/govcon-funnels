import type { GuideData } from './index';

export const guide: GuideData = {
  slug: 'hubzone-certification',
  title: 'HUBZone Certification: Requirements, Map, and Application Guide',
  metaTitle: 'HUBZone Map: Check If Your Area Qualifies (2026)',
  metaDescription:
    'Check the official HUBZone map to see if your address or county qualifies, then confirm the 5 requirements and apply. The 10% edge that wins set-asides.',
  keywords: [
    'hubzone certification',
    'hubzone map',
    'hubzone requirements',
    'hubzone program',
    'hubzone small business',
    'hubzone lookup',
    'historically underutilized business zone',
    'hubzone application',
    'hubzone price preference',
    'hubzone set aside',
  ],
  heroSubtitle:
    'The HUBZone program carries a 3% federal contracting goal and gives certified firms a powerful 10% price evaluation preference — a unique geographic advantage that most competitors cannot match.',
  heroCta: {
    label: 'Want to check if a specific address qualifies right now?',
    buttonText: 'Check the Official HUBZone Map',
    buttonHref: 'https://maps.certify.sba.gov/hubzone/map',
    external: true,
  },
  // GSC: this page's queries are "hubzone map" / "hubzone checker" / "hubzone
  // by zip code" — the live address checker renders directly under the hero.
  embedTool: 'hubzone-check',
  sections: [
    {
      heading: 'What Is the HUBZone Program?',
      content: `
        <p>HUBZone stands for <strong>Historically Underutilized Business Zones</strong>. The program is administered by the U.S. Small Business Administration (SBA) and is designed to stimulate economic development and create jobs in distressed communities across the country — areas with high unemployment, low household income, or other indicators of economic hardship.</p>
        <p>Unlike other SBA certification programs that are based on the <em>owner's</em> personal characteristics (veteran status, gender, social disadvantage), HUBZone certification is <strong>geography-based</strong>. It rewards businesses that locate their operations in and hire employees from economically distressed areas. This makes it a unique tool in the federal contracting landscape — your physical location and workforce composition determine eligibility, not who you are.</p>
        <p>The federal government has a statutory goal of awarding <strong>3% of all prime contract dollars</strong> to HUBZone-certified firms. To help meet this goal, the program provides set-aside contracts, sole-source authority, and the distinctive <strong>10% price evaluation preference</strong> that is not available through any other SBA certification.</p>
        <p>HUBZone designations cover a wide range of areas including qualified census tracts, qualified non-metropolitan counties, lands within Indian reservations, qualified disaster areas, and redesignated areas. Many businesses are surprised to discover that their existing location already qualifies — the SBA's online map tool makes it easy to check.</p>
      `,
    },
    {
      heading: 'HUBZone Eligibility Requirements',
      content: `
        <p>To qualify for HUBZone certification, your business must meet all of the following requirements simultaneously:</p>
        <p><strong>1. Small Business Size</strong></p>
        <p>Your firm must qualify as a <strong>small business</strong> under the size standard for its primary NAICS code. Size standards are based on either average annual revenue or number of employees, depending on the industry.</p>
        <p><strong>2. Ownership</strong></p>
        <p>The business must be at least <strong>51% owned and controlled</strong> by one or more of the following:</p>
        <ul>
          <li>U.S. citizens</li>
          <li>A Community Development Corporation (CDC)</li>
          <li>An agricultural cooperative</li>
          <li>An Alaska Native Corporation</li>
          <li>An Indian tribe</li>
          <li>A Native Hawaiian organization</li>
        </ul>
        <p><strong>3. Principal Office in a HUBZone</strong></p>
        <p>Your business's <strong>principal office</strong> — the location where the greatest number of employees perform their work — must be located in a designated HUBZone. A P.O. box does not count. This must be a real, physical location where employees report to work.</p>
        <p><strong>4. Employee Residency Requirement</strong></p>
        <p>At least <strong>35% of your employees must reside in a HUBZone</strong>. This is calculated based on all employees, not just those working at the principal office. The employees' residential addresses must fall within a designated HUBZone, though they do not need to live in the <em>same</em> HUBZone as the principal office.</p>
        <p><strong>5. Attempt to Maintain 35% During Performance</strong></p>
        <p>When performing on a HUBZone contract, your firm must <strong>attempt to maintain</strong> the 35% HUBZone residency requirement. The SBA recognizes that workforce changes happen during contract performance, but you must demonstrate a good-faith effort to meet this threshold.</p>
        <p>You can verify your eligibility and begin the application at <a href="https://certify.sba.gov" target="_blank" rel="noopener">certify.sba.gov</a>.</p>
      `,
    },
    {
      heading: 'How to Check the HUBZone Map',
      content: `
        <p>The SBA maintains an interactive online map that shows all currently designated HUBZone areas. This is the authoritative tool for determining whether a location qualifies. Access it at <a href="https://maps.certify.sba.gov/hubzone/map" target="_blank" rel="noopener">maps.certify.sba.gov/hubzone/map</a>.</p>
        <p><strong>How to use the HUBZone map:</strong></p>
        <ol>
          <li>Navigate to the <a href="https://maps.certify.sba.gov/hubzone/map" target="_blank" rel="noopener">SBA HUBZone Map</a></li>
          <li>Enter an address in the search bar — you can search by street address, city, state, or ZIP code</li>
          <li>The map will display color-coded areas showing HUBZone designations</li>
          <li>Click on a location to see the specific qualification type (qualified census tract, qualified non-metropolitan county, Indian lands, etc.)</li>
          <li>Review the qualification details, including any expiration or redesignation dates</li>
        </ol>
        <p><strong>Important considerations when using the map:</strong></p>
        <ul>
          <li><strong>Check both locations</strong> — verify that your principal office address <em>and</em> your employees' residential addresses are in designated HUBZones. These are two separate requirements.</li>
          <li><strong>Boundaries change</strong> — HUBZone designations are updated periodically. An area that qualifies today may not qualify next year, and new areas are added regularly. Check the map before applying and monitor it after certification.</li>
          <li><strong>Redesignation transition periods</strong> — when an area loses its HUBZone designation, there is typically a <strong>transition period</strong> during which businesses in that area can maintain their certification. The map will show redesignated areas and their transition timelines.</li>
          <li><strong>Be precise with addresses</strong> — HUBZone boundaries can split a single street. The specific address matters, not just the ZIP code or neighborhood.</li>
        </ul>
        <p>If you are considering relocating your business to qualify for HUBZone certification, use the map to identify potential locations <em>before</em> signing a lease. Confirm the designation type and check whether the area is at risk of redesignation.</p>
      `,
    },
    {
      heading: 'Benefits of HUBZone Certification',
      content: `
        <p>HUBZone certification delivers several competitive advantages that can significantly expand your federal contracting pipeline:</p>
        <p><strong>HUBZone Set-Aside Contracts</strong></p>
        <p>Federal agencies can set aside contracts exclusively for HUBZone-certified firms. On these procurements, only other HUBZone businesses can compete, dramatically reducing the competitive field. Contracting officers are required to consider HUBZone set-asides when there is a reasonable expectation that at least two qualified HUBZone firms will submit offers.</p>
        <p><strong>Sole-Source Contracts</strong></p>
        <p>Contracting officers can award sole-source contracts to HUBZone firms up to <strong>$4.5 million for services</strong> and <strong>$8 million for manufacturing</strong>. A sole-source award means no competition — if you have the relationship and the capability, the contract is yours. This is one of the most powerful tools in government contracting.</p>
        <p><strong>10% Price Evaluation Preference</strong></p>
        <p>This is the standout benefit that is <strong>unique to HUBZone</strong>. On full-and-open competitions (not set-asides), if a HUBZone firm's price is within 10% of the lowest-priced offer from a large business, the contracting officer can adjust the evaluation to favor the HUBZone firm. In practice, this means you can price up to 10% higher than a large business competitor and still win. No other SBA certification offers a price evaluation preference on full-and-open competitions.</p>
        <p><strong>3% Statutory Contracting Goal</strong></p>
        <p>The federal government is required to award at least <strong>3% of all prime contracting dollars</strong> to HUBZone-certified firms. Agencies that fall short of this goal face scrutiny, which creates ongoing demand for HUBZone contractors — especially at agencies with low scorecard grades.</p>
        <p><strong>Stacking with Other Certifications</strong></p>
        <p>HUBZone certification can be combined with other SBA certifications. A firm can hold HUBZone alongside <a href="/guides/sba-certifications">8(a), SDVOSB, or WOSB</a> certifications, opening multiple set-aside categories and maximizing the available opportunity pool.</p>
      `,
    },
    {
      heading: 'How to Apply for HUBZone Certification',
      content: `
        <p>The HUBZone certification application is submitted through the SBA's online portal. Here is the step-by-step process:</p>
        <p><strong>Step 1: Verify Your Eligibility</strong></p>
        <p>Before starting the application, use the <a href="https://maps.certify.sba.gov/hubzone/map" target="_blank" rel="noopener">HUBZone map</a> to confirm your principal office and employee residences are in designated HUBZones. Review all eligibility requirements carefully. Applying when you do not qualify wastes time and may delay future applications.</p>
        <p><strong>Step 2: Gather Required Documents</strong></p>
        <p>The SBA requires documentation to verify each eligibility element. Prepare the following before starting your application:</p>
        <ul>
          <li><strong>Principal office proof</strong> — lease agreement, deed, or mortgage statement showing the HUBZone address</li>
          <li><strong>Employee residential addresses</strong> — a roster of all employees with their home addresses to demonstrate the 35% HUBZone residency requirement</li>
          <li><strong>Payroll records</strong> — to verify employee count and confirm the individuals listed are actual employees</li>
          <li><strong>Ownership documentation</strong> — articles of incorporation, operating agreement, stock certificates, or other documents proving 51% ownership by qualifying entities or U.S. citizens</li>
          <li><strong>Tax returns</strong> — business and personal tax returns (typically the most recent three years)</li>
          <li><strong>Business formation documents</strong> — articles of organization, bylaws, or operating agreement</li>
        </ul>
        <p><strong>Step 3: Create an Account and Submit</strong></p>
        <p>Go to <a href="https://certify.sba.gov" target="_blank" rel="noopener">certify.sba.gov</a>, create an account (or log in if you have one), and select the HUBZone certification application. Complete all required fields and upload your supporting documents. Be thorough — incomplete applications are the most common cause of delays.</p>
        <p><strong>Step 4: SBA Review</strong></p>
        <p>The SBA will review your application, which typically takes <strong>60 to 90 days</strong>. During this period, the SBA may request additional documentation or clarification. Respond promptly to keep the process moving.</p>
        <p><strong>Step 5: Site Visit (if applicable)</strong></p>
        <p>The SBA may conduct a site visit to your principal office to verify that it is a real, operational location in the HUBZone. Ensure your office is set up and staffed appropriately.</p>
        <p><strong>Step 6: Decision and Recertification</strong></p>
        <p>Upon approval, your HUBZone certification is active. You must <strong>recertify annually</strong> through certify.sba.gov, confirming that you continue to meet all eligibility requirements. Failure to recertify on time can result in decertification.</p>
      `,
    },
    {
      heading: 'Maintaining HUBZone Compliance',
      content: `
        <p>HUBZone certification is not a one-time achievement — it requires <strong>ongoing compliance</strong> with the program's geographic and workforce requirements. Losing compliance can result in decertification and loss of existing contract eligibility.</p>
        <p><strong>35% Employee Residency Requirement</strong></p>
        <p>You must continuously maintain at least 35% of your employees residing in a HUBZone. As you hire and lose employees, monitor this percentage carefully. When onboarding new hires, consider their residential location as a factor. Keep updated records of all employee addresses.</p>
        <p><strong>Principal Office Requirement</strong></p>
        <p>Your principal office must remain in a designated HUBZone. If you relocate, the new location must also be in a HUBZone. If your lease is expiring, verify that the renewal address (or any new location) still qualifies before committing.</p>
        <p><strong>What Happens When HUBZone Boundaries Change</strong></p>
        <p>HUBZone designations are based on census data, economic indicators, and other factors that change over time. If your area loses its HUBZone designation, you are not immediately decertified. The SBA provides a <strong>redesignation transition period</strong> — typically three years — during which you can maintain your certification and continue performing on HUBZone contracts. However, you should begin planning for relocation or workforce adjustments during this transition.</p>
        <p><strong>SBA Periodic Reviews</strong></p>
        <p>The SBA conducts <strong>program examinations</strong> to verify that certified firms continue to meet all requirements. These reviews may include requests for updated employee rosters, payroll records, lease documentation, and ownership verification. Failure to respond to an examination request or failure to meet requirements will result in a proposed decertification.</p>
        <p><strong>Reporting Changes</strong></p>
        <p>You are required to notify the SBA of material changes that could affect your eligibility, including:</p>
        <ul>
          <li>Changes in ownership or control</li>
          <li>Relocation of your principal office</li>
          <li>Significant changes in employee count or residency distribution</li>
          <li>Mergers, acquisitions, or changes in business structure</li>
        </ul>
        <p>Proactively reporting changes demonstrates good faith and gives the SBA an opportunity to work with you on compliance rather than pursuing decertification.</p>
      `,
    },
    {
      heading: 'Finding and Winning HUBZone Contracts',
      content: `
        <p>Certification is the starting point — winning contracts requires strategy. Here is how to find and capture HUBZone opportunities effectively:</p>
        <p><strong>Search SAM.gov for HUBZone Set-Asides</strong></p>
        <p>Use the contract opportunities search on <a href="https://sam.gov" target="_blank" rel="noopener">SAM.gov</a> and filter by set-aside type to find active HUBZone solicitations. Set up saved searches with email alerts for your NAICS codes to receive notifications when new HUBZone opportunities are posted.</p>
        <p><strong>Leverage the 10% Price Preference on Full-and-Open</strong></p>
        <p>Do not limit yourself to HUBZone set-asides. The 10% price evaluation preference applies to <strong>full-and-open competitions</strong> — procurements where anyone can bid. When competing against large businesses, your HUBZone status gives you a built-in pricing advantage. Track full-and-open opportunities in your NAICS codes and factor the price preference into your bid strategy.</p>
        <p><strong>Target Agencies with Low HUBZone Scorecard Grades</strong></p>
        <p>Each federal agency receives a scorecard grade for meeting its small business contracting goals, including the 3% HUBZone goal. Agencies that are falling short of their HUBZone targets are under pressure to increase awards to HUBZone firms. Research agency scorecards through the SBA's <a href="https://www.sba.gov/document/support-government-contracting-scorecards" target="_blank" rel="noopener">small business procurement scorecards</a> and focus your business development on agencies that need HUBZone contractors.</p>
        <p><strong>Build Relationships with Contracting Officers</strong></p>
        <p>Sole-source contracts up to $4.5M/$8M are powerful, but they require a contracting officer who knows your firm and is willing to justify the sole-source decision. Attend agency industry days, introduce yourself to small business program managers, and demonstrate your capabilities before opportunities are posted.</p>
        <p><strong>Combine HUBZone with Other Certifications</strong></p>
        <p>If you hold additional certifications like <a href="/guides/sba-certifications">8(a), SDVOSB, or WOSB</a>, you can compete across multiple set-aside categories. This dramatically increases the volume of opportunities available to your firm. A dual-certified HUBZone/SDVOSB firm, for example, can pursue HUBZone set-asides, SDVOSB set-asides, general small business set-asides, and full-and-open competitions with the price preference.</p>
        <p><strong>Monitor Subcontracting Opportunities</strong></p>
        <p>Large prime contractors often need HUBZone subcontractors to meet their small business subcontracting plan goals. Position your firm as a reliable HUBZone subcontractor to build past performance and revenue while developing your capabilities for prime contracts.</p>
      `,
    },
    {
      heading: 'HUBZone Counties and Contracting Guides by State',
      content: `
        <p>While this page is your central guide to HUBZone eligibility and the official SBA map, you can also review county-by-county SBA HUBZone lists, state vendor portals, and local APEX Accelerators in our <a href="/government-contracts">state-by-state government contracting directory</a>:</p>
        <ul>
          <li><a href="/government-contracts/florida">Florida government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/texas">Texas government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/georgia">Georgia government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/virginia">Virginia government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/maryland">Maryland government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/california">California government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/ohio">Ohio government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/alabama">Alabama government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/colorado">Colorado government contracts &amp; HUBZone counties</a></li>
          <li><a href="/government-contracts/louisiana">Louisiana government contracts &amp; HUBZone parishes</a></li>
        </ul>
      `,
    },
  ],
  faqs: [
    {
      question: 'How do I know if my business is in a HUBZone?',
      answer:
        'Use the SBA\'s official HUBZone map at maps.certify.sba.gov/hubzone/map. Enter your principal office address and your employees\' residential addresses to check whether they fall within designated HUBZone areas. The map is the authoritative source — ZIP codes and city names alone are not sufficient, as HUBZone boundaries can split a single street. Check the map before applying and monitor it regularly, as designations change over time.',
    },
    {
      question: 'What does "qualification valid as of" mean on the HUBZone map?',
      answer:
        'When you look up an address on the SBA HUBZone map, a qualifying location shows a "qualification valid as of" date — this is the date the SBA last confirmed that the address falls inside a designated HUBZone. It is essentially a timestamp on the map data, not an expiration of your eligibility. Because HUBZone boundaries are updated periodically, you should re-check the map before applying and again before any recertification, since an address that is valid today can change when designations are refreshed. Save or screenshot the map result with its "valid as of" date as part of your application documentation.',
    },
    {
      question: 'Why does the HUBZone map say my address is "not qualified"?',
      answer:
        'A "not qualified" result means the exact address you entered does not currently fall within a designated HUBZone — typically because it sits in a census tract or county that does not meet the program\'s economic-distress thresholds, or because the area was redesignated and its boundary moved. HUBZone lines can split a single street, so try the precise street address rather than just the ZIP code or city. If your principal office is not qualified, you generally cannot certify from that location; many firms relocate their principal office (or open a qualifying office) in a nearby designated HUBZone to become eligible. Use the map to scout qualifying addresses before signing a lease.',
    },
    {
      question: 'What happens if my area loses its HUBZone designation?',
      answer:
        'If your area is redesignated and loses HUBZone status, you are not immediately decertified. The SBA provides a transition period — typically three years — during which you can maintain your HUBZone certification and continue competing for HUBZone contracts. During this transition, you should evaluate whether to relocate your principal office to a currently designated HUBZone or adjust your workforce to maintain the 35% residency requirement in qualifying areas.',
    },
    {
      question: 'Can I have employees in non-HUBZone areas?',
      answer:
        'Yes. The requirement is that at least 35% of your total employees must reside in a HUBZone — not that all employees must live in one. The remaining 65% can live anywhere. Additionally, the employees who reside in a HUBZone do not need to live in the same HUBZone as your principal office. Any designated HUBZone counts toward the 35% threshold.',
    },
    {
      question: 'How does the 10% price evaluation preference work?',
      answer:
        'On full-and-open competitions (not set-asides), if the lowest-priced offer comes from a large business, the contracting officer compares HUBZone offers against that price. If a HUBZone firm\'s price is within 10% of the large business\'s price, the HUBZone firm receives a preference and can be awarded the contract despite having a higher price. This preference only applies when the lowest offer is from a large business — it does not apply if the lowest offer is from another small business.',
    },
    {
      question: 'Can I hold HUBZone and 8(a) certification simultaneously?',
      answer:
        'Yes. HUBZone certification can be held concurrently with 8(a), SDVOSB, and WOSB certifications. Holding multiple certifications maximizes the number of set-aside categories available to your business. Each certification is applied for and maintained separately through certify.sba.gov. Many successful government contractors hold two or more certifications to broaden their opportunity pipeline.',
    },
    {
      question: 'How often must I recertify for HUBZone?',
      answer:
        'HUBZone-certified firms must recertify annually through certify.sba.gov. During recertification, you confirm that your business continues to meet all eligibility requirements — principal office location, 35% employee residency, size standard, and ownership. Failure to complete the annual recertification on time can result in decertification. The SBA will send reminders, but it is your responsibility to track the deadline and submit on time.',
    },
    {
      question: 'Does my home office count as a principal office for HUBZone?',
      answer:
        'A home office can qualify as your principal office if it is the location where the greatest number of your employees perform their work. However, the SBA may scrutinize home office claims more closely, especially if you have employees working at other locations. The address must be in a designated HUBZone, and you should be prepared to demonstrate that it functions as a genuine principal office during any SBA site visit or program examination.',
    },
  ],
  cta: {
    heading: 'Get Expert Guidance on HUBZone Certification',
    description:
      'Our free GovCon course walks you through the HUBZone certification process, how to check the map, and strategies for winning HUBZone set-aside contracts and leveraging the 10% price preference.',
    buttonText: 'Start the Free Course',
    buttonHref: '/free-course',
  },
  relatedGuides: [
    'sba-certifications',
    'government-contracting-for-beginners',
    'sam-gov-registration',
    'sole-source',
    'set-asides',
    'simplified-acquisition',
  ],
  publishedDate: '2026-03-13',
};
