// Curated general educational medication knowledge base (English & Tamil)
// This module provides educational summaries only — never diagnoses, prescribes, or alters dosages.

export const MEDICATION_DB = [
  {
    key: 'metformin',
    aliases: ['metformin', 'glucophage', 'glycomet'],
    class: 'Biguanide (Antidiabetic)',
    en: {
      purpose: 'Commonly used to help manage blood sugar levels in type 2 diabetes.',
      sideEffects: 'Mild stomach upset, nausea, loose stools, or metallic taste (often improve when taken with meals).',
      precautions: 'Stay hydrated and inform your doctor before medical scans using contrast dye or if you have kidney concerns.',
      storage: 'Store at room temperature away from heat, moisture, and direct sunlight.',
      dosageNote: 'Usually prescribed with or right after meals to ease stomach discomfort. Always follow your doctor’s exact label.',
    },
    ta: {
      purpose: 'வகை 2 நீரிழிவு நோயில் (சர்க்கரை நோய்) இரத்த சர்க்கரை அளவைக் கட்டுப்படுத்த பொதுவாகப் பயன்படுத்தப்படுகிறது.',
      sideEffects: 'லேசான வயிற்று வலி, குமட்டல், வயிற்றுப்போக்கு அல்லது வாயில் உலோகச் சுவை (உணவுடன் எடுத்தால் குறையும்).',
      precautions: 'நிறைய தண்ணீர் குடிக்கவும். சிறுநீரகப் பிரச்சினை இருந்தால் அல்லது ஸ்கேன் பரிசோதனைக்கு முன் மருத்துவரிடம் தெரிவிக்கவும்.',
      storage: 'வெப்பம், ஈரப்பதம் மற்றும் நேரடி சூரிய ஒளி படாத இடத்தில் அறை வெப்பநிலையில் சேமிக்கவும்.',
      dosageNote: 'வயிற்று உபாதையைக் குறைக்க பெரும்பாலும் உணவுடன் அல்லது உணவுக்குப் பின் எடுக்கப் பரிந்துரைக்கப்படுகிறது. மருத்துவரின் அறிவுரையைப் பின்பற்றவும்.',
    },
  },
  {
    key: 'lisinopril',
    aliases: ['lisinopril', 'zestril', 'prinivil'],
    class: 'ACE Inhibitor',
    en: {
      purpose: 'Commonly prescribed to lower high blood pressure and support heart health.',
      sideEffects: 'Dry cough, dizziness when standing up quickly, headache, or mild fatigue.',
      precautions: 'Avoid potassium salt substitutes unless approved by your doctor. Seek prompt care if you notice facial or lip swelling.',
      storage: 'Keep tightly closed at room temperature, away from moisture.',
      dosageNote: 'Typically taken at the same time each day. Do not stop taking it suddenly without speaking with your doctor.',
    },
    ta: {
      purpose: 'உயர் இரத்த அழுத்தத்தைக் குறைக்கவும் இதய ஆரோக்கியத்தைப் பாதுகாக்கவும் பொதுவாகப் பரிந்துரைக்கப்படுகிறது.',
      sideEffects: 'வறட்டு இருமல், வேகமாக எழுந்திருக்கும்போது தலைசுற்றல், தலைவலி அல்லது லேசான சோர்வு.',
      precautions: 'மருத்துவர் அனுமதியின்றி பொட்டாசியம் உப்பு மாற்றுகளைத் தவிர்க்கவும். முகம் அல்லது உதடு வீக்கம் இருந்தால் உடனடியாக மருத்துவரை அணுகவும்.',
      storage: 'ஈரப்பதம் இல்லாத இடத்தில் மூடியை இறுக்கமாக மூடி அறை வெப்பநிலையில் வைக்கவும்.',
      dosageNote: 'தினமும் ஒரே நேரத்தில் எடுப்பது வழக்கம். மருத்துவரிடம் கேட்காமல் திடீரென நிறுத்த வேண்டாம்.',
    },
  },
  {
    key: 'losartan',
    aliases: ['losartan', 'cozaar', 'losar'],
    class: 'ARB (Angiotensin II Receptor Blocker)',
    en: {
      purpose: 'Used to manage high blood pressure and protect kidneys in certain conditions.',
      sideEffects: 'Mild dizziness, lightheadedness, or back pain.',
      precautions: 'Check with your doctor before using potassium supplements or NSAID painkillers like ibuprofen.',
      storage: 'Store in a cool, dry place away from children.',
      dosageNote: 'Can usually be taken with or without food at the same time every day as directed by your doctor.',
    },
    ta: {
      purpose: 'உயர் இரத்த அழுத்தத்தைக் கட்டுப்படுத்தவும் சில நிலைகளில் சிறுநீரகத்தைப் பாதுகாக்கவும் பயன்படுத்தப்படுகிறது.',
      sideEffects: 'லேசான தலைசுற்றல் அல்லது முதுகு வலி.',
      precautions: 'பொட்டாசியம் சத்து மாத்திரைகள் அல்லது ஐபுப்ரோஃபென் போன்ற வலி நிவாரணிகளை எடுக்கும் முன் மருத்துவரிடம் ஆலோசிக்கவும்.',
      storage: 'குளிர்ந்த, உலர்ந்த இடத்தில் குழந்தைகளுக்கு எட்டாதவாறு சேமிக்கவும்.',
      dosageNote: 'மருத்துவரின் அறிவுரைப்படி தினமும் ஒரே நேரத்தில் உணவுடனோ அல்லது உணவு இல்லாமலோ எடுக்கலாம்.',
    },
  },
  {
    key: 'atorvastatin',
    aliases: ['atorvastatin', 'lipitor', 'atorva'],
    class: 'Statin',
    en: {
      purpose: 'Used to lower LDL (“bad”) cholesterol and reduce the risk of heart attack or stroke.',
      sideEffects: 'Mild muscle aches, joint pain, or digestive discomfort.',
      precautions: 'Limit large amounts of grapefruit juice and tell your doctor about any unexplained muscle weakness.',
      storage: 'Store at room temperature in its original container, protected from moisture.',
      dosageNote: 'Often taken once daily in the evening or night, with or without food, exactly as prescribed.',
    },
    ta: {
      purpose: 'கெட்ட கொலஸ்ட்ராலைக் (LDL) குறைக்கவும் மாரடைப்பு அல்லது பக்கவாத அபாயத்தைக் குறைக்கவும் பயன்படுத்தப்படுகிறது.',
      sideEffects: 'லேசான தசை வலி, மூட்டு வலி அல்லது செரிமான உபாதை.',
      precautions: 'திராட்சைப்பழ சாறு (grapefruit juice) அதிகமாகக் குடிப்பதைத் தவிர்க்கவும். காரணமில்லாத தசை பலவீனம் இருந்தால் மருத்துவரிடம் தெரிவிக்கவும்.',
      storage: 'ஈரப்பதம் படாமல் அதன் சொந்த டப்பாவில் அறை வெப்பநிலையில் சேமிக்கவும்.',
      dosageNote: 'மருத்துவரின் பரிந்துரைப்படி பெரும்பாலும் மாலை அல்லது இரவு நேரத்தில் ஒரு முறை எடுக்கப்படுகிறது.',
    },
  },
  {
    key: 'aspirin',
    aliases: ['aspirin', 'ecosprin', 'disprin'],
    class: 'Antiplatelet / NSAID',
    en: {
      purpose: 'In low doses, commonly prescribed to help prevent blood clots and support heart protection.',
      sideEffects: 'Stomach irritation, heartburn, or easier bruising.',
      precautions: 'Seek medical advice if you notice dark stools, severe stomach pain, or unusual bleeding. Inform doctors before dental or surgical procedures.',
      storage: 'Keep dry at room temperature; discard tablets that smell strongly of vinegar.',
      dosageNote: 'Low-dose tablets are often taken after food with water. Always follow the exact dose printed on your prescription.',
    },
    ta: {
      purpose: 'குறைந்த அளவில், இரத்தக் கட்டிகளைத் தடுக்கவும் இதயப் பாதுகாப்பிற்காகவும் பொதுவாகப் பரிந்துரைக்கப்படுகிறது.',
      sideEffects: 'வயிற்று எரிச்சல், நெஞ்செரிச்சல் அல்லது எளிதில் சிராய்ப்பு ஏற்படுதல்.',
      precautions: 'கருப்பு மலம், கடுமையான வயிற்று வலி அல்லது அசாதாரண இரத்தப்போக்கு இருந்தால் மருத்துவரை அணுகவும்.',
      storage: 'அறை வெப்பநிலையில் உலர்ந்த இடத்தில் வைக்கவும்; வினிகர் வாசனை வந்தால் பயன்படுத்த வேண்டாம்.',
      dosageNote: 'குறைந்த அளவு மாத்திரைகள் பெரும்பாலும் உணவுக்குப் பின் தண்ணீருடன் எடுக்கப்படுகின்றன. பரிந்துரைக்கப்பட்ட அளவை மட்டுமே எடுக்கவும்.',
    },
  },
  {
    key: 'amlodipine',
    aliases: ['amlodipine', 'norvasc', 'amlong'],
    class: 'Calcium Channel Blocker',
    en: {
      purpose: 'Used to treat high blood pressure and chest pain (angina) by relaxing blood vessels.',
      sideEffects: 'Ankle or foot swelling, flushing, dizziness, or mild fatigue.',
      precautions: 'Stand up slowly from sitting or lying down to prevent dizziness.',
      storage: 'Store away from heat, moisture, and direct light.',
      dosageNote: 'Usually taken once daily at a consistent time as directed by your healthcare professional.',
    },
    ta: {
      purpose: 'இரத்த நாளங்களைத் தளர்த்தி உயர் இரத்த அழுத்தம் மற்றும் நெஞ்சு வலியைக் கட்டுப்படுத்தப் பயன்படுத்தப்படுகிறது.',
      sideEffects: 'கணுக்கால் அல்லது பாத வீக்கம், முகம் சிவத்தல், தலைசுற்றல் அல்லது லேசான சோர்வு.',
      precautions: 'தலைசுற்றலைத் தவிர்க்க அமர்ந்த அல்லது படுத்த நிலையிலிருந்து மெதுவாக எழுந்திருக்கவும்.',
      storage: 'வெப்பம், ஈரப்பதம் மற்றும் நேரடி ஒளி படாமல் சேமிக்கவும்.',
      dosageNote: 'மருத்துவரின் அறிவுரைப்படி தினமும் ஒரே நேரத்தில் ஒரு முறை எடுக்கப்படுவது வழக்கம்.',
    },
  },
  {
    key: 'omeprazole',
    aliases: ['omeprazole', 'prilosec', 'omez'],
    class: 'Proton Pump Inhibitor (PPI)',
    en: {
      purpose: 'Reduces stomach acid to relieve acid reflux, heartburn, and protect the stomach lining.',
      sideEffects: 'Headache, mild nausea, gas, or stomach pain.',
      precautions: 'Let your doctor know if you take it long-term or also take blood thinners like clopidogrel.',
      storage: 'Keep tightly sealed in a cool, dry place.',
      dosageNote: 'Often taken before breakfast on an empty stomach. Swallow capsules whole as directed.',
    },
    ta: {
      purpose: 'வயிற்று அமிலத்தைக் குறைத்து நெஞ்செரிச்சல், அசிடிட்டி மற்றும் வயிற்றுப் புண்ணைக் கட்டுப்படுத்த உதவுகிறது.',
      sideEffects: 'தலைவலி, லேசான குமட்டல், வாயுத் தொல்லை அல்லது வயிற்று வலி.',
      precautions: 'நீண்ட காலம் எடுப்பதாக இருந்தாலோ அல்லது கிளோபிடோக்ரெல் போன்ற இரத்த மெலிவு மருந்துகளை எடுத்தாலோ மருத்துவரிடம் தெரிவிக்கவும்.',
      storage: 'குளிர்ந்த, உலர்ந்த இடத்தில் மூடியை இறுக்கமாக மூடி வைக்கவும்.',
      dosageNote: 'பெரும்பாலும் காலை உணவுக்கு முன் வெறும் வயிற்றில் எடுக்கப்படுகிறது. மாத்திரையை உடைக்காமல் முழுவதுமாக விழுங்கவும்.',
    },
  },
  {
    key: 'pantoprazole',
    aliases: ['pantoprazole', 'pan', 'pantocid', 'protonix'],
    class: 'Proton Pump Inhibitor (PPI)',
    en: {
      purpose: 'Lowers excess stomach acid for acid reflux, ulcers, or stomach protection.',
      sideEffects: 'Mild headache, dizziness, or stomach upset.',
      precautions: 'Long-term use should be periodically reviewed by your doctor.',
      storage: 'Store at room temperature away from dampness.',
      dosageNote: 'Usually prescribed 30–60 minutes before a meal; swallow whole without crushing.',
    },
    ta: {
      purpose: 'அதிகப்படியான வயிற்று அமிலத்தைக் குறைத்து அசிடிட்டி மற்றும் வயிற்றுப் புண்ணை ஆற்ற உதவுகிறது.',
      sideEffects: 'லேசான தலைவலி, தலைசுற்றல் அல்லது வயிற்று உபாதை.',
      precautions: 'நீண்ட கால பயன்பாட்டிற்கு மருத்துவரின் காலமுறை ஆலோசனை அவசியம்.',
      storage: 'ஈரப்பதம் இல்லாத இடத்தில் அறை வெப்பநிலையில் சேமிக்கவும்.',
      dosageNote: 'உணவுக்கு 30–60 நிமிடங்களுக்கு முன் நசுக்காமல் முழுவதுமாக விழுங்கப் பரிந்துரைக்கப்படுகிறது.',
    },
  },
  {
    key: 'paracetamol',
    aliases: ['paracetamol', 'acetaminophen', 'dolo', 'crocin', 'tylenol'],
    class: 'Analgesic / Antipyretic',
    en: {
      purpose: 'Commonly used to relieve mild-to-moderate pain and reduce fever.',
      sideEffects: 'Usually well tolerated at recommended doses. Excessive doses can harm the liver.',
      precautions: 'Avoid combining multiple cold/flu products that also contain paracetamol, and limit alcohol use.',
      storage: 'Store at room temperature in a dry place.',
      dosageNote: 'Check the exact spacing and maximum daily limit printed on your prescription or advised by your pharmacist.',
    },
    ta: {
      purpose: 'லேசான முதல் மிதமான வலி மற்றும் காய்ச்சலைக் குறைக்கப் பொதுவாகப் பயன்படுத்தப்படுகிறது.',
      sideEffects: 'பரிந்துரைக்கப்பட்ட அளவில் பாதுகாப்பானது; அதிக அளவு கல்லீரலைப் பாதிக்கலாம்.',
      precautions: 'பாரசிட்டமால் உள்ள மற்ற சளி/காய்ச்சல் மருந்துகளுடன் சேர்த்து எடுப்பதைத் தவிர்க்கவும்.',
      storage: 'உலர்ந்த இடத்தில் அறை வெப்பநிலையில் சேமிக்கவும்.',
      dosageNote: 'உங்கள் மருந்துச்சீட்டு அல்லது மருந்தாளர் அறிவுறுத்திய நேர இடைவெளி மற்றும் அளவை மட்டுமே பின்பற்றவும்.',
    },
  },
  {
    key: 'ibuprofen',
    aliases: ['ibuprofen', 'brufen', 'advil', 'motrin'],
    class: 'NSAID (Anti-inflammatory)',
    en: {
      purpose: 'Helps reduce pain, inflammation, swelling, and fever.',
      sideEffects: 'Stomach upset, heartburn, or mild dizziness.',
      precautions: 'Can irritate the stomach or interact with blood pressure medicines and blood thinners. Always ask a pharmacist or doctor first.',
      storage: 'Keep at room temperature away from direct sunlight.',
      dosageNote: 'Generally advised to be taken after food or milk to protect the stomach.',
    },
    ta: {
      purpose: 'வலி, வீக்கம் மற்றும் காய்ச்சலைக் குறைக்க உதவுகிறது.',
      sideEffects: 'வயிற்று உபாதை, நெஞ்செரிச்சல் அல்லது லேசான தலைசுற்றல்.',
      precautions: 'வயிற்று எரிச்சல் ஏற்படுத்தலாம்; இரத்த அழுத்த மற்றும் இரத்த மெலிவு மருந்துகளுடன் இடையூறு செய்யலாம். மருத்துவரிடம் கேட்கவும்.',
      storage: 'நேரடி சூரிய ஒளி படாத இடத்தில் அறை வெப்பநிலையில் வைக்கவும்.',
      dosageNote: 'வயிற்றைப் பாதுகாக்க பொதுவாக உணவுக்குப் பின் எடுக்க அறிவுறுத்தப்படுகிறது.',
    },
  },
  {
    key: 'warfarin',
    aliases: ['warfarin', 'coumadin'],
    class: 'Anticoagulant (Blood Thinner)',
    en: {
      purpose: 'Helps prevent harmful blood clots in certain heart and circulation conditions.',
      sideEffects: 'Increased tendency to bruise or bleed more easily.',
      precautions: 'Requires regular INR blood monitoring. Avoid sudden major changes in leafy green intake and always check before starting any new medicine.',
      storage: 'Store tightly closed at room temperature, away from heat and moisture.',
      dosageNote: 'Must be taken strictly as directed by your prescribing doctor — never change the dose on your own.',
    },
    ta: {
      purpose: 'இரத்தத்தில் தீங்கு விளைவிக்கும் கட்டிகள் உருவாவதைத் தடுக்க உதவுகிறது.',
      sideEffects: 'எளிதில் சிராய்ப்பு அல்லது இரத்தப்போக்கு ஏற்படும் வாய்ப்பு அதிகரிக்கும்.',
      precautions: 'வழக்கமான INR இரத்தப் பரிசோதனை அவசியம். புதிய மருந்துகளை எடுக்கும் முன் கட்டாயம் மருத்துவரிடம் கேட்கவும்.',
      storage: 'வெப்பம், ஈரப்பதம் இல்லாமல் மூடியை இறுக்கமாக மூடி வைக்கவும்.',
      dosageNote: 'மருத்துவர் குறிப்பிட்ட அளவை மட்டுமே எடுக்க வேண்டும்; சுயமாக அளவை மாற்ற வேண்டாம்.',
    },
  },
  {
    key: 'clopidogrel',
    aliases: ['clopidogrel', 'plavix', 'clopilet'],
    class: 'Antiplatelet',
    en: {
      purpose: 'Helps keep blood platelets from clumping together to lower heart attack and stroke risk.',
      sideEffects: 'Easy bruising, mild nosebleeds, or stomach discomfort.',
      precautions: 'Tell your doctor or pharmacist if you take omeprazole or any painkillers, and inform them before surgery.',
      storage: 'Keep at room temperature in a dry place.',
      dosageNote: 'Usually taken once daily with or without food, exactly as instructed by your doctor.',
    },
    ta: {
      purpose: 'இரத்தக் கட்டிகளைத் தடுத்து மாரடைப்பு மற்றும் பக்கவாத அபாயத்தைக் குறைக்க உதவுகிறது.',
      sideEffects: 'எளிதில் சிராய்ப்பு, லேசான மூக்கில் இரத்தப்போக்கு அல்லது வயிற்று உபாதை.',
      precautions: 'ஓமெப்ரஸோல் அல்லது வலி நிவாரணிகள் எடுத்தால் மருத்துவர்/மருந்தாளரிடம் தெரிவிக்கவும்.',
      storage: 'உலர்ந்த இடத்தில் அறை வெப்பநிலையில் சேமிக்கவும்.',
      dosageNote: 'மருத்துவரின் அறிவுரைப்படி தினமும் ஒரு முறை உணவுடனோ அல்லது உணவு இல்லாமலோ எடுக்கப்படுகிறது.',
    },
  },
  {
    key: 'levothyroxine',
    aliases: ['levothyroxine', 'thyronorm', 'eltroxin', 'synthroid'],
    class: 'Thyroid Hormone',
    en: {
      purpose: 'Replaces thyroid hormone when the thyroid gland does not produce enough.',
      sideEffects: 'At proper doses side effects are rare; too much may cause palpitations, nervousness, or sweating.',
      precautions: 'Separate from calcium, iron, or antacids by at least 4 hours so it absorbs properly.',
      storage: 'Store tightly closed in a cool, dry place away from heat.',
      dosageNote: 'Typically taken early in the morning on an empty stomach with plain water, 30–60 minutes before breakfast.',
    },
    ta: {
      purpose: 'தைராய்டு சுரப்பி போதிய ஹார்மோன் உற்பத்தி செய்யாதபோது அதனை ஈடுசெய்யப் பயன்படுகிறது.',
      sideEffects: 'சரியான அளவில் பக்க விளைவுகள் குறைவு; அதிகமானால் இதயத் துடிப்பு அதிகரிப்பு அல்லது வியர்வை ஏற்படலாம்.',
      precautions: 'கால்சியம், இரும்புச்சத்து அல்லது அன்டாசிட் மருந்துகளுக்கும் இதற்கும் குறைந்தது 4 மணி நேரம் இடைவெளி இருக்க வேண்டும்.',
      storage: 'குளிர்ந்த, உலர்ந்த இடத்தில் இறுக்கமாக மூடி சேமிக்கவும்.',
      dosageNote: 'காலை உணவுக்கு 30–60 நிமிடங்களுக்கு முன் வெறும் வயிற்றில் தண்ணீருடன் எடுக்கப் பரிந்துரைக்கப்படுகிறது.',
    },
  },
];

