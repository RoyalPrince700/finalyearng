const {
  normalizeProjectTopic,
  stripInstructionLeakage,
  dropUncitedReferences,
  polishAcademicChapter
} = require('./academicIntegrity');

describe('academic integrity', () => {
  test('uses sentence case for a title that already reads as a sentence', () => {
    const title = normalizeProjectTopic(
      'Evaluating the role of Participatory on-farm trials in promoting conservation agriculture among smallholder Farmers in Kwara State'
    );
    expect(title).toBe(
      'Evaluating the role of participatory on-farm trials in promoting conservation agriculture among smallholder farmers in Kwara State'
    );
  });

  test('keeps a title-case topic consistent and preserves institutions', () => {
    const title = normalizeProjectTopic(
      'Gendered Effects of the Use of Digital Market Platforms on the Livelihood of Crop Farmers in Kwara State'
    );
    expect(title).toBe(
      'Gendered Effects of the Use of Digital Market Platforms on the Livelihood of Crop Farmers in Kwara State'
    );
    expect(normalizeProjectTopic('Student records at the University of Ilorin Teaching Hospital')).toBe(
      'Student records at the University of Ilorin Teaching Hospital'
    );
  });

  test('removes instruction labels from chapter prose', () => {
    const cleaned = stripInstructionLeakage(
      'The locked study geography and the target persona were set by the selected prompt parameters.'
    );
    expect(cleaned).not.toMatch(/locked study geography|target persona|prompt parameters/i);
    expect(cleaned).toMatch(/selected study area/);
    expect(cleaned).toMatch(/study population/);
  });

  test('drops a reference that this chapter does not cite', () => {
    const chapter = [
      'Ayinde (2018) studied maize farmers in Kwara State.',
      'National Bureau of Statistics (2021) reported a different pattern in Kano State.',
      '',
      'References',
      '',
      'Ayinde, O. E. (2018). Vulnerability analysis of maize farmers to climate risk in Kwara State, Nigeria. Agrosearch, 18(1), 25-40.',
      'National Bureau of Statistics. (2021). Agricultural prices. National Bureau of Statistics.',
      'Okafor, C. (2019). Maize marketing in Enugu State. Agrosearch, 19(2), 4-12.'
    ].join('\n');

    const polished = dropUncitedReferences(chapter);
    expect(polished).toMatch(/Ayinde, O\. E\. \(2018\)/);
    expect(polished).toMatch(/National Bureau of Statistics\. \(2021\)/);
    expect(polished).not.toMatch(/Okafor/);
  });

  test('keeps a cited study tied to the place named in its reference', () => {
    const chapter = polishAcademicChapter([
      'The study area is the locked study geography. Ayinde (2018) reported climate risk among smallholder Farmers in Kwara State.',
      '',
      'References',
      '',
      'Ayinde, O. E. (2018). Vulnerability analysis of maize farmers to climate risk in Kwara State, Nigeria. Agrosearch, 18(1), 25-40.',
      'Bello, A. (2020). Maize in Oyo State. Agrosearch, 20(1), 1-9.'
    ].join('\n'));

    expect(chapter).toMatch(/selected study area/);
    expect(chapter).toMatch(/smallholder farmers/);
    expect(chapter).not.toMatch(/Bello, A\./);
    expect(chapter).toMatch(/Kwara State/);
  });
});
