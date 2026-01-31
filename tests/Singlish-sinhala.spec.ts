import { test, expect } from '@playwright/test';

/**
 * Test data extracted from 'IT23285910.xlsx'.
 * Total scenarios: 35 (24 Positive Functional, 10 Negative Functional, 0 Positive UI, 1 Negative UI).
 */
const testData = [
  { id: 'Pos_Fun_0001', name: 'Convert a short simple daily greeting phrase', input: 'oyaata kohomada', expected: 'ඔයාට කොහොමද' },
  { id: 'Pos_Fun_0002', name: 'Long mixed-language input', input: 'mama adha udhee gedhara idhan office yanna kalin email tika check karalaa, Zoom meeting ekata join venna hadhanne, passe lunch valata api yaluvo ekka restaurant ekakata yanna plan karala thiyennee', expected: 'මම අද උදේ ගෙදර ඉදන් office යන්න කලින් email ටික check කරලා, Zoom meeting එකට join වෙන්න හදන්නෙ, පස්සෙ lunch වලට අපි යලුවො එක්ක restaurant එකකට යන්න plan කරල තියෙන්නේ' },
  { id: 'Pos_Fun_0003', name: 'Convert compoud sentence', input: 'Eyaa dhakshayi saha eyaa karuNaavanthayi', expected: 'එයා දක්ශයි සහ එයා කරුණාවන්තයි' },
  { id: 'Pos_Fun_0004', name: 'Convert a short request phase', input: 'Mata oyaage phone eka dhenna puluvandha ', expected: 'මට ඔයාගෙ phone එක දෙන්න පුලුවන්ද ' },
  { id: 'Pos_Fun_0005', name: 'Convert a complex sentence', input: 'Ohuta ema vaedasatahanata sahaBhaagii viimata nohaeki unaa', expected: 'ඔහුට එම වැඩසටහනට සහභාගී වීමට නොහැකි උනා' },
  { id: 'Pos_Fun_0006', name: 'Convert interrogative sentence', input: 'Oyaa adha class ekata enavadha ?', expected: 'ඔයා අද class එකට එනවද ?' },
  { id: 'Pos_Fun_0007', name: 'Convert imperative sentence', input: 'vahaama dhora vahanna', expected: 'වහාම දොර වහන්න' },
  { id: 'Pos_Fun_0008', name: 'Convert positive sentence', input: 'Mama project eka complete kalaa', expected: 'මම project එක complete කලා' },
  { id: 'Pos_Fun_0009', name: 'Convert negative sentence', input: 'Mama project eka thaama complete karala naee', expected: 'මම project එක තාම complete කරල නෑ' },
  { id: 'Pos_Fun_0010', name: 'Convert polite phrasing', input: 'karunaakarala mata paehaedhili karanna puluvandha ?', expected: 'කරුනාකරල මට පැහැදිලි කරන්න පුලුවන්ද ?' },
  { id: 'Pos_Fun_0011', name: 'Convert informal + slang', input: 'adoo eeka explain karapan', expected: 'අඩෝ ඒක explain කරපන්' },
  { id: 'Pos_Fun_0012', name: 'Frequent expression conversion', input: 'Harima lassanai', expected: 'හරිම ලස්සනයි' },
  { id: 'Pos_Fun_0013', name: 'Repeated word emphasis', input: 'Hari hari heta balamu', expected: 'හරි හරි හෙට බලමු' },
  { id: 'Pos_Fun_0014', name: 'Tense variation past', input: 'Mama iiye movie ekak baeluvaa', expected: 'මම ඊයෙ movie එකක් බැලුවා' },
  { id: 'Pos_Fun_0015', name: 'Tense variation present', input: 'mama dhaen gamanak yanavaa', expected: 'මම දැන් ගමනක් යනවා' },
  { id: 'Pos_Fun_0016', name: 'Tense variation future', input: 'Mama heta movie ekak balanna innee', expected: 'මම හෙට movie එකක් බලන්න ඉන්නේ' },
  { id: 'Pos_Fun_0017', name: 'Convert currency', input: 'Bus ticket eka Rs 150k unaa', expected: 'Bus ticket එක Rs 150ක් උනා' },
  { id: 'Pos_Fun_0018', name: 'Convert time', input: 'Mama 30 minutes workout kalaa', expected: 'මම 30 minutes workout කලා' },
  { id: 'Pos_Fun_0019', name: 'Convert abbreviations and short forms', input: 'ASAP reply ekak dhenna', expected: 'ASAP reply එකක් දෙන්න' },

  { id: 'Neg_Fun_0001', name: 'Incorrect spacing', input: 'mamapothakkiyavanavaa', expected: 'මම පොතක් කියවනවා' },
  { id: 'Neg_Fun_0002', name: 'Invalid characters', input: 'mama gedha(; yanavaa', expected: 'Partial sinhala output is generated due to invalid characters in the input' },
  { id: 'Neg_Fun_0003', name: 'Convert multiple spaces', input: 'mata udhavu karanna puluvandha ?', expected: 'Output contains excessive space due to impropper spacing in the input' },
  { id: 'Neg_Fun_0004', name: 'Numeric confusion', input: 'mata 3k dhenna puluvandha ?', expected: 'මට 3000 දෙන්න පුලුවන්ද ?' },
  { id: 'Neg_Fun_0005', name: 'Long repetition overflow', input: 'hari hari hari hari hari hari hari hari hari', expected: 'System blindly repeats' },
  { id: 'Neg_Fun_0006', name: 'Mixed-language lexical ambiguity', input: 'man gedhara yanavaa', expected: 'මන් ගෙදර යනවා' },
  { id: 'Neg_Fun_0007', name: 'Long paragraph with untranslated English noun (“gas”)', input: 'Apee parisaraya raeka ganna eka adha kaalee haema dhenaatama thiyena loku vagakiimak. Gas kolan thiyana nisaa thamai apita pirisidhu hulan labennee, eevageama niyamitha kaaleta vaessa labenneth parisaraya nisaa thamayi. namuth adha godak aya laaBaya passe gihin gaskolan kapaa dhamana nisaa parisaraya godak dhuushanaya welaa thiyennee. Polythene saha plastic Bhaavithaya nisaa loku haaniyak venavaa, eevaa dhiyavenna avurudhu gaanak yanavaa. Api ekathu velaa meeka raeka gatha yuthuyi. Gedhara thiyena kunu ven karana eka, gas hitavana eka vage podi deval valin loku venasak karanna puluvan. Anaagatha paramparaavata hodha parisarayak ithiri karana eka apee yuthukamak. parisaraya kiyanne apee jivithayata nathiva baeri deyak nisaa, eeka parissam karagamu.', expected: 'අපේ පරිසරය රැක ගන්න එක අද කාලේ හැම දෙනාටම තියෙන ලොකු වගකීමක්. ගස්කොලන් තියන නිසා තමෛ අපිට පිරිසිදු හුලන් ලබෙන්නේ, ඒවගේම නියමිත කාලෙට වැස්ස ලබෙන්නෙත් පරිසරය නිසා තමයි. නමුත් අද ගොඩක් අය ලාඹය පස්සෙ ගිහින් ගස්කොලන් කපා දමන නිසා පරිසරය ගොඩක් දූශනය wඑලා තියෙන්නේ. Polythene සහ plastic භාවිතය නිසා ලොකු හානියක් වෙනවා, ඒවා දියවෙන්න අවුරුදු ගානක් යනවා. අපි එකතු වෙලා මේක රැක ගත යුතුයි. ඟෙදර තියෙන කුනු වෙන් කරන එක, ගස් හිටවන එක වගෙ පොඩි ඩෙවල් වලින් ලොකු වෙනසක් කරන්න පුලුවන්. අනාගත පරම්පරාවට හොද පරිසරයක් ඉතිරි කරන එක අපේ යුතුකමක්. පරිසරය කියන්නෙ අපේ ජිවිතයට නතිව බැරි ඩෙයක් නිසා, ඒක පරිස්සම් කරගමු.' },
  { id: 'Pos_Fun_0020', name: 'Plural contrast', input: 'eyaalaa gedhara yanavaa', expected: 'එයාලා ගෙදර යනවා' },
  { id: 'Pos_Fun_0021', name: 'Units of measurement convert', input: 'sugar 2KG geenna', expected: 'sugar 2KG ගේන්න' },
  { id: 'Pos_Fun_0022', name: 'Place name', input: 'api colombo gihin emu', expected: 'අපි colombo ගිහින් එමු' },
  { id: 'Pos_Fun_0023', name: 'Punctuation', input: 'ehema naethnam, mokadha karannee. ', expected: 'එහෙම නැත්නම්, මොකද කරන්නේ. ' },
  { id: 'Pos_Fun_0024', name: 'Multiline conversion', input: 'Mama oyata kiyala thiyenavaa kalin enna kiyalaa .\neeth oyaa haemadhaama parakku venavaa.eeth oyaa haemadhaama parakku venavaa.', expected: 'මම ඔයට කියල තියෙනවා කලින් එන්න කියලා .\nඒත් ඔයා හැමදාම පරක්කු වෙනවා.' },

  { id: 'Neg_Fun_0008', name: 'Invalid punctuation sequence', input: 'Mama ??? yanavaa !!!', expected: 'මම යනවා !' },
  { id: 'Neg_Fun_0009', name: 'Mapping faliure', input: 'welaawata waeda karanna', expected: 'වෙලාවට වැඩ කරන්න' },
  { id: 'Neg_Fun_0010', name: 'Hybrid input processing', input: 'Thanks machan', expected: 'තෑන්ක්ස් මචන්' },

  { id: 'Neg_UI_0001', name: 'Button not clickable after input', input: 'mata help ekak karanna puluvandha?', expected: 'මට help එකක් කරන්න පුලුවන්ද?' },
];

test.describe('IT3040 Assignment: Swift Translator Automation', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('https://www.swifttranslator.com/', { waitUntil: 'networkidle' });
  });

  for (const scenario of testData) {
    test(`${scenario.id}: ${scenario.name} | IT23285910`, async ({ page }, testInfo) => {

      const inputArea = page.getByPlaceholder('Input Your Singlish Text Here.');
      const outputPanel = page.locator('div.bg-slate-50').first();

      // Store output before input (to detect updates)
      const before = await outputPanel.innerText().catch(() => '');

      await inputArea.fill(scenario.input);

      // Wait until output changes (better than fixed timeout)
      await expect.poll(async () => {
        const val = await outputPanel.innerText();
        return val.length > 0 && val !== before;
      }, { timeout: 10000, intervals: [200, 300, 500, 800] }).toBeTruthy();

      const actualOutput = await outputPanel.innerText();

      console.log(`TC ID: ${scenario.id}`);
      console.log(`Actual Output: ${actualOutput}`);

      testInfo.annotations.push({
        type: 'Actual Output (Sinhala)',
        description: actualOutput
      });

      // Exact assertion (no normalization)
      await expect(outputPanel).toHaveText(scenario.expected);
    });
  }

});