// Potential drug-drug interactions for professional review (never stops meds automatically)
const INTERACTION_RULES = [
  {
    a: ['aspirin'],
    b: ['warfarin'],
    severity: 'High',
    message: 'Aspirin combined with warfarin may increase the risk of bleeding. Please confirm with your prescribing doctor or pharmacist.',
  },
  {
    a: ['aspirin'],
    b: ['ibuprofen'],
    severity: 'Moderate',
    message: 'Ibuprofen may increase stomach bleeding risk and reduce aspirin’s protective effect. Ask your pharmacist before combining.',
  },
  {
    a: ['lisinopril', 'ramipril'],
    b: ['ibuprofen'],
    severity: 'Moderate',
    message: 'NSAIDs like ibuprofen may reduce the blood pressure lowering effect of ACE inhibitors and stress the kidneys. Confirm with your doctor.',
  },
  {
    a: ['lisinopril', 'ramipril'],
    b: ['losartan'],
    severity: 'High',
    message: 'Combining an ACE inhibitor and an ARB together is generally avoided due to higher risk of kidney strain and high potassium. Verify with your doctor.',
  },
  {
    a: ['clopidogrel'],
    b: ['omeprazole'],
    severity: 'Moderate',
    message: 'Omeprazole may reduce the effectiveness of clopidogrel. Ask your doctor or pharmacist whether an alternative stomach protector is preferred.',
  },
  {
    a: ['warfarin'],
    b: ['ibuprofen'],
    severity: 'High',
    message: 'Ibuprofen with warfarin significantly raises bleeding risk. Check with your doctor or pharmacist before use.',
  },
  {
    a: ['metformin'],
    b: ['furosemide'],
    severity: 'Low',
    message: 'Furosemide can sometimes affect metformin levels or kidney hydration. Routine doctor follow-up is recommended.',
  },
  {
    a: ['atorvastatin'],
    b: ['azithromycin'],
    severity: 'Low',
    message: 'Certain antibiotics with statins warrant monitoring for unusual muscle pain. Verify with your pharmacist.',
  },
];

function normalizeMedName(name = '') {
  return String(name).toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
}

export function lookupMedicine(rawName) {
  const norm = normalizeMedName(rawName);
  if (!norm) return null;
  return (
    MEDICATION_DB.find(
      (entry) =>
        norm.includes(entry.key) ||
        entry.aliases.some((alias) => norm.includes(alias))
    ) || null
  );
}

export function parsePrescriptionText(rawText = '') {
  const lines = String(rawText)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 3);

  const medicines = [];
  const freqRegex = /(once\s+daily|twice\s+daily|thrice\s+daily|three\s+times\s+daily|every\s+\d+\s+hours|at\s+night|morning|evening|as\s+needed|od|bd|tds|qid|hs|1-0-1|1-1-1|1-0-0|0-0-1)/i;
  const doseRegex = /(\d+(?:\.\d+)?\s*(?:mg|mcg|g|ml|iu|units?))/i;
  const durationRegex = /(\d+\s*(?:day|days|week|weeks|month|months)|ongoing|chronic|long[- ]term)/i;

  let doctorName = '';
  for (const line of lines) {
    if (!doctorName && /^dr\.?\s+/i.test(line)) {
      doctorName = line.replace(/[,;].*$/, '').trim();
      continue;
    }
    if (/^(rx|prescription|date|patient|clinic|hospital|age|sex|name)\b[:\s]/i.test(line) && !doseRegex.test(line)) {
      continue;
    }

    const doseMatch = line.match(doseRegex);
    const freqMatch = line.match(freqRegex);
    const durMatch = line.match(durationRegex);
    const knownMed = lookupMedicine(line);

    // Treat line as medicine entry if it has a dose, frequency, known med, or starts with numbering
    if (doseMatch || knownMed || /^\d+[.)]\s+/.test(line) || /tab\.?|cap\.?|syr\.?/i.test(line)) {
      let cleaned = line
        .replace(/^\d+[.)]\s*/, '')
        .replace(/^(tab|tablet|cap|capsule|syr|syrup)\.?\s+/i, '');

      let nameCandidate = knownMed
        ? knownMed.key.charAt(0).toUpperCase() + knownMed.key.slice(1)
        : cleaned.split(/[-–—,:]/)[0].replace(doseRegex, '').trim().split(/\s+/).slice(0, 2).join(' ');

      if (!nameCandidate || nameCandidate.length < 2) continue;

      let freq = freqMatch ? freqMatch[1].trim() : '';
      const freqLower = freq.toLowerCase();
      if (freqLower === 'od' || freqLower === '1-0-0' || freqLower === '0-0-1') freq = 'Once daily';
      else if (freqLower === 'bd' || freqLower === '1-0-1') freq = 'Twice daily';
      else if (freqLower === 'tds' || freqLower === '1-1-1' || freqLower === 'thrice daily') freq = 'Three times daily';
      else if (freqLower === 'hs') freq = 'At night';

      let instructions = '';
      if (/after\s+(?:meals?|food|lunch|dinner|breakfast)/i.test(line)) instructions = 'Take after meals';
      else if (/before\s+(?:meals?|food|breakfast|dinner)/i.test(line)) instructions = 'Take before meals';
      else if (/empty\s+stomach/i.test(line)) instructions = 'Take on an empty stomach';
      else if (/at\s+night|bedtime/i.test(line)) instructions = 'Take at bedtime';

      medicines.push({
        name: nameCandidate,
        dosage: doseMatch ? doseMatch[1].replace(/\s+/g, ' ').trim() : '',
        frequency: freq || '',
        duration: durMatch ? durMatch[1].trim() : '',
        instructions: instructions || '',
      });
    }
  }

  return { doctorName, medicines };
}

export function analyzePrescriptionMedicines(medicines = [], existingMedicines = []) {
  const duplicates = [];
  const interactions = [];
  const missingInfo = [];
  const dosageWarnings = [];

  const allEntries = [
    ...medicines.map((m) => ({ ...m, source: 'prescription' })),
    ...existingMedicines.map((m) => ({ ...m, source: 'current schedule' })),
  ];

  // 1. Check duplicates by normalized name or identical generic key
  const seen = new Map();
  for (const med of allEntries) {
    const info = lookupMedicine(med.name);
    const key = info ? info.key : normalizeMedName(med.name);
    if (!key) continue;
    if (seen.has(key)) {
      const prev = seen.get(key);
      // Avoid reporting duplicate between the same prescription line unless twice in Rx
      duplicates.push({
        medicine: med.name,
        matchesWith: prev.name,
        reason: `Both entries appear to refer to ${med.name} (${prev.source} and ${med.source}). Verify with your pharmacist that this is not an unintended duplicate.`,
      });
    } else {
      seen.set(key, med);
    }
  }

  // 2. Check missing / unclear info and unusual dosages in the prescription itself
  for (const med of medicines) {
    const missing = [];
    if (!med.dosage || !med.dosage.trim()) missing.push('dosage strength');
    if (!med.frequency || !med.frequency.trim()) missing.push('frequency');
    if (!med.duration || !med.duration.trim()) missing.push('duration');
    if (missing.length > 0) {
      missingInfo.push({
        medicine: med.name || 'Unnamed medicine',
        fields: missing,
        message: `Missing ${missing.join(', ')} for ${med.name || 'this item'}. Please confirm with your doctor or pharmacist before saving your schedule.`,
      });
    }

    // Flag unusually high numeric values for simple sanity check (educational only)
    const doseNumMatch = String(med.dosage || '').match(/(\d+(?:\.\d+)?)\s*mg/i);
    if (doseNumMatch) {
      const mg = parseFloat(doseNumMatch[1]);
      const info = lookupMedicine(med.name);
      if (info?.key === 'aspirin' && mg > 500) {
        dosageWarnings.push({
          medicine: med.name,
          dosage: med.dosage,
          message: `The extracted dose (${med.dosage}) is higher than typical daily low-dose aspirin (75–100 mg). Please verify against the original prescription.`,
        });
      } else if (info?.key === 'paracetamol' && mg > 1000) {
        dosageWarnings.push({
          medicine: med.name,
          dosage: med.dosage,
          message: `The extracted single dose (${med.dosage}) exceeds typical adult single-tablet strength (500–650 mg). Please double-check with your pharmacist.`,
        });
      } else if (mg > 2000) {
        dosageWarnings.push({
          medicine: med.name,
          dosage: med.dosage,
          message: `Unusually high mg value detected (${med.dosage}). This could be an OCR misread — confirm with the original paper prescription.`,
        });
      }
    }
  }

  // 3. Check interaction rules across all medicines
  const resolvedKeys = new Set();
  for (const med of allEntries) {
    const info = lookupMedicine(med.name);
    if (info) resolvedKeys.add(info.key);
    else resolvedKeys.add(normalizeMedName(med.name));
  }

  for (const rule of INTERACTION_RULES) {
    const foundA = rule.a.find((k) => resolvedKeys.has(k));
    const foundB = rule.b.find((k) => resolvedKeys.has(k));
    if (foundA && foundB) {
      interactions.push({
        pair: `${foundA.charAt(0).toUpperCase() + foundA.slice(1)} + ${foundB.charAt(0).toUpperCase() + foundB.slice(1)}`,
        severity: rule.severity,
        message: rule.message,
      });
    }
  }

  const hasHigh = interactions.some((i) => i.severity === 'High');
  const hasMod = interactions.some((i) => i.severity === 'Moderate') || duplicates.length > 0 || dosageWarnings.length > 0;
  const riskLevel = hasHigh ? 'High' : hasMod ? 'Moderate' : missingInfo.length > 0 ? 'Review Needed' : 'Low';

  const summary =
    medicines.length === 0
      ? 'No structured medicines could be identified yet. Please add or edit the extracted medication lines before running analysis.'
      : `Reviewed ${medicines.length} prescribed medicine${medicines.length === 1 ? '' : 's'}${existingMedicines.length ? ` alongside ${existingMedicines.length} active schedule item${existingMedicines.length === 1 ? '' : 's'}` : ''}. Found ${duplicates.length} possible duplicate${duplicates.length === 1 ? '' : 's'}, ${interactions.length} potential interaction flag${interactions.length === 1 ? '' : 's'}, ${missingInfo.length} item${missingInfo.length === 1 ? '' : 's'} with missing details, and ${dosageWarnings.length} dosage verification note${dosageWarnings.length === 1 ? '' : 's'}.`;

  const recommendations = [];
  if (hasHigh || hasMod) {
    recommendations.push('Discuss the flagged items above with your prescribing doctor or licensed pharmacist before starting any new medicine.');
  }
  if (missingInfo.length > 0) {
    recommendations.push('Clarify missing dosage, frequency, or duration values directly from the pharmacy label or doctor’s clinic.');
  }
  if (recommendations.length === 0) {
    recommendations.push('No major automated flags were found. Always confirm your full medication list (including vitamins and OTC remedies) with your pharmacist.');
  }

  return {
    generatedAt: new Date().toISOString(),
    riskLevel,
    summary,
    duplicates,
    interactions,
    missingInfo,
    dosageWarnings,
    recommendations,
    disclaimer: 'AI-assisted educational analysis only. Dosyn never diagnoses, prescribes, modifies dosages, or instructs you to start/stop medication. Always confirm with a doctor or pharmacist.',
  };
}

export function generateLocalAssistantReply(question, medicines = [], language = 'en') {
  const isTamil = language === 'ta' || /[\u0B80-\u0BFF]/.test(question);
  const qLower = String(question || '').toLowerCase();

  // Check if user asks about a specific medicine in their question or in their schedule
  let matched = lookupMedicine(question);
  if (!matched) {
    for (const m of medicines) {
      const candidate = lookupMedicine(m.name);
      if (candidate && qLower.includes(candidate.key)) {
        matched = candidate;
        break;
      }
    }
  }

  const askingSideEffects = /side\s*effect|risk|reaction|பக்க\s*விளைவு/.test(qLower);
  const askingStorage = /store|storage|keep|heat|fridge|சேமி/.test(qLower);
  const askingDosage = /dose|dosage|how\s*to\s*take|when|meal|food|எப்படி|எப்போது|அளவு/.test(qLower);
  const askingPrecautions = /precaution|careful|avoid|interact|warning|முன்னெச்சரிக்கை|தவிர்க்க/.test(qLower);

  if (matched) {
    const info = isTamil ? matched.ta : matched.en;
    const medName = matched.key.charAt(0).toUpperCase() + matched.key.slice(1);
    const activeMatch = medicines.find((m) => normalizeMedName(m.name).includes(matched.key));

    if (isTamil) {
      const parts = [`**${medName}** (${matched.class}) — பொது மருத்துவக் கல்வித் தகவல்:`];
      if (askingSideEffects) {
        parts.push(`• **பொதுவான பக்க விளைவுகள்:** ${info.sideEffects}`);
      } else if (askingStorage) {
        parts.push(`• **சேமிப்பு முறை:** ${info.storage}`);
      } else if (askingDosage) {
        parts.push(`• **பயன்பாட்டு விளக்கம்:** ${info.dosageNote}`);
        if (activeMatch) {
          parts.push(`• **உங்கள் அட்டவணை:** ${activeMatch.dosage} — ${activeMatch.frequency}${activeMatch.instructions ? ` (${activeMatch.instructions})` : ''}.`);
        }
      } else if (askingPrecautions) {
        parts.push(`• **முன்னெச்சரிக்கைகள்:** ${info.precautions}`);
      } else {
        parts.push(`• **பயன்பாடு:** ${info.purpose}`);
        parts.push(`• **பொதுவான பக்க விளைவுகள்:** ${info.sideEffects}`);
        parts.push(`• **முன்னெச்சரிக்கை:** ${info.precautions}`);
        parts.push(`• **சேமிப்பு:** ${info.storage}`);
      }
      parts.push(`\n*குறிப்பு: இது பொதுக் கல்வித் தகவல் மட்டுமே. மருத்துவ ஆலோசனைக்கோ அளவு மாற்றத்திற்கோ உங்கள் மருத்துவர் அல்லது மருந்தாளரை அணுகவும்.*`);
      return parts.join('\n');
    }

    const parts = [`**${medName}** (${matched.class}) — General educational overview:`];
    if (askingSideEffects) {
      parts.push(`• **Common side effects:** ${info.sideEffects}`);
    } else if (askingStorage) {
      parts.push(`• **Storage guidance:** ${info.storage}`);
    } else if (askingDosage) {
      parts.push(`• **General instruction context:** ${info.dosageNote}`);
      if (activeMatch) {
        parts.push(`• **On your schedule:** ${activeMatch.dosage} — ${activeMatch.frequency}${activeMatch.instructions ? ` (${activeMatch.instructions})` : ''}.`);
      }
    } else if (askingPrecautions) {
      parts.push(`• **Precautions:** ${info.precautions}`);
    } else {
      parts.push(`• **General purpose:** ${info.purpose}`);
      parts.push(`• **Common side effects:** ${info.sideEffects}`);
      parts.push(`• **Precautions:** ${info.precautions}`);
      parts.push(`• **Storage:** ${info.storage}`);
    }
    parts.push(`\n*Note: This is general educational information generated by AI, not personalized medical advice. Always confirm dosage or concerns with your doctor or pharmacist.*`);
    return parts.join('\n');
  }

  // --- General conversational & healthcare Q&A (offline smart responder) ---
  const isGreeting = /^(hi|hello|hey|vanakkam|வணக்கம்|good\s*(morning|afternoon|evening)|help)\b/i.test(qLower.trim());
  const isThanks = /^(thanks|thank\s*you|nandri|நன்றி|ok|okay|got\s*it)/i.test(qLower.trim());
  const askingMissed = /miss(ed)?\s*(a\s*)?dose|forgot|forget|skip|தவற|மறந்த/.test(qLower);
  const askingFood = /empty\s*stomach|with\s*food|after\s*(food|meal)|before\s*(food|meal)|eat|breakfast|வெறும்\s*வயிற்ற|உணவு/.test(qLower);
  const askingSchedule = /my\s*(med|medicine|pill|schedule|dose|list)|what\s*(do\s*i|am\s*i)\s*tak|next\s*dose|how\s*many|என்\s*மருந்து|அட்டவணை/.test(qLower);
  const askingAlcohol = /alcohol|drink|beer|wine|coffee|tea|மது|காபி|தேநீர்/.test(qLower);
  const askingExpire = /expir|old\s*pill|throw|dispose|காலாவதி/.test(qLower);
  const askingTravel = /travel|flight|trip|pack|பயணம்/.test(qLower);
  const askingCrush = /crush|split|cut|break|half|chew|உடை|நசுக்க/.test(qLower);
  const askingSymptom = /(headache|migraine|fever|cold|cough|acidity|gas|heartburn|stomach\s*pain|nausea|vomit|dizzy|dizziness|tired|fatigue|pain|sleep|insomnia|bp|blood\s*pressure|sugar|diabetes|தலைவலி|காய்ச்சல்|சளி|இருமல்|நெஞ்செரிச்சல்|வயிற்று|மயக்கம்|சர்க்கரை|இரத்த\s*அழுத்தம்)/.test(qLower);

  const disclaimerTa = `\n\n*குறிப்பு: இது பொதுக் கல்வித் தகவல் மட்டுமே. மருத்துவ பரிந்துரை அல்லது அளவு மாற்றங்களுக்கு உங்கள் மருத்துவர் அல்லது மருந்தாளரை அணுகவும்.*`;
  const disclaimerEn = `\n\n*Note: General educational information only — not personalized medical advice. Always confirm with your doctor or pharmacist.*`;

  if (isGreeting) {
    return isTamil
      ? `வணக்கம்! நான் **Dosyn AI** உதவியாளர். நீங்கள் என்னிடம்:\n• குறிப்பிட்ட மருந்தின் பயன், பக்க விளைவுகள், சேமிப்பு பற்றி\n• உங்கள் தற்போதைய மருந்து அட்டவணை பற்றி\n• மருந்து தவறினால் என்ன செய்வது, உணவுடன் எடுப்பது எப்படி\n• பொதுவான உடல்நலப் பராமரிப்பு பற்றி கேட்கலாம்.${disclaimerTa}`
      : `Hello! I'm **Dosyn AI**. You can ask me about:\n• Any common medicine (purpose, side effects, precautions, storage)\n• Your current medication schedule\n• What to do if you miss a dose, taking meds with food, or travel tips\n• General wellness questions in English or Tamil${disclaimerEn}`;
  }

  if (isThanks) {
    return isTamil
      ? `மகிழ்ச்சி! வேறு ஏதேனும் மருந்து அல்லது அட்டவணை பற்றி உதவி தேவைப்பட்டால் எப்போது வேண்டுமானாலும் கேளுங்கள். நலமாக இருங்கள்!`
      : `You're welcome! Ask anytime if you have another question about your medications or schedule. Take care!`;
  }

  if (askingSchedule) {
    if (medicines.length === 0) {
      return isTamil
        ? `உங்கள் அட்டவணையில் தற்போது எந்த மருந்தும் சேர்க்கப்படவில்லை. **Add Medicine** பக்கத்தில் உங்கள் மருந்துகளைச் சேர்த்தால், நேரத்தையும் வழிமுறைகளையும் இங்கிருந்து பார்க்கலாம்.${disclaimerTa}`
        : `You don't have any medications in your active schedule yet. Add one from **Add Medicine** and I can summarize your timings and instructions anytime.${disclaimerEn}`;
    }
    const list = medicines
      .map((m) => `• **${m.name}** (${m.dosage}) — ${m.frequency}${(m.times || []).length ? ` at ${m.times.join(', ')}` : ''}${m.instructions ? ` (${m.instructions})` : ''}`)
      .join('\n');
    return isTamil
      ? `**உங்கள் தற்போதைய மருந்து அட்டவணை (${medicines.length}):**\n${list}${disclaimerTa}`
      : `**Your active medication schedule (${medicines.length}):**\n${list}${disclaimerEn}`;
  }

  if (askingMissed) {
    return isTamil
      ? `**மருந்து எடுக்க மறந்தால் (பொது வழிகாட்டி):**\n• நினைவுக்கு வந்தவுடன் எடுத்துக்கொள்ளவும்.\n• ஆனால் அடுத்த வேளை நேரம் நெருங்கிவிட்டால், தவறிய வேளையை விட்டுவிட்டு வழக்கமான நேரத்தில் அடுத்த வேளையை எடுக்கவும்.\n• **ஒருபோதும் இரண்டு வேளைகளை ஒரே நேரத்தில் (double dose) எடுக்க வேண்டாம்.**\n• சர்க்கரை நோய், இரத்த அழுத்தம் அல்லது இரத்த மெலிவு மருந்துகளில் சந்தேகம் இருந்தால் உங்கள் மருத்துவர்/மருந்தாளரை அணுகவும்.${disclaimerTa}`
      : `**If you miss a dose (general guidance):**\n• Take it as soon as you remember.\n• If it is almost time for your next scheduled dose, skip the missed one and continue your regular schedule.\n• **Never take a double dose** to make up for a missed pill unless your doctor specifically instructed you.\n• For blood thinners, insulin, or chronic heart/BP medicines, confirm with your doctor or pharmacist.${disclaimerEn}`;
  }

  if (askingFood) {
    return isTamil
      ? `**உணவுடன் மருந்து எடுப்பது (பொது வழிகாட்டி):**\n• **உணவுக்குப் பின்:** வயிற்று எரிச்சல் ஏற்படுத்தும் மருந்துகள் (உதா: Metformin, Aspirin, Ibuprofen).\n• **வெறும் வயிற்றில்:** உறிஞ்சுதல் சிறப்பாக இருக்க (உதா: Levothyroxine, Omeprazole/Pantoprazole).\n• எப்போதும் உங்கள் மருத்துவர் அல்லது மருந்துச் சீட்டில் குறிப்பிட்ட அறிவுரையைப் பின்பற்றவும்.${disclaimerTa}`
      : `**Taking medicines with food (general guidance):**\n• **After meals:** Helps protect the stomach for medicines like Metformin, Aspirin, or Ibuprofen.\n• **Before meals / empty stomach:** Often advised for better absorption (e.g., Levothyroxine, Omeprazole, Pantoprazole).\n• Always follow the exact meal instruction printed on your prescription label.${disclaimerEn}`;
  }

  if (askingAlcohol) {
    return isTamil
      ? `மதுபானம் பல மருந்துகளுடன் (குறிப்பாக வலி நிவாரணிகள், இரத்த அழுத்த மற்றும் சர்க்கரை நோய் மருந்துகள்) தலைசுற்றல், வயிற்று எரிச்சல் அல்லது கல்லீரல் பாதிப்பை ஏற்படுத்தலாம். அதிக காஃபின் தூக்கத்தை பாதிக்கலாம். தனிப்பட்ட பாதுகாப்பிற்கு உங்கள் மருத்துவரிடம் ஆலோசிக்கவும்.${disclaimerTa}`
      : `Alcohol can interact with many medicines (pain relievers, blood pressure drugs, diabetes meds, antibiotics) by increasing drowsiness, stomach irritation, or liver strain. Check your prescription label or ask your pharmacist before combining alcohol or high caffeine with any medication.${disclaimerEn}`;
  }

  if (askingExpire) {
    return isTamil
      ? `**காலாவதியான மருந்துகள்:**\n• காலாவதி தேதி கடந்த மருந்துகளை ஒருபோதும் பயன்படுத்த வேண்டாம் — அவற்றின் வீரியம் குறைந்திருக்கலாம் அல்லது பாதுகாப்பற்றதாக இருக்கலாம்.\n• ஈரப்பதம், நிற மாற்றம் அல்லது துர்நாற்றம் இருந்தால் மருந்தாளரிடம் சரிபார்க்கவும்.${disclaimerTa}`
      : `**Expired or changed medicines:**\n• Do not take medications past their expiration date — they may lose effectiveness or become unsafe.\n• Discard tablets that look discolored, crumbling, or smell unusual (ask a local pharmacy for safe disposal options).${disclaimerEn}`;
  }

  if (askingTravel) {
    return isTamil
      ? `**பயணத்திற்கான மருந்து குறிப்புகள்:**\n• மருந்துகளை அவற்றின் சொந்த பெயரிட்ட அட்டைகளுடன் கைப்பையில் (hand baggage) வைக்கவும்.\n• பயண நாட்களை விட சில நாட்கள் கூடுதலாக எடுத்துச் செல்லவும்.\n• மருந்துச் சீட்டின் நகலை தொலைபேசியில் சேமித்து வைக்கவும்.${disclaimerTa}`
      : `**Traveling with medications:**\n• Keep medicines in your carry-on/hand bag in their original labeled packaging.\n• Pack a few extra days' supply plus a digital copy of your prescription in case of delays.\n• For insulin or temperature-sensitive meds, use an insulated cooling pouch.${disclaimerEn}`;
  }

  if (askingCrush) {
    return isTamil
      ? `சில மாத்திரைகள் (extended-release அல்லது enteric-coated) நசுக்கவோ உடைக்கவோ கூடாது. விழுங்கச் சிரமமாக இருந்தால் உங்கள் மருந்தாளர் அல்லது மருத்துவரிடம் மாற்று வடிவம் உள்ளதா என்று கேளுங்கள்.${disclaimerTa}`
      : `Never crush or split **extended-release (ER/SR/XR)** or **enteric-coated** tablets unless your pharmacist confirms it is safe — doing so can release the dose too quickly or irritate your stomach. Ask your pharmacist for an alternative liquid or easy-swallow option if needed.${disclaimerEn}`;
  }

  if (askingSymptom) {
    const symMatch = qLower.match(askingSymptom)?.[0] || 'your symptom';
    return isTamil
      ? `**${symMatch}** பற்றிய பொதுவான வழிகாட்டி:\n• போதிய தண்ணீர் குடித்து, ஓய்வு எடுத்துக்கொள்ளவும்.\n• மருத்துவரின் ஆலோசனை இன்றி ஏற்கனவே எடுக்கும் மருந்துகளுடன் புதிய வலி நிவாரணி அல்லது மருந்தைச் சேர்க்க வேண்டாம்.\n• காய்ச்சல் தொடர்ந்து இருந்தாலோ, கடுமையான வலி, மூச்சுத்திணறல் அல்லது மயக்கம் இருந்தாலோ உடனடியாக மருத்துவரை அணுகவும்.${disclaimerTa}`
      : `**General wellness guidance about ${symMatch}:**\n• Rest, stay well hydrated, and monitor whether symptoms worsen or persist.\n• Avoid adding new over-the-counter medicines alongside your current prescriptions without checking with a pharmacist for interactions.\n• Seek prompt medical care for severe pain, chest discomfort, breathing trouble, high persistent fever, or fainting.${disclaimerEn}`;
  }

  // --- Common general-knowledge topics (offline quick answers) ---
  if (/\bpython\b/.test(qLower)) {
    return isTamil
      ? `**Python** என்பது கற்றுக்கொள்ள எளிமையான, சக்திவாய்ந்த நிரலாக்க மொழி (programming language). இது இணையதளங்கள், செயற்கை நுண்ணறிவு (AI), தரவுப் பகுப்பாய்வு (data science), மற்றும் தானியங்கி செயல்பாடுகளுக்கு (automation) பரவலாகப் பயன்படுத்தப்படுகிறது.`
      : `**Python** is a popular, beginner-friendly, high-level programming language known for its clear, readable syntax. It is widely used for web development, artificial intelligence (AI), machine learning, data analysis, and automation.`;
  }
  if (/\bjavascript\b|\bjs\b/.test(qLower)) {
    return `**JavaScript** is the core programming language of the web. It powers interactive websites, mobile apps (like React Native/Capacitor), and backend servers with Node.js.`;
  }
  if (/\bjava\b/.test(qLower) && !/javascript/.test(qLower)) {
    return `**Java** is a widely used object-oriented programming language known for its portability ("write once, run anywhere"). It is commonly used for Android apps, enterprise software, and backend systems.`;
  }
  if (/\bhtml\b|\bcss\b/.test(qLower)) {
    return `**HTML** defines the structure of a webpage (headings, text, images, buttons), while **CSS** controls its visual styling (colors, fonts, layout, spacing, and responsiveness).`;
  }
  if (/\bwhat is ai\b|\bartificial intelligence\b/.test(qLower)) {
    return `**Artificial Intelligence (AI)** is computer technology that performs tasks typically requiring human intelligence — such as understanding language, recognizing images, answering questions, and analyzing patterns in healthcare data.`;
  }
  if (/\bwho (made|created|built) you\b|\bwhat is dosyn\b/.test(qLower)) {
    return `I'm **Dosyn AI**, the assistant inside **Dosyn** — a medication management platform designed to help patients and caregivers track reminders, review prescriptions, and stay consistent with daily medications.`;
  }

  // General helpful fallback that explicitly reflects the user's question
  const medListText = medicines.length > 0
    ? medicines.map((m) => `• ${m.name} (${m.dosage}${m.frequency ? `, ${m.frequency}` : ''})`).join('\n')
    : (isTamil ? 'தற்போது மருந்துகள் எதுவும் பட்டியலில் இல்லை.' : 'No medications are currently in your active schedule.');

  if (isTamil) {
    return `"**${question}**" பற்றி நான் பொதுத் தகவலைத் தருகிறேன்.\n\nஆஃப்லைன் பயன்முறையில் உள்ளதால், **Metformin, Lisinopril, Losartan, Atorvastatin, Aspirin, Amlodipine, Omeprazole, Pantoprazole, Paracetamol, Ibuprofen, Warfarin, Clopidogrel, Levothyroxine** போன்ற பொதுவான மருந்துகள், **மருந்து தவறிய நிலை**, **உணவுடன் எடுப்பது**, **பயணம்**, மற்றும் **உங்கள் அட்டவணை** பற்றி விரிவாகப் பதிலளிக்க முடியும்.\n\n**உங்கள் தற்போதைய மருந்துகள்:**\n${medListText}${disclaimerTa}`;
  }

  return `Thanks for asking about "**${question}**".\n\nRight now Dosyn AI is answering using the built-in offline medical knowledge base. You can ask me directly about:\n• **Specific medicines** (e.g., Metformin, Lisinopril, Losartan, Atorvastatin, Aspirin, Amlodipine, Omeprazole, Pantoprazole, Paracetamol/Dolo, Ibuprofen, Warfarin, Clopidogrel, Levothyroxine)\n• **Everyday rules** (missed dose, with/after food, crushing pills, travel, expiration, alcohol)\n• **Your schedule** (ask *"What is my medication schedule?"*)\n\n**Your active schedule:**\n${medListText}${disclaimerEn}`;
}
